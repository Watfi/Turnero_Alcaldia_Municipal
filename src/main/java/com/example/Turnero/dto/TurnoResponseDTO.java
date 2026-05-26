package com.example.Turnero.dto;

import com.example.Turnero.enums.EstadoTurno;
import com.example.Turnero.enums.Prioridad;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * DTO de respuesta con información completa de un turno.
 */
@Data
@Builder
@Schema(description = "Información del turno")
public class TurnoResponseDTO {

    @Schema(description = "ID interno del turno", example = "42")
    private Long id;

    @Schema(description = "Número de turno legible", example = "HAC-015")
    private String numeroTurno;

    @Schema(description = "Número correlativo", example = "15")
    private Integer numero;

    @Schema(description = "Prioridad asignada", example = "REGULAR")
    private Prioridad prioridad;

    @Schema(description = "Descripción de la prioridad", example = "Regular")
    private String prioridadDescripcion;

    @Schema(description = "Estado actual del turno", example = "ESPERANDO")
    private EstadoTurno estado;

    @Schema(description = "Descripción del estado", example = "Esperando")
    private String estadoDescripcion;

    @Schema(description = "Nombre del ciudadano", example = "María López García")
    private String nombreCiudadano;

    @Schema(description = "Correo enmascarado", example = "mar***@gmail.com")
    private String correoMascarado;

    // Información del servicio
    @Schema(description = "ID del servicio", example = "3")
    private Long servicioId;

    @Schema(description = "Nombre del servicio", example = "Impuesto Predial")
    private String servicioNombre;

    @Schema(description = "Código del servicio", example = "HAC1")
    private String servicioCodigo;

    // Información de la secretaría
    @Schema(description = "Nombre de la secretaría", example = "Secretaría de Hacienda")
    private String secretariaNombre;

    @Schema(description = "Color de la secretaría en HEX", example = "#1a6b3a")
    private String secretariaColor;

    // Timestamps
    @Schema(description = "Fecha y hora de creación del turno")
    private LocalDateTime fechaCreacion;

    @Schema(description = "Fecha y hora del llamado")
    private LocalDateTime fechaLlamado;

    @Schema(description = "Fecha y hora de finalización")
    private LocalDateTime fechaFinalizacion;

    @Schema(description = "Minutos en espera desde la creación", example = "5")
    private Long minutosEspera;

    @Schema(description = "Posición estimada en la cola", example = "3")
    private Integer posicionCola;

    @Schema(description = "¿El aging de prioridad fue aplicado?", example = "false")
    private Boolean agingAplicado;
}
