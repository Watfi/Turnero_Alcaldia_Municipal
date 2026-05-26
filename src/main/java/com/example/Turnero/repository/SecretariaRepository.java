package com.example.Turnero.repository;

import com.example.Turnero.entity.Secretaria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SecretariaRepository extends JpaRepository<Secretaria, Long> {

    List<Secretaria> findByActivaTrue();

    Optional<Secretaria> findByCodigo(String codigo);

    boolean existsByCodigo(String codigo);
}
