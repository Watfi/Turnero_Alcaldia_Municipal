package com.example.Turnero.entity;

import com.example.Turnero.enums.EstadoTurno;
import com.example.Turnero.enums.Prioridad;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Turno de atención emitido a un ciudadano.
 * Ciclo: ESPERANDO → EN_ATENCION → FINALIZADO | CANCELADO
 */
@Entity
@Table(name = "turnos", indexes = {
    @Index(name = "idx_turno_estado",          columnList = "estado"),
    @Index(name = "idx_turno_servicio_estado", columnList = "servicio_id, estado"),
    @Index(name = "idx_turno_numero",          columnList = "numero_turno", unique = true)
})
@Getter @Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Turno {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Número legible: "HAC-001", "PQRS-015", "SAL-003" */
    @Column(name = "numero_turno", nullable = false, unique = true, length = 15)
    private String numeroTurno;

    /** Número correlativo puro (sin prefijo) para ordenamiento */
    @Column(nullable = false)
    private Integer numero;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Prioridad prioridad;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private EstadoTurno estado = EstadoTurno.ESPERANDO;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "servicio_id", nullable = false)
    private Servicio servicio;

    /** Nombre completo del ciudadano */
    @Column(name = "nombre_ciudadano", nullable = false, length = 120)
    private String nombreCiudadano;

    /** Correo electrónico para notificaciones */
    @Column(nullable = false, length = 255)
    private String correo;

    /** Momento en que se generó el turno */
    @Column(name = "fecha_creacion", nullable = false)
    @Builder.Default
    private LocalDateTime fechaCreacion = LocalDateTime.now();

    /** Momento en que el operador llamó al ciudadano */
    @Column(name = "fecha_llamado")
    private LocalDateTime fechaLlamado;

    /** Momento en que se finalizó o canceló la atención */
    @Column(name = "fecha_finalizacion")
    private LocalDateTime fechaFinalizacion;

    /** Prioridad efectiva calculada en runtime (no persiste). */
    @Transient
    private Prioridad prioridadEfectiva;

    /** Minutos de espera desde la creación hasta el llamado (o hasta ahora si sigue esperando) */
    @Transient
    public long getMinutosEspera() {
        if (fechaLlamado != null) {
            return java.time.Duration.between(fechaCreacion, fechaLlamado).toMinutes();
        }
        return java.time.Duration.between(fechaCreacion, LocalDateTime.now()).toMinutes();
    }
}
