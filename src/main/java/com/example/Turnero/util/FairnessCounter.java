package com.example.Turnero.util;

import org.springframework.stereotype.Component;

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Contador de equidad (fairness) por servicio.
 *
 * <p>Implementa el ratio 3 prioritarios : 1 regular:
 * cada vez que se sirve un turno prioritario se incrementa el contador.
 * Al llegar a {@code ratio} (configurado en propiedades), se fuerza un regular.
 * Cuando se sirve un regular, el contador vuelve a cero.</p>
 *
 * <p>Thread-safe mediante {@link ConcurrentHashMap} y {@link AtomicInteger}.</p>
 */
@Component
public class FairnessCounter {

    /** servicioId → cantidad de turnos prioritarios consecutivos servidos */
    private final ConcurrentHashMap<Long, AtomicInteger> contadores = new ConcurrentHashMap<>();

    public int getContador(Long servicioId) {
        return contadores.computeIfAbsent(servicioId, k -> new AtomicInteger(0)).get();
    }

    public void incrementar(Long servicioId) {
        contadores.computeIfAbsent(servicioId, k -> new AtomicInteger(0)).incrementAndGet();
    }

    public void reiniciar(Long servicioId) {
        contadores.computeIfAbsent(servicioId, k -> new AtomicInteger(0)).set(0);
    }

    public void reiniciarTodos() {
        contadores.clear();
    }
}
