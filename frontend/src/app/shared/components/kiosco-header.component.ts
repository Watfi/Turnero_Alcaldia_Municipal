import { Component, Input } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

@Component({
  selector: 'app-kiosco-header',
  standalone: true,
  imports: [CommonModule, DatePipe],
  template: `
    <header class="bg-primary-600 text-white px-6 py-4 flex items-center justify-between shadow-lg">
      <!-- Logo e identificación -->
      <div class="flex items-center gap-4">
        <div class="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-md flex-shrink-0">
          <span class="material-icons text-primary-600 text-3xl">account_balance</span>
        </div>
        <div>
          <p class="text-xs font-medium text-primary-100 uppercase tracking-wider">
            Alcaldía de La Virginia
          </p>
          <h1 class="text-lg font-bold leading-tight">
            Risaralda, Colombia
          </h1>
        </div>
      </div>

      <!-- Título de pantalla -->
      @if (titulo) {
        <div class="text-center flex-1 px-4">
          <p class="text-primary-100 text-sm">{{ subtitulo }}</p>
          <h2 class="text-xl font-bold">{{ titulo }}</h2>
        </div>
      }

      <!-- Reloj -->
      <div class="text-right flex-shrink-0">
        <p class="text-2xl font-bold font-mono tabular-nums">{{ now | date:'HH:mm' }}</p>
        <p class="text-xs text-primary-100">{{ now | date:'EEEE, d MMM':'':'es-CO' }}</p>
      </div>
    </header>
  `,
})
export class KioscoHeaderComponent {
  @Input() titulo = '';
  @Input() subtitulo = 'Sistema de Turnos';
  now = new Date();

  constructor() {
    setInterval(() => this.now = new Date(), 30000);
  }
}
