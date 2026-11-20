export interface ConsultaQuery {
  pageNumber: number;
  pageSize: number;
  mascotaId?: number;
  veterinarioId?: number;
  fechaDesde?: string;
  fechaHasta?: string;
  motivo?: string;
  diagnostico?: string;
  ordenarPor?: string;
  descendente?: boolean;
}

