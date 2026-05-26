import { Injectable, signal } from '@angular/core';
import { KioscoState, Prioridad, SecretariaDTO, ServicioDTO, TurnoResponse } from '../models/turno.model';

/**
 * Servicio de estado del kiosco.
 * Mantiene los datos del ciudadano y la selección a través de las pantallas.
 */
@Injectable({ providedIn: 'root' })
export class KioscoStateService {
  private readonly _state = signal<KioscoState>({});

  readonly state = this._state.asReadonly();

  setIdentificacion(documento: string, nombre: string, correo: string, prioridad: Prioridad): void {
    this._state.update(s => ({ ...s, documento, nombreCiudadano: nombre, correo, prioridad }));
  }

  setSecretaria(secretaria: SecretariaDTO): void {
    this._state.update(s => ({ ...s, secretariaSeleccionada: secretaria }));
  }

  setServicio(servicio: ServicioDTO): void {
    this._state.update(s => ({ ...s, servicioSeleccionado: servicio }));
  }

  setTurnoEmitido(turno: TurnoResponse): void {
    this._state.update(s => ({ ...s, turnoEmitido: turno }));
  }

  reset(): void {
    this._state.set({});
  }
}
