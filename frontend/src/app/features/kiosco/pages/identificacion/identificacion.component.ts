import { Component, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { KioscoHeaderComponent } from '../../../../shared/components/kiosco-header.component';
import { KioscoFooterComponent } from '../../../../shared/components/kiosco-footer.component';
import { KioscoStateService } from '../../../../core/services/kiosco-state.service';
import { Prioridad } from '../../../../core/models/turno.model';

@Component({
  selector: 'app-identificacion',
  standalone: true,
  imports: [CommonModule, FormsModule, KioscoHeaderComponent, KioscoFooterComponent],
  template: `
    <div class="kiosco-screen">
      <app-kiosco-header titulo="Sistema de Turnos" subtitulo="Bienvenido al" />

      <div class="kiosco-content py-8">
        <div class="kiosco-card-main">

          <!-- Ícono de bienvenida -->
          <div class="bg-primary-500 py-8 flex flex-col items-center gap-2">
            <div class="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
              <span class="material-icons text-white text-5xl">person</span>
            </div>
            <h2 class="text-white text-2xl font-bold">Identificación del Ciudadano</h2>
            <p class="text-primary-100 text-sm">Ingrese sus datos para continuar</p>
          </div>

          <div class="p-8 space-y-5">

            <!-- Documento de identidad -->
            <div>
              <label class="block text-sm font-semibold text-gray-500 mb-2 uppercase tracking-wider">
                Documento de identidad
              </label>
              <div class="flex gap-2">
                <!-- Tipo -->
                <div class="flex gap-1 flex-shrink-0">
                  @for (td of tiposDoc; track td.valor) {
                    <button
                      class="px-3 py-3.5 rounded-xl border-2 font-bold text-sm transition-all cursor-pointer"
                      [class]="tipoDocSeleccionado() === td.valor
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 text-gray-500 hover:border-primary-300'"
                      (click)="tipoDocSeleccionado.set(td.valor)"
                    >{{ td.label }}</button>
                  }
                </div>
                <!-- Número -->
                <input
                  type="text"
                  class="kiosco-input flex-1"
                  placeholder="Número de documento"
                  [(ngModel)]="documentoValue"
                  (ngModelChange)="documento.set($event)"
                  inputmode="numeric"
                  maxlength="15"
                />
              </div>
            </div>

            <!-- Nombre -->
            <div>
              <label class="block text-sm font-semibold text-gray-500 mb-2 uppercase tracking-wider">
                Nombre completo
              </label>
              <input
                type="text"
                class="kiosco-input"
                placeholder="Ej: María López García"
                [(ngModel)]="nombreValue"
                (ngModelChange)="nombre.set($event)"
                autocomplete="name"
              />
            </div>

            <!-- Correo electrónico -->
            <div>
              <label class="block text-sm font-semibold text-gray-500 mb-2 uppercase tracking-wider">
                Correo electrónico
              </label>
              <div class="relative">
                <span class="material-icons absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl pointer-events-none">
                  email
                </span>
                <input
                  type="email"
                  class="kiosco-input pl-12"
                  placeholder="Ej: ciudadano@gmail.com"
                  [(ngModel)]="correoValue"
                  (ngModelChange)="correo.set($event)"
                  autocomplete="email"
                  inputmode="email"
                />
              </div>
              <p class="text-xs mt-1" [class]="correoInvalido() ? 'text-red-400' : 'text-gray-400'">
                @if (correoInvalido()) {
                  <span class="material-icons text-xs align-middle mr-0.5">warning</span>
                  Ingrese un correo electrónico válido
                } @else {
                  Recibirá una notificación por correo cuando su turno sea llamado
                }
              </p>
            </div>

            <!-- Prioridad -->
            <div>
              <label class="block text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wider">
                Categoría de atención
              </label>
              <div class="grid grid-cols-2 gap-3">
                @for (op of prioridades; track op.valor) {
                  <button
                    class="py-3 px-4 rounded-xl border-2 font-semibold text-sm transition-all duration-150 cursor-pointer flex items-center gap-2"
                    [class]="prioridadSeleccionada() === op.valor
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 text-gray-600 hover:border-primary-300'"
                    (click)="prioridadSeleccionada.set(op.valor)"
                  >
                    <span class="material-icons text-lg">{{ op.icono }}</span>
                    {{ op.label }}
                  </button>
                }
              </div>
            </div>

          </div>

          <!-- Botón Siguiente -->
          <div class="px-8 pb-8 pt-2">
            <button
              class="btn-primary"
              [disabled]="!puedeAvanzar()"
              [class.opacity-40]="!puedeAvanzar()"
              (click)="siguiente()"
            >
              Siguiente
              <span class="material-icons">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>

      <app-kiosco-footer />
    </div>
  `,
})
export class IdentificacionComponent {
  nombre    = signal('');
  correo    = signal('');
  documento = signal('');
  tipoDocSeleccionado = signal<string>('CC');
  prioridadSeleccionada = signal<Prioridad>('REGULAR');

  // Two-way binding helpers (ngModel requires a plain property)
  nombreValue    = '';
  correoValue    = '';
  documentoValue = '';

  tiposDoc = [
    { valor: 'CC',  label: 'CC' },
    { valor: 'TI',  label: 'TI' },
    { valor: 'CE',  label: 'C.E.' },
  ];

  private readonly EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  prioridades: { valor: Prioridad; label: string; icono: string }[] = [
    { valor: 'REGULAR',      label: 'Regular',      icono: 'person' },
    { valor: 'ADULTO_MAYOR', label: 'Adulto Mayor',  icono: 'elderly' },
    { valor: 'EMBARAZADA',   label: 'Embarazada',    icono: 'pregnant_woman' },
    { valor: 'DISCAPACIDAD', label: 'Discapacidad',  icono: 'accessible' },
  ];

  correoInvalido = computed(() =>
    this.correo().length > 3 && !this.EMAIL_REGEX.test(this.correo())
  );

  puedeAvanzar = computed(() =>
    this.documento().trim().length >= 4 &&
    this.nombre().trim().length >= 3 &&
    this.EMAIL_REGEX.test(this.correo())
  );

  constructor(
    private router: Router,
    private state: KioscoStateService,
  ) {}

  siguiente(): void {
    if (!this.puedeAvanzar()) return;
    this.state.setIdentificacion(
      `${this.tipoDocSeleccionado()} ${this.documento().trim()}`,
      this.nombre().trim(),
      this.correo().trim().toLowerCase(),
      this.prioridadSeleccionada(),
    );
    this.router.navigate(['/kiosco/secretaria']);
  }
}
