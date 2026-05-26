package com.example.Turnero.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
@Schema(description = "Información de una Secretaría municipal")
public class SecretariaDTO {

    @Schema(example = "1")
    private Long id;

    @Schema(example = "Secretaría de Hacienda")
    private String nombre;

    @Schema(example = "HAC")
    private String codigo;

    @Schema(example = "Trámites tributarios y fiscales del municipio")
    private String descripcion;

    @Schema(example = "#1a6b3a")
    private String colorPrimario;

    @Schema(example = "account_balance")
    private String icono;

    @Schema(example = "true")
    private Boolean activa;

    @Schema(description = "Servicios disponibles dentro de esta secretaría")
    private List<ServicioDTO> servicios;

    @Schema(description = "Total de turnos en espera en todos sus servicios", example = "8")
    private Long totalEspera;
}
