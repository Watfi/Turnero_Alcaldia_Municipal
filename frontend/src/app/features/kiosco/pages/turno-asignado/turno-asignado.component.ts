import { Component, OnInit, signal, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { KioscoHeaderComponent } from '../../../../shared/components/kiosco-header.component';
import { KioscoFooterComponent } from '../../../../shared/components/kiosco-footer.component';
import { KioscoStateService } from '../../../../core/services/kiosco-state.service';
import { TurnoResponse } from '../../../../core/models/turno.model';

@Component({
  selector: 'app-turno-asignado',
  standalone: true,
  imports: [CommonModule, FormsModule, KioscoHeaderComponent, KioscoFooterComponent],
  template: `
    <div class="kiosco-screen">
      <app-kiosco-header titulo="Turno Asignado" subtitulo="¡Listo!" />

      <div class="kiosco-content py-8">
        <div class="kiosco-card-main animate-fade-in">

          @if (turno(); as t) {
            <!-- Header de éxito -->
            <div
              class="py-8 flex flex-col items-center gap-4"
              [style.background-color]="t.secretariaColor || '#4a7c59'"
            >
              <!-- Ícono check animado -->
              <div class="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center animate-bounce-gentle">
                <span class="material-icons text-white text-5xl">check_circle</span>
              </div>
              <h2 class="text-white text-2xl font-bold text-center px-4">
                ¡Su turno ha sido asignado con éxito!
              </h2>
            </div>

            <!-- Número de turno prominente -->
            <div class="flex justify-center -mt-7 mb-6 px-8">
              <div
                class="rounded-2xl px-10 py-5 shadow-xl text-center"
                [style.background-color]="t.secretariaColor || '#4a7c59'"
              >
                <p class="text-white/70 text-sm font-medium uppercase tracking-widest">
                  Número de turno
                </p>
                <p class="text-white text-5xl font-extrabold tracking-widest mt-1">
                  {{ t.numeroTurno }}
                </p>
              </div>
            </div>

            <!-- Información del turno -->
            <div class="px-8 space-y-4 mb-6">
              <!-- Datos ciudadano -->
              <div class="bg-gray-50 rounded-2xl p-5 space-y-3">
                <div class="flex justify-between items-center">
                  <span class="text-gray-500 text-sm">Ciudadano</span>
                  <span class="font-semibold text-gray-800">{{ t.nombreCiudadano }}</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-gray-500 text-sm">Dependencia</span>
                  <span class="font-semibold text-gray-800">{{ t.secretariaNombre }}</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-gray-500 text-sm">Servicio</span>
                  <span class="font-semibold text-gray-800 text-right max-w-[55%]">{{ t.servicioNombre }}</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-gray-500 text-sm">Prioridad</span>
                  <span
                    class="font-semibold px-3 py-1 rounded-full text-sm text-white"
                    [style.background-color]="t.secretariaColor || '#4a7c59'"
                  >
                    {{ t.prioridadDescripcion }}
                  </span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-gray-500 text-sm">Posición en cola</span>
                  <span class="font-bold text-gray-800 text-lg">
                    {{ t.posicionCola > 0 ? '#' + t.posicionCola : 'Próximo' }}
                  </span>
                </div>
              </div>

              <!-- Notificación -->
              <div class="bg-blue-50 rounded-2xl p-5 flex items-start gap-3">
                <span class="material-icons text-blue-500 mt-0.5">email</span>
                <div>
                  <p class="text-blue-800 font-semibold text-sm">
                    Notificación enviada por correo
                  </p>
                  <p class="text-blue-600 text-xs mt-0.5">
                    Se enviará un correo a <strong>{{ t.correoMascarado }}</strong> cuando su turno sea llamado.
                  </p>
                </div>
              </div>

              <!-- Mensaje de espera -->
              <div class="text-center py-2">
                <p class="text-gray-600 font-medium">
                  <span class="material-icons text-amber-500 align-middle mr-1">schedule</span>
                  Por favor, espere a que lo llamen por el número
                  <strong>{{ t.numeroTurno }}</strong>
                </p>
              </div>
            </div>

            <!-- Contador regreso automático -->
            <div class="px-8 pb-4 text-center">
              <p class="text-gray-400 text-sm">
                Regresando al inicio en
                <span class="font-bold text-primary-600">{{ contador() }}</span> segundos
              </p>
              <div class="mt-2 h-1 bg-gray-100 rounded-full overflow-hidden">
                <div
                  class="h-full bg-primary-500 transition-all duration-1000"
                  [style.width.%]="(contador() / 15) * 100"
                ></div>
              </div>
            </div>

            <!-- Botón finalizar -->
            <div class="px-8 pb-8 pt-2">
              <button class="btn-primary" (click)="finalizar()">
                <span class="material-icons">home</span>
                Finalizar y volver al inicio
              </button>
            </div>
          } @else {
            <!-- Sin turno (redirigir) -->
            <div class="flex flex-col items-center justify-center py-20 px-8 text-center">
              <span class="material-icons text-gray-300 text-6xl">error_outline</span>
              <p class="text-gray-500 mt-4">No hay turno disponible.</p>
              <button class="btn-primary mt-6 max-w-xs" (click)="finalizar()">
                Ir al inicio
              </button>
            </div>
          }
        </div>
      </div>

      <app-kiosco-footer />
    </div>
  `,
})
export class TurnoAsignadoComponent implements OnInit, OnDestroy {
  turno   = signal<TurnoResponse | null>(null);
  contador = signal(15);
  private intervalId?: ReturnType<typeof setInterval>;

  constructor(
    private state: KioscoStateService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    const t = this.state.state().turnoEmitido;
    if (!t) { this.router.navigate(['/kiosco/identificacion']); return; }
    this.turno.set(t);

    // Contador regresivo de 15 segundos
    this.intervalId = setInterval(() => {
      this.contador.update(v => {
        if (v <= 1) { this.finalizar(); return 0; }
        return v - 1;
      });
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.intervalId) clearInterval(this.intervalId);
  }

  finalizar(): void {
    if (this.intervalId) clearInterval(this.intervalId);
    this.state.reset();
    this.router.navigate(['/kiosco/identificacion']);
  }
}
