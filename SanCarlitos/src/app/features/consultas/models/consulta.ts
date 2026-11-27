export interface Consulta {
  id: number;
  mascotaId: number;
  mascotaNombre: string;
  veterinarioId: number;
  veterinarioNombre: string;
  fechaConsulta: string;
  motivo: string;
  diagnostico?: string | null;
  costo: number;
}

export interface CrearConsulta {
  mascotaId: number;
  veterinarioId: number;
  fechaConsulta: string;
  motivo: string;
  diagnostico?: string | null;
  costo: number;
  tratamientos: CrearTratamiento[];
}

export interface CrearTratamiento {
  descripcion: string;
  medicamento: string;
  dosis: string;
  duracionDias: number;
  costo: number;
}
