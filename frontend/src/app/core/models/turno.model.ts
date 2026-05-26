export type EstadoTurno = 'ESPERANDO' | 'EN_ATENCION' | 'FINALIZADO' | 'CANCELADO';
export type Prioridad = 'DISCAPACIDAD' | 'EMBARAZADA' | 'ADULTO_MAYOR' | 'REGULAR';

export interface TurnoRequest {
  nombreCiudadano: string;
  correo: string;
  servicioId: number;
  prioridad: Prioridad;
}

export interface TurnoResponse {
  id: number;
  numeroTurno: string;
  numero: number;
  prioridad: Prioridad;
  prioridadDescripcion: string;
  estado: EstadoTurno;
  estadoDescripcion: string;
  nombreCiudadano: string;
  correoMascarado: string;
  servicioId: number;
  servicioNombre: string;
  servicioCodigo: string;
  secretariaNombre: string;
  secretariaColor: string;
  fechaCreacion: string;
  fechaLlamado?: string;
  fechaFinalizacion?: string;
  minutosEspera: number;
  posicionCola: number;
  agingAplicado: boolean;
}

export interface ServicioDTO {
  id: number;
  nombre: string;
  codigo: string;
  descripcion: string;
  secretariaId: number;
  secretariaNombre: string;
  turnosEspera: number;
  activo: boolean;
}

export interface SecretariaDTO {
  id: number;
  nombre: string;
  codigo: string;
  descripcion: string;
  colorPrimario: string;
  icono: string;
  activa: boolean;
  servicios: ServicioDTO[];
  totalEspera: number;
}

/** Estado del kiosco compartido entre pantallas */
export interface KioscoState {
  documento?: string;
  nombreCiudadano?: string;
  correo?: string;
  prioridad?: Prioridad;
  secretariaSeleccionada?: SecretariaDTO;
  servicioSeleccionado?: ServicioDTO;
  turnoEmitido?: TurnoResponse;
}
