package com.example.Turnero.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@Schema(description = "Información de un servicio/motivo de visita")
public class ServicioDTO {

    @Schema(example = "1")
    private Long id;

    @Schema(example = "Impuesto Predial")
    private String nombre;

    @Schema(example = "HAC1")
    private String codigo;

    @Schema(example = "Pago y consulta de impuesto predial")
    private String descripcion;

    @Schema(example = "1")
    private Long secretariaId;

    @Schema(example = "Secretaría de Hacienda")
    private String secretariaNombre;

    @Schema(example = "12")
    private Long turnosEspera;

    @Schema(example = "true")
    private Boolean activo;
}
