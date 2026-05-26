package com.example.Turnero.repository;

import com.example.Turnero.entity.Servicio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ServicioRepository extends JpaRepository<Servicio, Long> {

    List<Servicio> findByActivoTrue();

    List<Servicio> findBySecretariaIdAndActivoTrue(Long secretariaId);

    Optional<Servicio> findByCodigo(String codigo);

    boolean existsByCodigo(String codigo);

    /**
     * Obtiene el Servicio con bloqueo pesimista para incrementar el contador
     * de forma segura bajo concurrencia.
     */
    @Query(value = "SELECT * FROM servicios WHERE id = :id FOR UPDATE", nativeQuery = true)
    Optional<Servicio> findByIdWithLock(@Param("id") Long id);
}
