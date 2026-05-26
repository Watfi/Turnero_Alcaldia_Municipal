package com.example.Turnero.service;

import com.example.Turnero.dto.SecretariaDTO;
import com.example.Turnero.dto.ServicioDTO;
import com.example.Turnero.dto.TurnoRequestDTO;
import com.example.Turnero.dto.TurnoResponseDTO;
import com.example.Turnero.enums.EstadoTurno;

import java.util.List;
import java.util.Map;

/**
 * Contrato del servicio de negocio para gestión de turnos.
 */
public interface TurnoService {

    // ─── Turnos ───────────────────────────────────────────────────────────

    /** Registra un nuevo turno para un ciudadano y envía notificación */
    TurnoResponseDTO registrarTurno(TurnoRequestDTO request);

    /** Llama al siguiente turno de un servicio aplicando prioridad + aging + fairness */
    TurnoResponseDTO llamarSiguiente(Long servicioId);

    /** Finaliza la atención del turno en curso */
    TurnoResponseDTO finalizarTurno(Long turnoId);

    /** Cancela un turno en espera */
    TurnoResponseDTO cancelarTurno(Long turnoId);

    /** Obtiene un turno por ID */
    TurnoResponseDTO obtenerTurno(Long turnoId);

    /** Obtiene un turno por número legible (ej. "HAC-015") */
    TurnoResponseDTO obtenerTurnoPorNumero(String numeroTurno);

    /** Lista todos los turnos con un estado dado */
    List<TurnoResponseDTO> listarPorEstado(EstadoTurno estado);

    /** Lista los turnos en espera de un servicio */
    List<TurnoResponseDTO> listarEsperandoPorServicio(Long servicioId);

    /** Lista los turnos en espera de una secretaría */
    List<TurnoResponseDTO> listarEsperandoPorSecretaria(Long secretariaId);

    // ─── Servicios ────────────────────────────────────────────────────────

    /** Lista todos los servicios activos */
    List<ServicioDTO> listarServicios();

    /** Lista los servicios de una secretaría */
    List<ServicioDTO> listarServiciosPorSecretaria(Long secretariaId);

    // ─── Secretarías ──────────────────────────────────────────────────────

    /** Lista todas las secretarías activas con sus servicios */
    List<SecretariaDTO> listarSecretarias();

    /** Obtiene una secretaría por ID */
    SecretariaDTO obtenerSecretaria(Long id);

    // ─── Estadísticas ─────────────────────────────────────────────────────

    /** Resumen del día: totales por estado y por secretaría */
    Map<String, Object> estadisticasHoy();

    /** Reporte: servicios más frecuentes agrupados por secretaría (basado en FINALIZADOS) */
    List<Map<String, Object>> reporteServiciosFrecuentes();
}
