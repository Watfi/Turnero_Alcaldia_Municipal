package com.example.Turnero.repository;

import com.example.Turnero.entity.Turno;
import com.example.Turnero.enums.EstadoTurno;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TurnoRepository extends JpaRepository<Turno, Long> {

    /** Todos los turnos en espera de un servicio, ordenados por fecha de creación (FIFO) */
    List<Turno> findByServicioIdAndEstadoOrderByFechaCreacionAsc(Long servicioId, EstadoTurno estado);

    /** Todos los turnos en espera de todos los servicios de una secretaría */
    @Query("""
        SELECT t FROM Turno t
        WHERE t.servicio.secretaria.id = :secretariaId
          AND t.estado = :estado
        ORDER BY t.fechaCreacion ASC
    """)
    List<Turno> findBySecretariaIdAndEstado(@Param("secretariaId") Long secretariaId,
                                             @Param("estado") EstadoTurno estado);

    /** Turno actualmente en atención para un servicio */
    Optional<Turno> findByServicioIdAndEstado(Long servicioId, EstadoTurno estado);

    /** Conteo de turnos por estado en un servicio */
    long countByServicioIdAndEstado(Long servicioId, EstadoTurno estado);

    /** Turnos PQRS en espera creados antes de cierta fecha (para detectar aging) */
    @Query("""
        SELECT t FROM Turno t
        WHERE t.servicio.aplicaAging = true
          AND t.estado = 'ESPERANDO'
          AND t.fechaCreacion <= :umbral
        ORDER BY t.fechaCreacion ASC
    """)
    List<Turno> findTurnosEnvejecidos(@Param("umbral") LocalDateTime umbral);

    /** Buscar turno por número legible */
    Optional<Turno> findByNumeroTurno(String numeroTurno);

    /** Todos los turnos en espera (cross-service), ordenados por prioridad y fecha */
    @Query("""
        SELECT t FROM Turno t
        WHERE t.estado = 'ESPERANDO'
        ORDER BY t.fechaCreacion ASC
    """)
    List<Turno> findAllEsperandoOrderByFecha();

    /** Estadísticas: turnos atendidos hoy */
    @Query("""
        SELECT COUNT(t) FROM Turno t
        WHERE t.estado = 'FINALIZADO'
          AND t.fechaLlamado >= :inicio
          AND t.fechaLlamado < :fin
    """)
    long countAtendidosEntre(@Param("inicio") LocalDateTime inicio, @Param("fin") LocalDateTime fin);

    /** Reporte: frecuencia de servicios por turnos FINALIZADOS */
    @Query("""
        SELECT t.servicio.id,
               t.servicio.nombre,
               t.servicio.secretaria.id,
               t.servicio.secretaria.nombre,
               t.servicio.secretaria.colorPrimario,
               COUNT(t)
        FROM Turno t
        WHERE t.estado = 'FINALIZADO'
        GROUP BY t.servicio.id, t.servicio.nombre,
                 t.servicio.secretaria.id, t.servicio.secretaria.nombre, t.servicio.secretaria.colorPrimario
        ORDER BY t.servicio.secretaria.nombre ASC, COUNT(t) DESC
    """)
    List<Object[]> countFinalizadosPorServicio();
}
