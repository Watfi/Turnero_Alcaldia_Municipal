package com.example.Turnero.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

/**
 * Representa una Secretaría o dependencia municipal
 * (ej. Hacienda, Salud, Deporte, Gobierno, Turismo).
 */
@Entity
@Table(name = "secretarias")
@Getter @Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Secretaria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Nombre completo: "Secretaría de Hacienda" */
    @Column(nullable = false, unique = true)
    private String nombre;

    /** Código corto para identificación: HAC, SAL, DEP, GOB, TUR, INS */
    @Column(nullable = false, unique = true, length = 5)
    private String codigo;

    /** Descripción breve visible en el kiosco */
    private String descripcion;

    /** Color primario en formato HEX (para el UI del kiosco) */
    @Column(length = 10)
    private String colorPrimario;

    /** Nombre del ícono (material-icons o similar) */
    @Column(length = 50)
    private String icono;

    /** Si la secretaría está habilitada para recibir turnos */
    @Column(nullable = false)
    @Builder.Default
    private Boolean activa = true;

    @OneToMany(mappedBy = "secretaria", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Builder.Default
    private List<Servicio> servicios = new ArrayList<>();
}
