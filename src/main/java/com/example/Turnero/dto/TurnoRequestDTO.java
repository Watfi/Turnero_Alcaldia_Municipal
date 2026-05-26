package com.example.Turnero.dto;

import com.example.Turnero.enums.Prioridad;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.Data;

/**
 * DTO de entrada para registrar un nuevo turno.
 */
@Data
@Schema(description = "Datos necesarios para solicitar un turno")
public class TurnoRequestDTO {

    @NotBlank(message = "El nombre del ciudadano es obligatorio")
    @Size(min = 2, max = 120, message = "El nombre debe tener entre 2 y 120 caracteres")
    @Schema(description = "Nombre completo del ciudadano", example = "María López García")
    private String nombreCiudadano;

    @NotBlank(message = "El correo electrónico es obligatorio")
    @Email(message = "Ingrese un correo electrónico válido (ej. ciudadano@gmail.com)")
    @Size(max = 255, message = "El correo no puede superar 255 caracteres")
    @Schema(description = "Correo electrónico para recibir la notificación del turno",
            example = "maria.lopez@gmail.com")
    private String correo;

    @NotNull(message = "Debe indicar el servicio")
    @Positive(message = "El ID de servicio debe ser un número positivo")
    @Schema(description = "ID del servicio seleccionado", example = "3")
    private Long servicioId;

    @NotNull(message = "La prioridad es obligatoria")
    @Schema(
        description = "Prioridad del ciudadano",
        example = "REGULAR",
        allowableValues = {"DISCAPACIDAD", "EMBARAZADA", "ADULTO_MAYOR", "REGULAR"}
    )
    private Prioridad prioridad;
}
