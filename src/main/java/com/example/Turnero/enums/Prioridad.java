package com.example.Turnero.enums;

/**
 * Niveles de prioridad de atención.
 * Mayor nivel = mayor prioridad en la cola.
 */
public enum Prioridad {
    DISCAPACIDAD(4, "Discapacidad"),
    EMBARAZADA(3, "Embarazada"),
    ADULTO_MAYOR(2, "Adulto Mayor"),
    REGULAR(1, "Regular");

    private final int nivel;
    private final String descripcion;

    Prioridad(int nivel, String descripcion) {
        this.nivel = nivel;
        this.descripcion = descripcion;
    }

    public int getNivel() {
        return nivel;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public boolean esPrioritario() {
        return this != REGULAR;
    }
}
