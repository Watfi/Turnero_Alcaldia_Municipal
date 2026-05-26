import { Component, OnInit, signal, computed } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { KioscoHeaderComponent } from '../../../../shared/components/kiosco-header.component';
import { KioscoFooterComponent } from '../../../../shared/components/kiosco-footer.component';
import { ApiService } from '../../../../core/services/api.service';
import { KioscoStateService } from '../../../../core/services/kiosco-state.service';
import { ServicioDTO } from '../../../../core/models/turno.model';

@Component({
  selector: 'app-motivo',
  standalone: true,
  imports: [CommonModule, KioscoHeaderComponent, KioscoFooterComponent],
  template: `
    <div class="kiosco-screen">
      <app-kiosco-header
        titulo="Motivo de Visita"
        subtitulo="Paso 3 de 3"
      />

      <div class="kiosco-content py-8">
        <div class="kiosco-card-main">

          <!-- Header de secretaría (color dinámico) -->
          <div
            class="py-6 px-8 text-white"
            [style.background-color]="colorSecretaria()"
          >
            <div class="flex items-center gap-4">
              <div class="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                <span class="material-icons text-3xl">{{ iconoSecretaria() }}</span>
              </div>
              <div>
                <h2 class="text-2xl font-bold">{{ nombreSecretaria() }}</h2>
                <p class="text-white/80 text-sm">{{ descripcionSecretaria() }}</p>
              </div>
            </div>

            <!-- Badge atención prioritaria -->
            @if (esPrioritario()) {
              <div class="mt-3 inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-1.5">
                <span class="material-icons text-sm">star</span>
                <span class="text-sm font-semibold">Atención Prioritaria Activada</span>
              </div>
            }
          </div>

          <!-- Servicios / motivos de visita -->
          @if (cargando()) {
            <div class="flex items-center justify-center py-20">
              <div class="animate-spin rounded-full h-12 w-12 border-4 border-t-transparent"
                   [style.border-color]="colorSecretaria()"></div>
            </div>
          } @else {
            <div class="p-8">
              <p class="text-gray-500 text-sm font-medium mb-4">
                Seleccione el servicio que necesita:
              </p>
              <div class="grid grid-cols-2 gap-4">
                @for (svc of servicios(); track svc.id) {
                  <button
                    class="bg-white rounded-2xl border-2 border-gray-100 p-5
                           text-left cursor-pointer transition-all duration-150
                           hover:shadow-md hover:-translate-y-0.5 active:scale-95
                           flex flex-col gap-2 group"
                    [style.border-left-width]="'4px'"
                    [style.border-left-color]="colorSecretaria()"
                    (click)="seleccionar(svc)"
                  >
                    <span class="material-icons text-2xl"
                          [style.color]="colorSecretaria()">
                      {{ getIconoServicio(svc.codigo) }}
                    </span>
                    <span class="font-semibold text-gray-800 text-sm leading-snug">
                      {{ svc.nombre }}
                    </span>
                    <span class="text-gray-400 text-xs line-clamp-2">
                      {{ svc.descripcion }}
                    </span>
                    @if (svc.turnosEspera > 0) {
                      <span class="text-xs bg-orange-50 text-orange-600 rounded-full px-2 py-0.5 self-start font-medium">
                        {{ svc.turnosEspera }} en espera
                      </span>
                    }
                  </button>
                }
              </div>
            </div>
          }

          <!-- Botón volver -->
          <div class="px-8 pb-8">
            <button class="btn-secondary" (click)="volver()">
              <span class="material-icons">arrow_back</span>
              Ir al inicio
            </button>
          </div>
        </div>
      </div>

      <app-kiosco-footer />
    </div>
  `,
})
export class MotivoComponent implements OnInit {
  servicios  = signal<ServicioDTO[]>([]);
  cargando   = signal(true);

  colorSecretaria    = signal('#4a7c59');
  iconoSecretaria    = signal('help');
  nombreSecretaria   = signal('');
  descripcionSecretaria = signal('');

  esPrioritario = computed(() =>
    ['ADULTO_MAYOR', 'EMBARAZADA', 'DISCAPACIDAD'].includes(
      this.state.state().prioridad ?? ''
    )
  );

  constructor(
    private api: ApiService,
    private state: KioscoStateService,
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    const sec = this.state.state().secretariaSeleccionada;
    if (!sec) { this.router.navigate(['/kiosco/secretaria']); return; }

    this.colorSecretaria.set(sec.colorPrimario);
    this.iconoSecretaria.set(sec.icono);
    this.nombreSecretaria.set(sec.nombre);
    this.descripcionSecretaria.set(sec.descripcion);

    this.api.getServiciosPorSecretaria(sec.id).subscribe({
      next: data => { this.servicios.set(data); this.cargando.set(false); },
      error: () => {
        this.servicios.set(SERVICIOS_FALLBACK[sec.codigo] ?? []);
        this.cargando.set(false);
      },
    });
  }

  seleccionar(svc: ServicioDTO): void {
    this.state.setServicio(svc);

    const kState = this.state.state();
    if (!kState.nombreCiudadano || !kState.correo || !svc || !kState.prioridad) {
      this.router.navigate(['/kiosco/identificacion']);
      return;
    }

    this.api.registrarTurno({
      nombreCiudadano: kState.nombreCiudadano,
      correo: kState.correo,
      servicioId: svc.id,
      prioridad: kState.prioridad,
    }).subscribe({
      next: turno => {
        this.state.setTurnoEmitido(turno);
        this.router.navigate(['/kiosco/turno-asignado']);
      },
      error: err => {
        alert('Error al registrar el turno. Por favor intente nuevamente.');
        console.error(err);
      },
    });
  }

  volver(): void {
    this.state.reset();
    this.router.navigate(['/kiosco/identificacion']);
  }

  getIconoServicio(codigo: string): string {
    const iconos: Record<string, string> = {
      HAC1: 'home', HAC2: 'store', HAC3: 'description', HAC4: 'handshake',
      SAL1: 'local_hospital', SAL2: 'vaccines', SAL3: 'card_membership', SAL4: 'favorite',
      DEP1: 'sports_soccer', DEP2: 'emoji_events', DEP3: 'stadium',
      GOB1: 'badge', PQRS: 'feedback', GOB3: 'balance',
      TUR1: 'info', TUR2: 'hotel', TUR3: 'celebration',
      AM: 'elderly', VIV: 'apartment', INS1: 'support_agent',
    };
    return iconos[codigo] ?? 'task';
  }
}

// Datos de respaldo por secretaría
const SERVICIOS_FALLBACK: Record<string, ServicioDTO[]> = {
  DEP: [
    { id: 1, nombre: 'Inscripción de Escenarios', codigo: 'DEP3', descripcion: 'Reserva y uso de canchas deportivas', secretariaId: 1, secretariaNombre: 'Deporte', turnosEspera: 0, activo: true },
    { id: 2, nombre: 'Premios para Eventos',      codigo: 'DEP2', descripcion: 'Apoyos económicos y premios deportivos', secretariaId: 1, secretariaNombre: 'Deporte', turnosEspera: 0, activo: true },
    { id: 3, nombre: 'Inscripción a Liga',        codigo: 'DEP1', descripcion: 'Registro en ligas municipales', secretariaId: 1, secretariaNombre: 'Deporte', turnosEspera: 0, activo: true },
    { id: 4, nombre: 'Implementación Deportiva',  codigo: 'DEP1', descripcion: 'Solicitud de materiales deportivos', secretariaId: 1, secretariaNombre: 'Deporte', turnosEspera: 0, activo: true },
  ],
  HAC: [
    { id: 5, nombre: 'Impuesto Predial', codigo: 'HAC1', descripcion: 'Pago y consulta de impuesto predial', secretariaId: 2, secretariaNombre: 'Hacienda', turnosEspera: 0, activo: true },
    { id: 6, nombre: 'Industria y Comercio', codigo: 'HAC2', descripcion: 'Declaraciones tributarias ICA', secretariaId: 2, secretariaNombre: 'Hacienda', turnosEspera: 0, activo: true },
    { id: 7, nombre: 'Certificaciones', codigo: 'HAC3', descripcion: 'Paz y salvo, estados de cuenta', secretariaId: 2, secretariaNombre: 'Hacienda', turnosEspera: 0, activo: true },
    { id: 8, nombre: 'Acuerdos de Pago', codigo: 'HAC4', descripcion: 'Facilidades de pago para deudas', secretariaId: 2, secretariaNombre: 'Hacienda', turnosEspera: 0, activo: true },
  ],
  SAL: [
    { id: 9,  nombre: 'Consulta Médica',        codigo: 'SAL1', descripcion: 'Atención médica general', secretariaId: 3, secretariaNombre: 'Salud', turnosEspera: 0, activo: true },
    { id: 10, nombre: 'Vacunación',              codigo: 'SAL2', descripcion: 'Esquema de vacunación', secretariaId: 3, secretariaNombre: 'Salud', turnosEspera: 0, activo: true },
    { id: 11, nombre: 'Afiliación SGSSS',        codigo: 'SAL3', descripcion: 'Trámites de afiliación en salud', secretariaId: 3, secretariaNombre: 'Salud', turnosEspera: 0, activo: true },
    { id: 12, nombre: 'Programas de Bienestar',  codigo: 'SAL4', descripcion: 'Programas de bienestar familiar', secretariaId: 3, secretariaNombre: 'Salud', turnosEspera: 0, activo: true },
  ],
};
