package com.example.Turnero.config;

import com.example.Turnero.entity.Secretaria;
import com.example.Turnero.entity.Servicio;
import com.example.Turnero.repository.SecretariaRepository;
import com.example.Turnero.repository.ServicioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Carga los datos maestros de secretarías y servicios al iniciar la aplicación.
 * Solo inserta si la base de datos está vacía (idempotente).
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final SecretariaRepository secretariaRepo;
    private final ServicioRepository servicioRepo;

    @Override
    @Transactional
    public void run(String... args) {
        if (secretariaRepo.count() > 0) {
            log.info("Datos maestros ya existen. Omitiendo inicialización.");
            return;
        }

        log.info("Inicializando datos maestros del Turnero Municipal La Virginia...");

        // ─── Secretaría de Hacienda ───────────────────────────────────────────
        Secretaria hacienda = crearSecretaria(
            "Secretaría de Hacienda", "HAC",
            "Trámites tributarios: predial, industria y comercio, certificaciones",
            "#1a6b3a", "account_balance");

        crearServicios(hacienda, List.of(
            new ServicioData("HAC1", "Impuesto Predial",
                "Pago, consulta y acuerdos de pago del impuesto predial", false),
            new ServicioData("HAC2", "Industria y Comercio",
                "Declaraciones y pagos de impuesto de industria y comercio", false),
            new ServicioData("HAC3", "Certificaciones Tributarias",
                "Paz y salvo, estados de cuenta y certificados", false),
            new ServicioData("HAC4", "Acuerdos de Pago",
                "Negociación de facilidades de pago para deudas tributarias", false)
        ));

        // ─── Secretaría de Salud ──────────────────────────────────────────────
        Secretaria salud = crearSecretaria(
            "Secretaría de Salud", "SAL",
            "Servicios de salud pública, afiliaciones y programas de bienestar",
            "#0077b6", "health_and_safety");

        crearServicios(salud, List.of(
            new ServicioData("SAL1", "Consulta Médica General",
                "Atención médica general para la comunidad", false),
            new ServicioData("SAL2", "Vacunación",
                "Aplicación del esquema de vacunación", false),
            new ServicioData("SAL3", "Afiliación SGSSS",
                "Trámites de afiliación al sistema de salud", false),
            new ServicioData("SAL4", "Programas de Bienestar",
                "Adulto Mayor, Discapacidad, Materno-Infantil", false)
        ));

        // ─── Secretaría de Deporte ────────────────────────────────────────────
        Secretaria deporte = crearSecretaria(
            "Secretaría de Deporte", "DEP",
            "Inscripciones, eventos deportivos y recreación comunitaria",
            "#e07b24", "sports_soccer");

        crearServicios(deporte, List.of(
            new ServicioData("DEP1", "Inscripciones Deportivas",
                "Inscripción a escuelas y eventos deportivos municipales", false),
            new ServicioData("DEP2", "Subsidios y Apoyos",
                "Solicitud de apoyos para deportistas de alto rendimiento", false),
            new ServicioData("DEP3", "Reserva de Escenarios",
                "Reserva de canchas, polideportivos y parques", false)
        ));

        // ─── Secretaría de Gobierno ───────────────────────────────────────────
        Secretaria gobierno = crearSecretaria(
            "Secretaría de Gobierno", "GOB",
            "Licencias, permisos, convivencia y seguridad ciudadana",
            "#1a237e", "gavel");

        crearServicios(gobierno, List.of(
            new ServicioData("GOB1", "Licencias y Permisos",
                "Licencias de funcionamiento, eventos y movilización", false),
            new ServicioData("PQRS", "PQRS",
                "Peticiones, Quejas, Reclamos y Sugerencias de cualquier dependencia", true),
            new ServicioData("GOB3", "Convivencia Ciudadana",
                "Mediación de conflictos y contravenciones", false)
        ));

        // ─── Secretaría de Turismo ────────────────────────────────────────────
        Secretaria turismo = crearSecretaria(
            "Secretaría de Turismo", "TUR",
            "Fomento turístico, información y apoyo a emprendedores",
            "#00796b", "travel_explore");

        crearServicios(turismo, List.of(
            new ServicioData("TUR1", "Información Turística",
                "Guías, mapas y programas de visita al municipio", false),
            new ServicioData("TUR2", "Registro de Prestadores",
                "Registro de hoteles, restaurantes y operadores turísticos", false),
            new ServicioData("TUR3", "Eventos y Festividades",
                "Información y apoyo logístico para eventos turísticos", false)
        ));

        // ─── Atención Institucional ────────────────────────────────────────────
        Secretaria institucional = crearSecretaria(
            "Atención Institucional", "INS",
            "Atención general, Adulto Mayor y trámites de vivienda",
            "#5c6bc0", "apartment");

        crearServicios(institucional, List.of(
            new ServicioData("AM", "Atención Adulto Mayor",
                "Programas sociales y trámites especiales para adultos mayores", false),
            new ServicioData("VIV", "Trámites de Vivienda",
                "Subsidios, legalización de predios y mejoramiento de vivienda", false),
            new ServicioData("INS1", "Atención General",
                "Información y orientación ciudadana", false)
        ));

        log.info("✅ Datos maestros inicializados: {} secretarías, {} servicios",
            secretariaRepo.count(), servicioRepo.count());
    }

    private Secretaria crearSecretaria(String nombre, String codigo,
                                        String descripcion, String color, String icono) {
        Secretaria sec = Secretaria.builder()
            .nombre(nombre)
            .codigo(codigo)
            .descripcion(descripcion)
            .colorPrimario(color)
            .icono(icono)
            .activa(true)
            .build();
        return secretariaRepo.save(sec);
    }

    private void crearServicios(Secretaria secretaria, List<ServicioData> datos) {
        datos.forEach(d -> {
            Servicio s = Servicio.builder()
                .codigo(d.codigo)
                .nombre(d.nombre)
                .descripcion(d.descripcion)
                .secretaria(secretaria)
                .contadorActual(0)
                .activo(true)
                .aplicaAging(d.aplicaAging)
                .build();
            servicioRepo.save(s);
        });
    }

    private record ServicioData(
        String codigo, String nombre, String descripcion, boolean aplicaAging
    ) {}
}
