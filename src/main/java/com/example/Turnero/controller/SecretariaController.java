package com.example.Turnero.controller;

import com.example.Turnero.dto.SecretariaDTO;
import com.example.Turnero.dto.ServicioDTO;
import com.example.Turnero.service.TurnoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/secretarias")
@RequiredArgsConstructor
@Tag(name = "Secretarías", description = "Catálogo de secretarías y sus servicios")
@CrossOrigin(origins = "*")
public class SecretariaController {

    private final TurnoService turnoService;

    @GetMapping
    @Operation(summary = "Listar secretarías activas", description = "Retorna todas las secretarías con sus servicios y conteos de espera")
    public ResponseEntity<List<SecretariaDTO>> listar() {
        return ResponseEntity.ok(turnoService.listarSecretarias());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener secretaría por ID")
    public ResponseEntity<SecretariaDTO> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(turnoService.obtenerSecretaria(id));
    }

    @GetMapping("/{id}/servicios")
    @Operation(summary = "Servicios de una secretaría")
    public ResponseEntity<List<ServicioDTO>> servicios(@PathVariable Long id) {
        return ResponseEntity.ok(turnoService.listarServiciosPorSecretaria(id));
    }
}
