import { Component, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService, SecretariaReporte } from '../../../../core/services/api.service';
import { SecretariaDTO, ServicioDTO, TurnoResponse } from '../../../../core/models/turno.model';

interface Notificacion {
  id: number;
  numeroTurno: string;
  nombreCiudadano: string;
  servicioNombre: string;
  color: string;
  hora: string;
  leida: boolean;
}

@Component({
  selector: 'app-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-slate-100 flex flex-col">

      <!-- Header operador -->
      <header class="bg-primary-600 text-white px-8 py-5 shadow-lg flex items-center justify-between flex-shrink-0">
        <div class="flex items-center gap-4">
          <div class="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
            <span class="material-icons text-3xl">support_agent</span>
          </div>
          <div>
            <h1 class="text-2xl font-bold">Panel de Operador</h1>
            <p class="text-primary-100 text-sm">Alcaldía de La Virginia — Turnero Municipal</p>
          </div>
        </div>
        <div class="flex items-center gap-6">
          <!-- Estadísticas rápidas -->
          <div class="hidden md:flex gap-8 text-center">
            <div class="bg-white/10 rounded-2xl px-5 py-3">
              <p class="text-3xl font-extrabold">{{ stats()['atendidosHoy'] ?? 0 }}</p>
              <p class="text-primary-100 text-xs mt-0.5">Atendidos hoy</p>
            </div>
            <div class="bg-white/10 rounded-2xl px-5 py-3">
              <p class="text-3xl font-extrabold">{{ stats()['turnosEsperando'] ?? 0 }}</p>
              <p class="text-primary-100 text-xs mt-0.5">En espera</p>
            </div>
          </div>
          <div class="flex gap-3 items-center">
            <!-- Campanita notificaciones -->
            <div class="relative">
              <button
                class="bg-white/10 hover:bg-white/20 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer relative"
                (click)="toggleNotificaciones()"
              >
                <span class="material-icons text-lg">notifications</span>
                @if (notificacionesNoLeidas() > 0) {
                  <span class="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {{ notificacionesNoLeidas() > 9 ? '9+' : notificacionesNoLeidas() }}
                  </span>
                }
              </button>

              @if (mostrarNotificaciones()) {
                <div class="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden">
                  <div class="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <h3 class="font-bold text-slate-800 text-sm">Notificaciones</h3>
                    <button class="text-xs text-primary-600 hover:underline cursor-pointer" (click)="limpiarNotificaciones()">
                      Limpiar
                    </button>
                  </div>
                  @if (notificaciones().length === 0) {
                    <div class="px-4 py-8 text-center text-slate-400 text-sm">Sin notificaciones</div>
                  } @else {
                    <div class="max-h-80 overflow-y-auto divide-y divide-slate-50">
                      @for (n of notificaciones(); track n.id) {
                        <div class="px-4 py-3 flex items-start gap-3" [class.bg-blue-50]="!n.leida">
                          <div class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                               [style.background-color]="n.color">
                            <span class="material-icons text-white text-sm">person</span>
                          </div>
                          <div class="flex-1 min-w-0">
                            <p class="text-sm font-bold text-slate-800">{{ n.numeroTurno }}</p>
                            <p class="text-xs text-slate-500 truncate">{{ n.nombreCiudadano }} · {{ n.servicioNombre }}</p>
                            <p class="text-xs text-slate-400 mt-0.5">{{ n.hora }}</p>
                          </div>
                          @if (!n.leida) {
                            <div class="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-2"></div>
                          }
                        </div>
                      }
                    </div>
                  }
                </div>
              }
            </div>

            <button
              class="bg-white/10 hover:bg-white/20 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer relative"
              (click)="toggleEnCurso()"
            >
              <span class="material-icons text-lg">pending_actions</span>
              En curso
              @if (turnosEnCurso().length > 0) {
                <span class="absolute -top-1 -right-1 bg-green-400 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {{ turnosEnCurso().length }}
                </span>
              }
            </button>

            <button
              class="bg-white/10 hover:bg-white/20 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer"
              (click)="irADisplay()"
            >
              <span class="material-icons text-lg">tv</span>
              Pantalla
            </button>
            <button
              class="bg-white/10 hover:bg-white/20 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer"
              (click)="irAKiosco()"
            >
              <span class="material-icons text-lg">touch_app</span>
              Kiosco
            </button>
          </div>
        </div>
      </header>

      <div class="flex flex-1 overflow-hidden">

        <!-- ─── Panel izquierdo: selección de servicio ─── -->
        <aside [class]="sidebarAbierto() ? 'w-72' : 'w-16'"
               class="bg-white shadow-sm flex flex-col border-r border-slate-200 transition-all duration-200 overflow-hidden flex-shrink-0">

          <!-- Cabecera sidebar con toggle -->
          <div class="px-3 py-4 border-b border-slate-100 flex items-center gap-2 flex-shrink-0">
            <button
              class="w-10 h-10 rounded-xl hover:bg-slate-100 flex items-center justify-center transition-colors flex-shrink-0 cursor-pointer"
              (click)="sidebarAbierto.set(!sidebarAbierto())"
              [title]="sidebarAbierto() ? 'Colapsar menú' : 'Expandir menú'"
            >
              <span class="material-icons text-slate-500 text-xl">{{ sidebarAbierto() ? 'menu_open' : 'menu' }}</span>
            </button>
            @if (sidebarAbierto()) {
              <h2 class="font-bold text-slate-600 text-xs uppercase tracking-wider whitespace-nowrap">Secretarías</h2>
            }
          </div>

          <div class="flex-1 overflow-y-auto">
            @if (cargandoSecretarias()) {
              <div class="flex items-center justify-center py-10">
                <div class="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent"></div>
              </div>
            }

            @for (sec of secretarias(); track sec.id) {
              <div class="border-b border-slate-100">
                <!-- Secretaría header -->
                <button
                  class="w-full px-3 py-3 flex items-center gap-3 hover:bg-slate-50 transition-colors text-left"
                  (click)="sidebarAbierto() ? toggleSecretaria(sec.id) : null"
                >
                  <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm"
                       [style.background-color]="sec.colorPrimario"
                       [title]="sec.nombre">
                    <span class="material-icons text-white text-base">{{ sec.icono }}</span>
                  </div>
                  @if (sidebarAbierto()) {
                    <div class="flex-1 min-w-0">
                      <p class="text-sm font-bold text-slate-800 truncate">{{ sec.nombre }}</p>
                      <p class="text-xs text-slate-400 mt-0.5">
                        @if (sec.totalEspera > 0) {
                          <span class="text-orange-500 font-semibold">{{ sec.totalEspera }} en espera</span>
                        } @else {
                          Sin turnos
                        }
                      </p>
                    </div>
                    <span class="material-icons text-slate-300 text-base flex-shrink-0">
                      {{ expandidas().has(sec.id) ? 'expand_less' : 'expand_more' }}
                    </span>
                  }
                </button>

                <!-- Servicios -->
                @if (sidebarAbierto() && expandidas().has(sec.id)) {
                  <div class="pb-1">
                    @for (svc of sec.servicios; track svc.id) {
                      <button
                        class="w-full pl-12 pr-3 py-2.5 text-left flex items-center justify-between
                               transition-all text-sm cursor-pointer"
                        [class]="servicioSeleccionado()?.id === svc.id
                          ? 'bg-primary-50 text-primary-700 font-bold border-l-2 border-primary-500'
                          : 'hover:bg-slate-50 text-slate-600'"
                        (click)="seleccionarServicio(svc, sec); cambiarVista('atencion')"
                      >
                        <span class="truncate text-xs">{{ svc.nombre }}</span>
                        @if (svc.turnosEspera > 0) {
                          <span class="ml-2 rounded-full w-5 h-5 text-xs font-bold flex-shrink-0 text-white flex items-center justify-center"
                                [style.background-color]="sec.colorPrimario">
                            {{ svc.turnosEspera }}
                          </span>
                        }
                      </button>
                    }
                  </div>
                }
              </div>
            }
          </div>
        </aside>

        <!-- ─── Contenido central ─── -->
        <main class="flex-1 overflow-y-auto flex flex-col">

          <!-- Tabs -->
          <div class="bg-white border-b border-slate-200 px-6 flex gap-1 flex-shrink-0">
            <button
              class="px-5 py-3.5 text-sm font-semibold transition-colors cursor-pointer border-b-2"
              [class]="vistaActual() === 'atencion'
                ? 'border-primary-500 text-primary-700'
                : 'border-transparent text-slate-500 hover:text-slate-700'"
              (click)="cambiarVista('atencion')"
            >
              <span class="flex items-center gap-2">
                <span class="material-icons text-base">support_agent</span>
                Atención
              </span>
            </button>
            <button
              class="px-5 py-3.5 text-sm font-semibold transition-colors cursor-pointer border-b-2"
              [class]="vistaActual() === 'reportes'
                ? 'border-primary-500 text-primary-700'
                : 'border-transparent text-slate-500 hover:text-slate-700'"
              (click)="cambiarVista('reportes')"
            >
              <span class="flex items-center gap-2">
                <span class="material-icons text-base">bar_chart</span>
                Reportes
              </span>
            </button>
          </div>

          <!-- Vista Atención -->
          @if (vistaActual() === 'atencion') {
          <div class="flex-1 overflow-y-auto p-8 space-y-6">

          @if (!servicioSeleccionado()) {
            <!-- Estado vacío -->
            <div class="flex flex-col items-center justify-center h-full text-center py-24">
              <div class="w-24 h-24 bg-slate-200 rounded-3xl flex items-center justify-center mb-6">
                <span class="material-icons text-slate-400 text-5xl">queue</span>
              </div>
              <p class="text-slate-600 text-xl font-bold">Seleccione un servicio</p>
              <p class="text-slate-400 text-sm mt-2">Elija una secretaría y servicio del panel izquierdo</p>
            </div>
          } @else {
            <!-- Turno actual en atención -->
            @if (turnoEnAtencion()) {
              <div class="bg-white rounded-3xl shadow-sm border-2 p-8"
                   [style.border-color]="secretariaActual()?.colorPrimario">
                <div class="flex items-center justify-between mb-6">
                  <div class="flex items-center gap-3">
                    <div class="w-3 h-3 rounded-full bg-green-400 animate-pulse"></div>
                    <h3 class="font-bold text-slate-800 text-lg">Turno en atención</h3>
                  </div>
                  <span class="bg-green-100 text-green-700 text-sm font-bold px-4 py-1.5 rounded-full">
                    EN ATENCIÓN
                  </span>
                </div>

                <div class="flex items-center gap-8">
                  <div class="text-6xl font-black"
                       [style.color]="secretariaActual()?.colorPrimario">
                    {{ turnoEnAtencion()!.numeroTurno }}
                  </div>
                  <div class="flex-1">
                    <p class="font-bold text-slate-800 text-xl">{{ turnoEnAtencion()!.nombreCiudadano }}</p>
                    <p class="text-slate-500 text-sm mt-1">{{ turnoEnAtencion()!.servicioNombre }}</p>
                    <div class="flex gap-2 mt-3">
                      <span class="text-xs bg-slate-100 text-slate-600 rounded-lg px-3 py-1 font-semibold">
                        {{ turnoEnAtencion()!.prioridadDescripcion }}
                      </span>
                      <span class="text-xs bg-blue-50 text-blue-600 rounded-lg px-3 py-1 font-semibold">
                        {{ turnoEnAtencion()!.minutosEspera }} min espera
                      </span>
                    </div>
                  </div>
                  <button
                    class="bg-green-500 hover:bg-green-600 active:scale-95 text-white
                           font-bold rounded-2xl px-8 py-4 transition-all duration-150
                           flex items-center gap-2 shadow-lg text-base cursor-pointer"
                    (click)="finalizar(turnoEnAtencion()!.id)"
                    [disabled]="procesando()"
                  >
                    <span class="material-icons text-xl">task_alt</span>
                    Finalizar atención
                  </button>
                </div>
              </div>
            }

            <!-- Botón llamar siguiente -->
            <div class="bg-white rounded-3xl shadow-sm p-8">
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="font-bold text-slate-800 text-xl">{{ servicioSeleccionado()!.nombre }}</h3>
                  <p class="text-slate-500 text-sm mt-1">
                    <span class="font-semibold text-slate-700">{{ colaEspera().length }}</span> turno(s) en espera
                    @if (turnoEnAtencion()) {
                      · <span class="text-green-600 font-semibold">1 en atención</span>
                    }
                  </p>
                </div>
                <button
                  class="text-white font-bold rounded-2xl px-10 py-5 text-lg
                         transition-all duration-150 shadow-lg flex items-center gap-3
                         disabled:opacity-40 disabled:cursor-not-allowed
                         active:scale-95 cursor-pointer"
                  [style.background-color]="colaEspera().length > 0 && !turnoEnAtencion() ? secretariaActual()?.colorPrimario : '#94a3b8'"
                  [disabled]="colaEspera().length === 0 || procesando() || !!turnoEnAtencion()"
                  (click)="llamarSiguiente()"
                >
                  @if (procesando()) {
                    <div class="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent"></div>
                  } @else {
                    <span class="material-icons text-2xl">campaign</span>
                  }
                  Llamar Siguiente
                </button>
              </div>

              @if (turnoEnAtencion() && colaEspera().length > 0) {
                <div class="mt-4 flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                  <span class="material-icons text-amber-500 text-base">warning_amber</span>
                  <p class="text-amber-700 text-sm font-medium">Finalice el turno actual antes de llamar al siguiente.</p>
                </div>
              }
            </div>

            <!-- Cola de espera -->
            <div class="bg-white rounded-3xl shadow-sm overflow-hidden">
              <div class="px-8 py-5 border-b border-slate-100 flex items-center justify-between">
                <h3 class="font-bold text-slate-800 text-base flex items-center gap-2">
                  <span class="material-icons text-slate-400 text-base">list</span>
                  Cola de espera
                </h3>
                <button
                  class="text-slate-400 hover:text-primary-600 transition-colors cursor-pointer p-2 rounded-xl hover:bg-slate-50"
                  (click)="cargarCola()"
                  title="Actualizar"
                >
                  <span class="material-icons text-xl">refresh</span>
                </button>
              </div>

              @if (cargandoCola()) {
                <div class="flex items-center justify-center py-16">
                  <div class="animate-spin rounded-full h-10 w-10 border-4 border-primary-500 border-t-transparent"></div>
                </div>
              } @else if (colaEspera().length === 0) {
                <div class="flex flex-col items-center py-16 text-center">
                  <span class="material-icons text-slate-300 text-6xl">done_all</span>
                  <p class="mt-3 font-semibold text-slate-400">Sin turnos en espera</p>
                </div>
              } @else {
                <div class="divide-y divide-slate-50">
                  @for (t of colaEspera(); track t.id; let i = $index) {
                    <div class="px-8 py-5 flex items-center gap-5 hover:bg-slate-50 transition-colors">
                      <!-- Posición -->
                      <div class="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
                        <span class="text-sm font-extrabold text-slate-500">{{ i + 1 }}</span>
                      </div>
                      <!-- Número turno -->
                      <div class="w-24 font-black text-xl flex-shrink-0"
                           [style.color]="secretariaActual()?.colorPrimario">
                        {{ t.numeroTurno }}
                      </div>
                      <!-- Info -->
                      <div class="flex-1 min-w-0">
                        <p class="font-semibold text-slate-800 truncate">{{ t.nombreCiudadano }}</p>
                        <div class="flex gap-2 mt-1.5">
                          <span
                            class="text-xs rounded-lg px-2.5 py-0.5 font-semibold text-white"
                            [style.background-color]="getPrioridadColor(t.prioridad)"
                          >
                            {{ t.prioridadDescripcion }}
                          </span>
                          @if (t.agingAplicado) {
                            <span class="text-xs bg-amber-100 text-amber-700 rounded-lg px-2.5 py-0.5 font-semibold">
                              ↑ Aging PQRS
                            </span>
                          }
                        </div>
                      </div>
                      <!-- Tiempo espera -->
                      <div class="text-right flex-shrink-0">
                        <p class="text-slate-800 font-bold">{{ t.minutosEspera }} min</p>
                        <p class="text-slate-400 text-xs">en espera</p>
                      </div>
                      <!-- Cancelar -->
                      <button
                        class="text-red-300 hover:text-red-500 transition-colors cursor-pointer p-2 rounded-xl hover:bg-red-50"
                        (click)="cancelar(t.id)"
                        title="Cancelar turno"
                      >
                        <span class="material-icons">cancel</span>
                      </button>
                    </div>
                  }
                </div>
              }
            </div>
          }
          </div>
          } <!-- fin vista atencion -->

          <!-- Vista Reportes -->
          @if (vistaActual() === 'reportes') {
          <div class="flex-1 overflow-y-auto p-8">
            <div class="flex items-center justify-between mb-6">
              <div>
                <h2 class="text-xl font-bold text-slate-800">Consultas más frecuentes</h2>
                <p class="text-slate-500 text-sm mt-0.5">Basado en turnos finalizados · todas las fechas</p>
              </div>
              <button
                class="flex items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-700 bg-primary-50 hover:bg-primary-100 px-4 py-2 rounded-xl transition-colors cursor-pointer"
                (click)="cargarReporte()"
              >
                <span class="material-icons text-base">refresh</span>
                Actualizar
              </button>
            </div>

            @if (cargandoReporte()) {
              <div class="flex items-center justify-center py-24">
                <div class="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
              </div>
            } @else if (reporte().length === 0) {
              <div class="flex flex-col items-center py-24 text-center">
                <span class="material-icons text-slate-300 text-6xl">bar_chart</span>
                <p class="mt-3 font-semibold text-slate-400">Sin datos de turnos finalizados</p>
                <p class="text-slate-400 text-sm mt-1">Los reportes se generan a partir de turnos atendidos</p>
              </div>
            } @else {
              <div class="grid gap-6 grid-cols-1 xl:grid-cols-2">
                @for (sec of reporte(); track sec.secretariaId) {
                  <div class="bg-white rounded-2xl shadow-sm overflow-hidden border border-slate-100">
                    <!-- Cabecera secretaría -->
                    <div class="px-6 py-4 flex items-center justify-between"
                         [style.background-color]="sec.colorPrimario + '18'">
                      <div class="flex items-center gap-3">
                        <div class="w-3 h-8 rounded-full flex-shrink-0" [style.background-color]="sec.colorPrimario"></div>
                        <div>
                          <h3 class="font-bold text-slate-800 text-sm">{{ sec.secretariaNombre }}</h3>
                          <p class="text-slate-500 text-xs">{{ sec.totalAtendidos }} turnos atendidos</p>
                        </div>
                      </div>
                    </div>

                    <!-- Barras de servicios -->
                    <div class="px-6 py-4 space-y-4">
                      @for (svc of sec.servicios; track svc.nombre; let i = $index) {
                        <div>
                          <div class="flex items-center justify-between mb-1">
                            <div class="flex items-center gap-2">
                              @if (i === 0) {
                                <span class="material-icons text-amber-400 text-base">star</span>
                              }
                              <span class="text-sm font-medium text-slate-700">{{ svc.nombre }}</span>
                            </div>
                            <div class="flex items-center gap-3">
                              <span class="text-xs text-slate-400">{{ svc.total }} turnos</span>
                              <span class="text-xs font-bold w-10 text-right" [style.color]="sec.colorPrimario">
                                {{ svc.porcentaje }}%
                              </span>
                            </div>
                          </div>
                          <div class="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div class="h-full rounded-full transition-all duration-500"
                                 [style.width]="svc.porcentaje + '%'"
                                 [style.background-color]="sec.colorPrimario">
                            </div>
                          </div>
                        </div>
                      }
                    </div>
                  </div>
                }
              </div>
            }
          </div>
          } <!-- fin vista reportes -->

        </main>
      </div>
    </div>

    <!-- Modal turnos en curso -->
    @if (mostrarEnCurso()) {
      <div class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-6"
           (click)="mostrarEnCurso.set(false)">
        <div class="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
             (click)="$event.stopPropagation()">
          <div class="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <h2 class="font-bold text-slate-800 text-lg flex items-center gap-2">
              <span class="material-icons text-green-500">pending_actions</span>
              Turnos en atención ahora
            </h2>
            <button class="text-slate-400 hover:text-slate-600 cursor-pointer" (click)="mostrarEnCurso.set(false)">
              <span class="material-icons">close</span>
            </button>
          </div>
          @if (turnosEnCurso().length === 0) {
            <div class="px-6 py-12 text-center text-slate-400">
              <span class="material-icons text-5xl">done_all</span>
              <p class="mt-2 font-medium">Ningún turno en atención</p>
            </div>
          } @else {
            <div class="divide-y divide-slate-50 max-h-96 overflow-y-auto">
              @for (t of turnosEnCurso(); track t.id) {
                <div class="px-6 py-4 flex items-center gap-4">
                  <div class="w-3 h-3 rounded-full bg-green-400 animate-pulse flex-shrink-0"></div>
                  <div class="font-black text-xl w-28 flex-shrink-0"
                       [style.color]="t.secretariaColor">
                    {{ t.numeroTurno }}
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="font-semibold text-slate-800 truncate">{{ t.nombreCiudadano }}</p>
                    <p class="text-slate-500 text-xs truncate">{{ t.secretariaNombre }} · {{ t.servicioNombre }}</p>
                  </div>
                  <div class="text-right flex-shrink-0">
                    <p class="text-slate-700 font-semibold text-sm">{{ t.minutosEspera }} min</p>
                    <p class="text-slate-400 text-xs">esperó</p>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class PanelComponent implements OnInit, OnDestroy {
  secretarias        = signal<SecretariaDTO[]>([]);
  cargandoSecretarias = signal(true);
  expandidas         = signal<Set<number>>(new Set());
  sidebarAbierto     = signal(true);

  vistaActual = signal<'atencion' | 'reportes'>('atencion');

  servicioSeleccionado = signal<ServicioDTO | null>(null);
  secretariaActual     = signal<SecretariaDTO | null>(null);

  colaEspera        = signal<TurnoResponse[]>([]);
  turnoEnAtencion   = signal<TurnoResponse | null>(null);
  cargandoCola      = signal(false);
  procesando        = signal(false);
  stats             = signal<Record<string, unknown>>({});

  notificaciones          = signal<Notificacion[]>([]);
  mostrarNotificaciones   = signal(false);
  notificacionesNoLeidas  = signal(0);
  turnosEnCurso           = signal<TurnoResponse[]>([]);
  mostrarEnCurso          = signal(false);

  reporte            = signal<SecretariaReporte[]>([]);
  cargandoReporte    = signal(false);

  private turnosConocidos = new Set<number>();
  private refreshInterval?: ReturnType<typeof setInterval>;

  constructor(
    private api: ApiService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.cargarSecretarias(true);
    this.cargarEstadisticas();
    this.pollTurnosNuevos();
    this.api.getTurnosEnAtencion().subscribe({ next: t => this.turnosEnCurso.set(t), error: () => {} });
    this.refreshInterval = setInterval(() => {
      this.cargarEstadisticas();
      this.cargarSecretarias();
      if (this.servicioSeleccionado()) this.cargarCola();
      this.pollTurnosNuevos();
      this.api.getTurnosEnAtencion().subscribe({ next: t => this.turnosEnCurso.set(t), error: () => {} });
    }, 5000);
  }

  ngOnDestroy(): void {
    if (this.refreshInterval) clearInterval(this.refreshInterval);
  }

  private pollTurnosNuevos(): void {
    this.api.getTurnosEsperando().subscribe({
      next: turnos => {
        const nuevos = turnos.filter(t => !this.turnosConocidos.has(t.id));
        for (const t of turnos) this.turnosConocidos.add(t.id);
        if (nuevos.length === 0) return;

        const hora = new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
        const notis: Notificacion[] = nuevos.map(t => ({
          id: t.id,
          numeroTurno: t.numeroTurno,
          nombreCiudadano: t.nombreCiudadano,
          servicioNombre: t.servicioNombre,
          color: t.secretariaColor,
          hora,
          leida: false,
        }));

        this.notificaciones.update(prev => [...notis, ...prev].slice(0, 30));
        this.notificacionesNoLeidas.update(n => n + nuevos.length);
      },
      error: () => {},
    });
  }

  toggleNotificaciones(): void {
    const abriendo = !this.mostrarNotificaciones();
    this.mostrarNotificaciones.set(abriendo);
    if (abriendo) {
      this.notificacionesNoLeidas.set(0);
      this.notificaciones.update(ns => ns.map(n => ({ ...n, leida: true })));
    }
  }

  toggleEnCurso(): void {
    this.mostrarEnCurso.update(v => !v);
    if (this.mostrarEnCurso()) {
      this.api.getTurnosEnAtencion().subscribe({ next: t => this.turnosEnCurso.set(t), error: () => {} });
    }
  }

  limpiarNotificaciones(): void {
    this.notificaciones.set([]);
    this.notificacionesNoLeidas.set(0);
    this.mostrarNotificaciones.set(false);
  }

  cargarSecretarias(inicializar = false): void {
    this.api.getSecretarias().subscribe({
      next: data => {
        this.secretarias.set(data);
        this.cargandoSecretarias.set(false);
        if (inicializar) this.expandidas.set(new Set()); // todas colapsadas al inicio
      },
      error: () => this.cargandoSecretarias.set(false),
    });
  }

  cargarEstadisticas(): void {
    this.api.getEstadisticas().subscribe({
      next: data => this.stats.set(data),
      error: () => {},
    });
  }

  toggleSecretaria(id: number): void {
    this.expandidas.update(set => {
      const next = new Set(set);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  seleccionarServicio(svc: ServicioDTO, sec: SecretariaDTO): void {
    this.servicioSeleccionado.set(svc);
    this.secretariaActual.set(sec);
    this.cargarCola();
  }

  cargarCola(): void {
    const svc = this.servicioSeleccionado();
    if (!svc) return;
    this.cargandoCola.set(true);

    forkJoin({
      cola:       this.api.getTurnosEsperandoPorServicio(svc.id),
      enAtencion: this.api.getTurnosEnAtencion(),
    }).subscribe({
      next: ({ cola, enAtencion }) => {
        this.colaEspera.set(cola);
        // Restaurar turno EN_ATENCION si existe para este servicio (fix: signal se pierde al recargar)
        const turnoActivo = enAtencion.find(t => t.servicioId === svc.id) ?? null;
        this.turnoEnAtencion.set(turnoActivo);
        this.cargandoCola.set(false);
      },
      error: () => this.cargandoCola.set(false),
    });
  }

  llamarSiguiente(): void {
    const svc = this.servicioSeleccionado();
    if (!svc) return;
    this.procesando.set(true);

    this.api.llamarSiguiente(svc.id).subscribe({
      next: turno => {
        this.turnoEnAtencion.set(turno);
        this.procesando.set(false);
        this.cargarCola();
        this.cargarEstadisticas();
      },
      error: (err) => {
        this.procesando.set(false);
        const msg = err?.error?.mensaje ?? 'Error al llamar el siguiente turno';
        alert(msg);
      },
    });
  }

  finalizar(turnoId: number): void {
    this.procesando.set(true);
    this.api.finalizarTurno(turnoId).subscribe({
      next: () => {
        this.turnoEnAtencion.set(null);
        this.procesando.set(false);
        this.cargarCola();
        this.cargarEstadisticas();
      },
      error: () => this.procesando.set(false),
    });
  }

  cancelar(turnoId: number): void {
    if (!confirm('¿Cancelar este turno?')) return;
    this.api.cancelarTurno(turnoId).subscribe({
      next: () => this.cargarCola(),
      error: () => alert('No se pudo cancelar el turno'),
    });
  }

  irAKiosco(): void {
    this.router.navigate(['/kiosco/identificacion']);
  }

  irADisplay(): void {
    this.router.navigate(['/display']);
  }

  cambiarVista(vista: 'atencion' | 'reportes'): void {
    this.vistaActual.set(vista);
    if (vista === 'reportes') this.cargarReporte();
  }

  cargarReporte(): void {
    this.cargandoReporte.set(true);
    this.api.getReporteServiciosFrecuentes().subscribe({
      next: data => { this.reporte.set(data); this.cargandoReporte.set(false); },
      error: () => this.cargandoReporte.set(false),
    });
  }

  getPrioridadColor(prioridad: string): string {
    const colores: Record<string, string> = {
      DISCAPACIDAD: '#7b1fa2',
      EMBARAZADA:   '#e91e63',
      ADULTO_MAYOR: '#1565c0',
      REGULAR:      '#6b7280',
    };
    return colores[prioridad] ?? '#6b7280';
  }
}
