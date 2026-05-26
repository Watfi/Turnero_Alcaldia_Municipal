package com.example.Turnero.controller;

import com.example.Turnero.dto.ApiErrorDTO;
import com.example.Turnero.dto.TurnoRequestDTO;
import com.example.Turnero.dto.TurnoResponseDTO;
import com.example.Turnero.enums.EstadoTurno;
import com.example.Turnero.service.TurnoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/turnos")
@RequiredArgsConstructor
@Tag(name = "Turnos", description = "Gestión del ciclo de vida de los turnos")
@CrossOrigin(origins = "*")
public class TurnoController {

    private final TurnoService turnoService;

    // ─── Registrar turno ──────────────────────────────────────────────────────

    @PostMapping
    @Operation(
        summary = "Registrar turno",
        description = "Emite un nuevo turno para un ciudadano y envía notificación al celular"
    )
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Turno creado exitosamente"),
        @ApiResponse(responseCode = "400", description = "Datos inválidos",
            content = @Content(schema = @Schema(implementation = ApiErrorDTO.class))),
        @ApiResponse(responseCode = "404", description = "Servicio no encontrado",
            content = @Content(schema = @Schema(implementation = ApiErrorDTO.class)))
    })
    public ResponseEntity<TurnoResponseDTO> registrar(@Valid @RequestBody TurnoRequestDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(turnoService.registrarTurno(request));
    }

    // ─── Llamar siguiente ─────────────────────────────────────────────────────

    @PostMapping("/llamar/{servicioId}")
    @Operation(
        summary = "Llamar siguiente turno",
        description = "Selecciona y llama al siguiente turno del servicio aplicando: " +
                      "prioridad → aging PQRS → fairness 3:1 → FIFO"
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Turno llamado"),
        @ApiResponse(responseCode = "404", description = "Sin turnos en espera"),
        @ApiResponse(responseCode = "409", description = "Ya hay un turno en atención")
    })
    public ResponseEntity<TurnoResponseDTO> llamarSiguiente(@PathVariable Long servicioId) {
        return ResponseEntity.ok(turnoService.llamarSiguiente(servicioId));
    }

    // ─── Finalizar ────────────────────────────────────────────────────────────

    @PutMapping("/{id}/finalizar")
    @Operation(summary = "Finalizar atención", description = "Marca el turno como FINALIZADO")
    public ResponseEntity<TurnoResponseDTO> finalizar(@PathVariable Long id) {
        return ResponseEntity.ok(turnoService.finalizarTurno(id));
    }

    // ─── Cancelar ─────────────────────────────────────────────────────────────

    @PutMapping("/{id}/cancelar")
    @Operation(summary = "Cancelar turno", description = "Cancela un turno en espera o en atención")
    public ResponseEntity<TurnoResponseDTO> cancelar(@PathVariable Long id) {
        return ResponseEntity.ok(turnoService.cancelarTurno(id));
    }

    // ─── Consultas ────────────────────────────────────────────────────────────

    @GetMapping("/{id}")
    @Operation(summary = "Obtener turno por ID")
    public ResponseEntity<TurnoResponseDTO> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(turnoService.obtenerTurno(id));
    }

    @GetMapping("/numero/{numeroTurno}")
    @Operation(
        summary = "Consultar turno por número",
        description = "Permite al ciudadano consultar su posición en la cola por el número de turno (ej. HAC-015)"
    )
    public ResponseEntity<TurnoResponseDTO> obtenerPorNumero(@PathVariable String numeroTurno) {
        return ResponseEntity.ok(turnoService.obtenerTurnoPorNumero(numeroTurno));
    }

    @GetMapping
    @Operation(summary = "Listar turnos por estado", description = "Filtra turnos por estado (ESPERANDO, EN_ATENCION, FINALIZADO, CANCELADO)")
    public ResponseEntity<List<TurnoResponseDTO>> listarPorEstado(
            @RequestParam(defaultValue = "ESPERANDO") EstadoTurno estado) {
        return ResponseEntity.ok(turnoService.listarPorEstado(estado));
    }

    @GetMapping("/esperando/servicio/{servicioId}")
    @Operation(summary = "Cola de espera de un servicio")
    public ResponseEntity<List<TurnoResponseDTO>> listarEsperandoPorServicio(@PathVariable Long servicioId) {
        return ResponseEntity.ok(turnoService.listarEsperandoPorServicio(servicioId));
    }

    @GetMapping("/esperando/secretaria/{secretariaId}")
    @Operation(summary = "Cola de espera de una secretaría (todos sus servicios)")
    public ResponseEntity<List<TurnoResponseDTO>> listarEsperandoPorSecretaria(@PathVariable Long secretariaId) {
        return ResponseEntity.ok(turnoService.listarEsperandoPorSecretaria(secretariaId));
    }

    @GetMapping("/estadisticas")
    @Operation(summary = "Estadísticas del día")
    public ResponseEntity<Map<String, Object>> estadisticas() {
        return ResponseEntity.ok(turnoService.estadisticasHoy());
    }

    @GetMapping("/reportes/servicios-frecuentes")
    @Operation(summary = "Reporte: servicios más frecuentes por secretaría")
    public ResponseEntity<List<Map<String, Object>>> reporteServiciosFrecuentes() {
        return ResponseEntity.ok(turnoService.reporteServiciosFrecuentes());
    }
}
