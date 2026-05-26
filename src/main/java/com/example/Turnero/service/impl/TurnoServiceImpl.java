package com.example.Turnero.service.impl;

import com.example.Turnero.dto.*;
import com.example.Turnero.entity.Secretaria;
import com.example.Turnero.entity.Servicio;
import com.example.Turnero.entity.Turno;
import com.example.Turnero.enums.EstadoTurno;
import com.example.Turnero.enums.Prioridad;
import com.example.Turnero.exception.TurneroException;
import com.example.Turnero.repository.SecretariaRepository;
import com.example.Turnero.repository.ServicioRepository;
import com.example.Turnero.repository.TurnoRepository;
import com.example.Turnero.service.NotificacionService;
import com.example.Turnero.service.TurnoService;
import com.example.Turnero.util.FairnessCounter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Implementación principal del servicio de turnos.
 *
 * <h3>Reglas de negocio implementadas:</h3>
 * <ol>
 *   <li>Número correlativo por servicio (con bloqueo pesimista)</li>
 *   <li>Orden: prioridad DESC → FIFO → aging PQRS</li>
 *   <li>Fairness 3:1 (3 prioritarios → 1 regular, excepto Adulto Mayor)</li>
 *   <li>Aging: turnos PQRS REGULAR con &gt;N minutos suben a ADULTO_MAYOR efectivo</li>
 *   <li>Notificación por celular al registrar y al llamar</li>
 * </ol>
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class TurnoServiceImpl implements TurnoService {

    private final TurnoRepository turnoRepo;
    private final ServicioRepository servicioRepo;
    private final SecretariaRepository secretariaRepo;
    private final NotificacionService notificacionService;
    private final FairnessCounter fairnessCounter;

    @Value("${app.pqrs.aging.minutos:10}")
    private int agingMinutos;

    @Value("${app.fairness.ratio:3}")
    private int fairnessRatio;

    // ─── Turnos ───────────────────────────────────────────────────────────────

    @Override
    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public TurnoResponseDTO registrarTurno(TurnoRequestDTO request) {
        // Obtener servicio con bloqueo para contador correlativo
        Servicio servicio = servicioRepo.findByIdWithLock(request.getServicioId())
            .orElseThrow(() -> new TurneroException(
                "Servicio no encontrado con ID: " + request.getServicioId(),
                HttpStatus.NOT_FOUND));

        if (!servicio.getActivo()) {
            throw new TurneroException("El servicio '" + servicio.getNombre() + "' no está disponible");
        }

        // Incrementar contador y construir número de turno
        int numero = servicio.getContadorActual() + 1;
        servicio.setContadorActual(numero);
        servicioRepo.save(servicio);

        String numeroTurno = String.format("%s-%03d", servicio.getCodigo(), numero);

        Turno turno = Turno.builder()
            .numeroTurno(numeroTurno)
            .numero(numero)
            .prioridad(request.getPrioridad())
            .estado(EstadoTurno.ESPERANDO)
            .servicio(servicio)
            .nombreCiudadano(request.getNombreCiudadano().trim())
            .correo(request.getCorreo().trim().toLowerCase())
            .fechaCreacion(LocalDateTime.now())
            .build();

        turno = turnoRepo.save(turno);
        log.info("Turno registrado: {} | {} | {} | {}",
            turno.getNumeroTurno(), turno.getPrioridad(),
            turno.getNombreCiudadano(), turno.getCorreo());

        // Notificar al ciudadano
        notificacionService.notificarTurnoGenerado(turno);

        // Calcular posición en cola
        int posicion = calcularPosicionCola(turno);

        return mapToResponse(turno, posicion, false);
    }

    @Override
    @Transactional(isolation = Isolation.SERIALIZABLE)
    public TurnoResponseDTO llamarSiguiente(Long servicioId) {
        // Validar que el servicio existe
        servicioRepo.findById(servicioId)
            .orElseThrow(() -> new TurneroException(
                "Servicio no encontrado con ID: " + servicioId, HttpStatus.NOT_FOUND));

        // Verificar que no haya ya un turno en atención
        Optional<Turno> enAtencion = turnoRepo.findByServicioIdAndEstado(servicioId, EstadoTurno.EN_ATENCION);
        if (enAtencion.isPresent()) {
            throw new TurneroException(
                "Ya hay un turno en atención (" + enAtencion.get().getNumeroTurno() +
                "). Finalícelo antes de llamar al siguiente.",
                HttpStatus.CONFLICT);
        }

        // Obtener todos los turnos en espera
        List<Turno> esperando = turnoRepo
            .findByServicioIdAndEstadoOrderByFechaCreacionAsc(servicioId, EstadoTurno.ESPERANDO);

        if (esperando.isEmpty()) {
            throw new TurneroException("No hay turnos en espera para este servicio", HttpStatus.NOT_FOUND);
        }

        // Calcular prioridad efectiva (con aging para PQRS)
        LocalDateTime umbralAging = LocalDateTime.now().minusMinutes(agingMinutos);
        Map<Long, Boolean> agingMap = new HashMap<>();

        for (Turno t : esperando) {
            boolean agingActivado = t.getServicio().getAplicaAging()
                && t.getPrioridad() == Prioridad.REGULAR
                && t.getFechaCreacion().isBefore(umbralAging);
            agingMap.put(t.getId(), agingActivado);
            t.setPrioridadEfectiva(agingActivado ? Prioridad.ADULTO_MAYOR : t.getPrioridad());
        }

        // Ordenar por prioridad efectiva DESC → fecha ASC (FIFO)
        esperando.sort(Comparator
            .comparingInt((Turno t) -> t.getPrioridadEfectiva().getNivel())
            .reversed()
            .thenComparing(Turno::getFechaCreacion));

        // Aplicar fairness 3:1 (solo entre DISCAPACIDAD/EMBARAZADA vs REGULAR)
        // ADULTO_MAYOR y PQRS-aged no entran en el ciclo fairness
        boolean hayAltaPrioridad = esperando.stream()
            .anyMatch(t -> t.getPrioridadEfectiva().getNivel() >= Prioridad.EMBARAZADA.getNivel());
        boolean hayRegular = esperando.stream()
            .anyMatch(t -> t.getPrioridadEfectiva() == Prioridad.REGULAR);

        Turno seleccionado;
        int contadorActual = fairnessCounter.getContador(servicioId);

        if (hayAltaPrioridad && hayRegular && contadorActual >= fairnessRatio) {
            // Forzar un turno regular (fairness)
            seleccionado = esperando.stream()
                .filter(t -> t.getPrioridadEfectiva() == Prioridad.REGULAR)
                .findFirst()
                .orElse(esperando.get(0));
            fairnessCounter.reiniciar(servicioId);
            log.info("Fairness activada: sirviendo turno REGULAR {}", seleccionado.getNumeroTurno());
        } else {
            seleccionado = esperando.get(0);
            if (seleccionado.getPrioridadEfectiva() == Prioridad.REGULAR) {
                fairnessCounter.reiniciar(servicioId);
            } else if (seleccionado.getPrioridadEfectiva().getNivel() >= Prioridad.EMBARAZADA.getNivel()) {
                fairnessCounter.incrementar(servicioId);
            }
            // ADULTO_MAYOR (natural o aged) no afecta el contador fairness
        }

        // Cambiar estado a EN_ATENCION
        seleccionado.setEstado(EstadoTurno.EN_ATENCION);
        seleccionado.setFechaLlamado(LocalDateTime.now());
        turnoRepo.save(seleccionado);

        boolean agingActivado = agingMap.getOrDefault(seleccionado.getId(), false);
        log.info("Turno llamado: {} | PrioridadEfectiva={} | Aging={}",
            seleccionado.getNumeroTurno(), seleccionado.getPrioridadEfectiva(), agingActivado);

        // Notificar
        notificacionService.notificarTurnoLlamado(seleccionado);

        return mapToResponse(seleccionado, 0, agingActivado);
    }

    @Override
    @Transactional
    public TurnoResponseDTO finalizarTurno(Long turnoId) {
        Turno turno = obtenerEntidad(turnoId);
        if (turno.getEstado() != EstadoTurno.EN_ATENCION) {
            throw new TurneroException(
                "Solo se puede finalizar un turno EN_ATENCION. Estado actual: " + turno.getEstado());
        }
        turno.setEstado(EstadoTurno.FINALIZADO);
        turno.setFechaFinalizacion(LocalDateTime.now());
        turnoRepo.save(turno);
        log.info("Turno finalizado: {}", turno.getNumeroTurno());
        return mapToResponse(turno, 0, false);
    }

    @Override
    @Transactional
    public TurnoResponseDTO cancelarTurno(Long turnoId) {
        Turno turno = obtenerEntidad(turnoId);
        if (turno.getEstado() == EstadoTurno.FINALIZADO) {
            throw new TurneroException("No se puede cancelar un turno ya finalizado");
        }
        if (turno.getEstado() == EstadoTurno.CANCELADO) {
            throw new TurneroException("El turno ya está cancelado");
        }
        turno.setEstado(EstadoTurno.CANCELADO);
        turno.setFechaFinalizacion(LocalDateTime.now());
        turnoRepo.save(turno);
        notificacionService.notificarTurnoCancelado(turno);
        log.info("Turno cancelado: {}", turno.getNumeroTurno());
        return mapToResponse(turno, 0, false);
    }

    @Override
    public TurnoResponseDTO obtenerTurno(Long turnoId) {
        Turno turno = obtenerEntidad(turnoId);
        int pos = turno.getEstado() == EstadoTurno.ESPERANDO ? calcularPosicionCola(turno) : 0;
        return mapToResponse(turno, pos, false);
    }

    @Override
    public TurnoResponseDTO obtenerTurnoPorNumero(String numeroTurno) {
        Turno turno = turnoRepo.findByNumeroTurno(numeroTurno.toUpperCase())
            .orElseThrow(() -> new TurneroException(
                "Turno no encontrado: " + numeroTurno, HttpStatus.NOT_FOUND));
        int pos = turno.getEstado() == EstadoTurno.ESPERANDO ? calcularPosicionCola(turno) : 0;
        return mapToResponse(turno, pos, false);
    }

    @Override
    public List<TurnoResponseDTO> listarPorEstado(EstadoTurno estado) {
        return turnoRepo.findAll().stream()
            .filter(t -> t.getEstado() == estado)
            .sorted(Comparator.comparing(Turno::getFechaCreacion))
            .map(t -> mapToResponse(t, 0, false))
            .toList();
    }

    @Override
    public List<TurnoResponseDTO> listarEsperandoPorServicio(Long servicioId) {
        return turnoRepo.findByServicioIdAndEstadoOrderByFechaCreacionAsc(servicioId, EstadoTurno.ESPERANDO)
            .stream()
            .map(t -> mapToResponse(t, calcularPosicionCola(t), false))
            .toList();
    }

    @Override
    public List<TurnoResponseDTO> listarEsperandoPorSecretaria(Long secretariaId) {
        return turnoRepo.findBySecretariaIdAndEstado(secretariaId, EstadoTurno.ESPERANDO)
            .stream()
            .map(t -> mapToResponse(t, calcularPosicionCola(t), false))
            .toList();
    }

    // ─── Servicios ────────────────────────────────────────────────────────────

    @Override
    public List<ServicioDTO> listarServicios() {
        return servicioRepo.findByActivoTrue().stream()
            .map(this::mapServicioToDTO)
            .toList();
    }

    @Override
    public List<ServicioDTO> listarServiciosPorSecretaria(Long secretariaId) {
        return servicioRepo.findBySecretariaIdAndActivoTrue(secretariaId).stream()
            .map(this::mapServicioToDTO)
            .toList();
    }

    // ─── Secretarías ──────────────────────────────────────────────────────────

    @Override
    public List<SecretariaDTO> listarSecretarias() {
        return secretariaRepo.findByActivaTrue().stream()
            .map(this::mapSecretariaToDTO)
            .toList();
    }

    @Override
    public SecretariaDTO obtenerSecretaria(Long id) {
        Secretaria sec = secretariaRepo.findById(id)
            .orElseThrow(() -> new TurneroException(
                "Secretaría no encontrada con ID: " + id, HttpStatus.NOT_FOUND));
        return mapSecretariaToDTO(sec);
    }

    // ─── Estadísticas ─────────────────────────────────────────────────────────

    @Override
    public Map<String, Object> estadisticasHoy() {
        LocalDateTime inicioDia = LocalDate.now().atStartOfDay();
        LocalDateTime finDia = LocalDate.now().atTime(LocalTime.MAX);

        long atendidosHoy   = turnoRepo.countAtendidosEntre(inicioDia, finDia);
        long totalEsperando = turnoRepo.findAllEsperandoOrderByFecha().size();

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("atendidosHoy",    atendidosHoy);
        stats.put("turnosEsperando", totalEsperando);
        stats.put("fecha",           LocalDate.now().toString());
        return stats;
    }

    @Override
    public List<Map<String, Object>> reporteServiciosFrecuentes() {
        List<Object[]> rows = turnoRepo.countFinalizadosPorServicio();

        // Agrupar por secretaría
        Map<Long, Map<String, Object>> porSecretaria = new LinkedHashMap<>();
        for (Object[] row : rows) {
            Long   secId    = ((Number) row[2]).longValue();
            String secNombre = (String) row[3];
            String color    = (String) row[4];
            String svcNombre = (String) row[1];
            long   total    = ((Number) row[5]).longValue();

            porSecretaria.computeIfAbsent(secId, id -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("secretariaId",     id);
                m.put("secretariaNombre", secNombre);
                m.put("colorPrimario",    color);
                m.put("servicios",        new java.util.ArrayList<>());
                return m;
            });

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> svcs = (List<Map<String, Object>>) porSecretaria.get(secId).get("servicios");
            Map<String, Object> svc = new LinkedHashMap<>();
            svc.put("nombre", svcNombre);
            svc.put("total",  total);
            svcs.add(svc);
        }

        // Calcular porcentajes por secretaría
        List<Map<String, Object>> resultado = new java.util.ArrayList<>(porSecretaria.values());
        for (Map<String, Object> sec : resultado) {
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> svcs = (List<Map<String, Object>>) sec.get("servicios");
            long totalSec = svcs.stream().mapToLong(s -> ((Number) s.get("total")).longValue()).sum();
            sec.put("totalAtendidos", totalSec);
            for (Map<String, Object> s : svcs) {
                long t = ((Number) s.get("total")).longValue();
                s.put("porcentaje", totalSec == 0 ? 0.0 : Math.round(t * 1000.0 / totalSec) / 10.0);
            }
        }
        return resultado;
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    private Turno obtenerEntidad(Long id) {
        return turnoRepo.findById(id)
            .orElseThrow(() -> new TurneroException(
                "Turno no encontrado con ID: " + id, HttpStatus.NOT_FOUND));
    }

    private int calcularPosicionCola(Turno turno) {
        List<Turno> cola = turnoRepo
            .findByServicioIdAndEstadoOrderByFechaCreacionAsc(
                turno.getServicio().getId(), EstadoTurno.ESPERANDO);
        for (int i = 0; i < cola.size(); i++) {
            if (cola.get(i).getId().equals(turno.getId())) return i + 1;
        }
        return 0;
    }

    /**
     * Enmascara el correo: "maria.lopez@gmail.com" → "mar***@gmail.com"
     */
    private String enmascararCorreo(String correo) {
        if (correo == null || !correo.contains("@")) return "***";
        int at = correo.indexOf('@');
        String local = correo.substring(0, at);
        String dominio = correo.substring(at); // incluye el @
        if (local.length() <= 3) return local + "***" + dominio;
        return local.substring(0, 3) + "***" + dominio;
    }

    private TurnoResponseDTO mapToResponse(Turno t, int posicion, boolean agingActivado) {
        Servicio s = t.getServicio();
        Secretaria sec = s.getSecretaria();
        return TurnoResponseDTO.builder()
            .id(t.getId())
            .numeroTurno(t.getNumeroTurno())
            .numero(t.getNumero())
            .prioridad(t.getPrioridad())
            .prioridadDescripcion(t.getPrioridad().getDescripcion())
            .estado(t.getEstado())
            .estadoDescripcion(t.getEstado().getDescripcion())
            .nombreCiudadano(t.getNombreCiudadano())
            .correoMascarado(enmascararCorreo(t.getCorreo()))
            .servicioId(s.getId())
            .servicioNombre(s.getNombre())
            .servicioCodigo(s.getCodigo())
            .secretariaNombre(sec.getNombre())
            .secretariaColor(sec.getColorPrimario())
            .fechaCreacion(t.getFechaCreacion())
            .fechaLlamado(t.getFechaLlamado())
            .fechaFinalizacion(t.getFechaFinalizacion())
            .minutosEspera(t.getMinutosEspera())
            .posicionCola(posicion)
            .agingAplicado(agingActivado)
            .build();
    }

    private ServicioDTO mapServicioToDTO(Servicio s) {
        long espera = turnoRepo.countByServicioIdAndEstado(s.getId(), EstadoTurno.ESPERANDO);
        return ServicioDTO.builder()
            .id(s.getId())
            .nombre(s.getNombre())
            .codigo(s.getCodigo())
            .descripcion(s.getDescripcion())
            .secretariaId(s.getSecretaria().getId())
            .secretariaNombre(s.getSecretaria().getNombre())
            .turnosEspera(espera)
            .activo(s.getActivo())
            .build();
    }

    private SecretariaDTO mapSecretariaToDTO(Secretaria sec) {
        List<ServicioDTO> servicios = servicioRepo
            .findBySecretariaIdAndActivoTrue(sec.getId())
            .stream().map(this::mapServicioToDTO).toList();
        long totalEspera = servicios.stream()
            .mapToLong(ServicioDTO::getTurnosEspera).sum();
        return SecretariaDTO.builder()
            .id(sec.getId())
            .nombre(sec.getNombre())
            .codigo(sec.getCodigo())
            .descripcion(sec.getDescripcion())
            .colorPrimario(sec.getColorPrimario())
            .icono(sec.getIcono())
            .activa(sec.getActiva())
            .servicios(servicios)
            .totalEspera(totalEspera)
            .build();
    }
}
