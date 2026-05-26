package com.example.Turnero.exception;

import org.springframework.http.HttpStatus;

/**
 * Excepción de negocio del sistema de turnos.
 * Permite transportar un HttpStatus específico para la respuesta REST.
 */
public class TurneroException extends RuntimeException {

    private final HttpStatus status;

    public TurneroException(String mensaje) {
        super(mensaje);
        this.status = HttpStatus.BAD_REQUEST;
    }

    public TurneroException(String mensaje, HttpStatus status) {
        super(mensaje);
        this.status = status;
    }

    public TurneroException(String mensaje, Throwable causa) {
        super(mensaje, causa);
        this.status = HttpStatus.INTERNAL_SERVER_ERROR;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
