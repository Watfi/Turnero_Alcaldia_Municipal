package com.example.Turnero.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
@Schema(description = "Respuesta de error de la API")
public class ApiErrorDTO {

    @Schema(description = "Código HTTP", example = "400")
    private int status;

    @Schema(description = "Tipo de error", example = "VALIDATION_ERROR")
    private String error;

    @Schema(description = "Mensaje descriptivo", example = "El celular no tiene un formato válido")
    private String mensaje;

    @Schema(description = "Ruta del endpoint", example = "/api/turnos")
    private String ruta;

    @Schema(description = "Timestamp del error")
    private LocalDateTime timestamp;

    @Schema(description = "Lista de errores de validación por campo")
    private List<CampoError> erroresCampos;

    @Data
    @Builder
    @Schema(description = "Error de validación de un campo")
    public static class CampoError {
        private String campo;
        private String mensaje;
        private Object valorRechazado;
    }
}
