import { Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { KioscoHeaderComponent } from '../../../../shared/components/kiosco-header.component';
import { KioscoFooterComponent } from '../../../../shared/components/kiosco-footer.component';
import { ApiService } from '../../../../core/services/api.service';
import { KioscoStateService } from '../../../../core/services/kiosco-state.service';
import { SecretariaDTO } from '../../../../core/models/turno.model';

@Component({
  selector: 'app-secretaria',
  standalone: true,
  imports: [CommonModule, KioscoHeaderComponent, KioscoFooterComponent],
  template: `
    <div class="kiosco-screen">
      <app-kiosco-header
        titulo="Selección de Dependencia"
        subtitulo="Paso 2 de 3"
      />

      <div class="kiosco-content py-8">
        <div class="kiosco-card-main">

          <div class="bg-primary-500 py-6 px-8 text-white text-center">
            <span class="material-icons text-4xl mb-1 block">corporate_fare</span>
            <h2 class="text-2xl font-bold">Seleccione la dependencia</h2>
            <p class="text-primary-100 text-sm mt-1">
              a la que se dirige hoy
            </p>
          </div>

          @if (cargando()) {
            <div class="flex items-center justify-center py-20">
              <div class="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
            </div>
          } @else {
            <div class="p-8">
              <div class="grid grid-cols-3 gap-4">
                @for (sec of secretarias(); track sec.id) {
                  <button
                    class="kiosko-card min-h-[140px]"
                    [style.border-color]="sec.colorPrimario"
                    (click)="seleccionar(sec)"
                  >
                    <!-- Ícono circular -->
                    <div
                      class="secretaria-icon"
                      [style.background-color]="sec.colorPrimario"
                    >
                      <span class="material-icons text-3xl">{{ sec.icono }}</span>
                    </div>
                    <!-- Nombre -->
                    <span class="text-gray-700 font-semibold text-sm leading-tight">
                      {{ sec.nombre }}
                    </span>
                    <!-- Badge turnos en espera -->
                    @if (sec.totalEspera > 0) {
                      <span class="text-xs bg-orange-100 text-orange-700 rounded-full px-2 py-0.5 font-medium">
                        {{ sec.totalEspera }} en espera
                      </span>
                    }
                  </button>
                }
              </div>
            </div>
          }

          <!-- Volver -->
          <div class="px-8 pb-8">
            <button class="btn-secondary" (click)="volver()">
              <span class="material-icons">arrow_back</span>
              Volver al inicio
            </button>
          </div>
        </div>
      </div>

      <app-kiosco-footer />
    </div>
  `,
})
export class SecretariaComponent implements OnInit {
  secretarias = signal<SecretariaDTO[]>([]);
  cargando = signal(true);

  constructor(
    private api: ApiService,
    private state: KioscoStateService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.api.getSecretarias().subscribe({
      next: data => { this.secretarias.set(data); this.cargando.set(false); },
      error: () => {
        // Datos de respaldo si el servidor no está disponible
        this.secretarias.set(SECRETARIAS_FALLBACK);
        this.cargando.set(false);
      },
    });
  }

  seleccionar(sec: SecretariaDTO): void {
    this.state.setSecretaria(sec);
    this.router.navigate(['/kiosco/motivo', sec.id]);
  }

  volver(): void {
    this.router.navigate(['/kiosco/identificacion']);
  }
}

// Datos de respaldo para modo offline / demo
const SECRETARIAS_FALLBACK: SecretariaDTO[] = [
  { id: 1, nombre: 'Secretaría de Deporte',   codigo: 'DEP', descripcion: 'Inscripciones y eventos deportivos', colorPrimario: '#e07b24', icono: 'sports_soccer',   activa: true, servicios: [], totalEspera: 0 },
  { id: 2, nombre: 'Secretaría de Turismo',   codigo: 'TUR', descripcion: 'Fomento turístico',                  colorPrimario: '#00796b', icono: 'travel_explore',   activa: true, servicios: [], totalEspera: 0 },
  { id: 3, nombre: 'PQRS',                    codigo: 'GOB', descripcion: 'Peticiones y quejas',                colorPrimario: '#c62828', icono: 'feedback',         activa: true, servicios: [], totalEspera: 0 },
  { id: 4, nombre: 'Secretaría de Gobierno',  codigo: 'GOB', descripcion: 'Licencias y permisos',              colorPrimario: '#1a237e', icono: 'gavel',            activa: true, servicios: [], totalEspera: 0 },
  { id: 5, nombre: 'Secretaría de Hacienda',  codigo: 'HAC', descripcion: 'Trámites tributarios',              colorPrimario: '#1a6b3a', icono: 'account_balance',  activa: true, servicios: [], totalEspera: 0 },
  { id: 6, nombre: 'Secretaría de Salud',     codigo: 'SAL', descripcion: 'Atención en salud',                 colorPrimario: '#0077b6', icono: 'health_and_safety',activa: true, servicios: [], totalEspera: 0 },
];
