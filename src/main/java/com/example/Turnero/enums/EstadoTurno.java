package com.example.Turnero.enums;

/**
 * Estados del ciclo de vida de un turno.
 */
public enum EstadoTurno {
    ESPERANDO("Esperando"),
    EN_ATENCION("En atención"),
    FINALIZADO("Finalizado"),
    CANCELADO("Cancelado");

    private final String descripcion;

    EstadoTurno(String descripcion) {
        this.descripcion = descripcion;
    }

    public String getDescripcion() {
        return descripcion;
    }
}
