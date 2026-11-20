export interface ConsultaCreate {
  mascotaId: number;
  veterinarioId: number;
  fechaConsulta: string;
  motivo: string;
  diagnostico?: string | null;
  costo: number;
}
