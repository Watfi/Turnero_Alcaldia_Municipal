package com.example.Turnero.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * Servicio o motivo de visita dentro de una Secretaría.
 * Cada servicio tiene su propio contador correlativo de turnos.
 */
@Entity
@Table(name = "servicios")
@Getter @Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Servicio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Nombre visible: "Impuesto Predial", "Vacunación", etc. */
    @Column(nullable = false)
    private String nombre;

    /** Código único para prefijo de turno: HAC1, SAL2, PQRS, AM, etc. */
    @Column(nullable = false, unique = true, length = 6)
    private String codigo;

    /** Descripción breve del servicio para el kiosco */
    @Column(length = 300)
    private String descripcion;

    /** Secretaría a la que pertenece este servicio */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "secretaria_id", nullable = false)
    private Secretaria secretaria;

    /**
     * Contador correlativo de turnos emitidos.
     * Se incrementa con bloqueo pesimista para evitar duplicados.
     */
    @Column(nullable = false)
    @Builder.Default
    private Integer contadorActual = 0;

    /** Si el servicio está habilitado para emitir turnos */
    @Column(nullable = false)
    @Builder.Default
    private Boolean activo = true;

    /**
     * Indica si este servicio aplica aging de PQRS.
     * Cuando es true y un turno REGULAR lleva más de N minutos, sube prioridad.
     */
    @Column(nullable = false)
    @Builder.Default
    private Boolean aplicaAging = false;
}
