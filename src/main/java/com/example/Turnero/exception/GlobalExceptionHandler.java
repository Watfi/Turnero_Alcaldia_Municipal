package com.example.Turnero.exception;

import com.example.Turnero.dto.ApiErrorDTO;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Manejador global de excepciones: convierte errores en respuestas JSON consistentes.
 */
@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    /** Errores de validación (@Valid) */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrorDTO> handleValidation(
            MethodArgumentNotValidException ex, HttpServletRequest req) {

        List<ApiErrorDTO.CampoError> campoErrores = ex.getBindingResult()
            .getFieldErrors()
            .stream()
            .map(fe -> ApiErrorDTO.CampoError.builder()
                .campo(fe.getField())
                .mensaje(fe.getDefaultMessage())
                .valorRechazado(fe.getRejectedValue())
                .build())
            .toList();

        ApiErrorDTO error = ApiErrorDTO.builder()
            .status(HttpStatus.BAD_REQUEST.value())
            .error("VALIDATION_ERROR")
            .mensaje("Uno o más campos tienen valores inválidos")
            .ruta(req.getRequestURI())
            .timestamp(LocalDateTime.now())
            .erroresCampos(campoErrores)
            .build();

        log.warn("Error de validación en {}: {}", req.getRequestURI(), campoErrores);
        return ResponseEntity.badRequest().body(error);
    }

    /** Errores de negocio del Turnero */
    @ExceptionHandler(TurneroException.class)
    public ResponseEntity<ApiErrorDTO> handleTurnero(
            TurneroException ex, HttpServletRequest req) {

        ApiErrorDTO error = ApiErrorDTO.builder()
            .status(ex.getStatus().value())
            .error(ex.getStatus().name())
            .mensaje(ex.getMessage())
            .ruta(req.getRequestURI())
            .timestamp(LocalDateTime.now())
            .build();

        log.warn("Error de negocio [{}]: {}", ex.getStatus(), ex.getMessage());
        return ResponseEntity.status(ex.getStatus()).body(error);
    }

    /** Errores inesperados */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiErrorDTO> handleGeneral(
            Exception ex, HttpServletRequest req) {

        log.error("Error inesperado en {}: {}", req.getRequestURI(), ex.getMessage(), ex);

        ApiErrorDTO error = ApiErrorDTO.builder()
            .status(HttpStatus.INTERNAL_SERVER_ERROR.value())
            .error("INTERNAL_ERROR")
            .mensaje("Error interno del servidor. Contacte al administrador.")
            .ruta(req.getRequestURI())
            .timestamp(LocalDateTime.now())
            .build();

        return ResponseEntity.internalServerError().body(error);
    }
}
