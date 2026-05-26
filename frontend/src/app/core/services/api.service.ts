import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SecretariaDTO, ServicioDTO, TurnoRequest, TurnoResponse } from '../models/turno.model';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly base = '/api';

  constructor(private http: HttpClient) {}

  // ─── Secretarías ──────────────────────────────────────────────────────────
  getSecretarias(): Observable<SecretariaDTO[]> {
    return this.http.get<SecretariaDTO[]>(`${this.base}/secretarias`);
  }

  getSecretaria(id: number): Observable<SecretariaDTO> {
    return this.http.get<SecretariaDTO>(`${this.base}/secretarias/${id}`);
  }

  getServiciosPorSecretaria(id: number): Observable<ServicioDTO[]> {
    return this.http.get<ServicioDTO[]>(`${this.base}/secretarias/${id}/servicios`);
  }

  // ─── Turnos ───────────────────────────────────────────────────────────────
  registrarTurno(request: TurnoRequest): Observable<TurnoResponse> {
    return this.http.post<TurnoResponse>(`${this.base}/turnos`, request);
  }

  llamarSiguiente(servicioId: number): Observable<TurnoResponse> {
    return this.http.post<TurnoResponse>(`${this.base}/turnos/llamar/${servicioId}`, {});
  }

  finalizarTurno(id: number): Observable<TurnoResponse> {
    return this.http.put<TurnoResponse>(`${this.base}/turnos/${id}/finalizar`, {});
  }

  cancelarTurno(id: number): Observable<TurnoResponse> {
    return this.http.put<TurnoResponse>(`${this.base}/turnos/${id}/cancelar`, {});
  }

  getTurnosEsperandoPorServicio(servicioId: number): Observable<TurnoResponse[]> {
    return this.http.get<TurnoResponse[]>(`${this.base}/turnos/esperando/servicio/${servicioId}`);
  }

  getTurnosEsperandoPorSecretaria(secretariaId: number): Observable<TurnoResponse[]> {
    return this.http.get<TurnoResponse[]>(`${this.base}/turnos/esperando/secretaria/${secretariaId}`);
  }

  getEstadisticas(): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(`${this.base}/turnos/estadisticas`);
  }

  getTurnosEnAtencion(): Observable<TurnoResponse[]> {
    return this.http.get<TurnoResponse[]>(`${this.base}/turnos?estado=EN_ATENCION`);
  }

  getTurnosEsperando(): Observable<TurnoResponse[]> {
    return this.http.get<TurnoResponse[]>(`${this.base}/turnos?estado=ESPERANDO`);
  }

  getReporteServiciosFrecuentes(): Observable<SecretariaReporte[]> {
    return this.http.get<SecretariaReporte[]>(`${this.base}/turnos/reportes/servicios-frecuentes`);
  }
}

export interface ServicioReporte {
  nombre: string;
  total: number;
  porcentaje: number;
}

export interface SecretariaReporte {
  secretariaId: number;
  secretariaNombre: string;
  colorPrimario: string;
  totalAtendidos: number;
  servicios: ServicioReporte[];
}
