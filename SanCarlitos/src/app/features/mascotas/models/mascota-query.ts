export interface MascotaQuery {
  pageNumber: number;
  pageSize: number;
  nombre?: string;
  especie?: string;
  propietarioId?: number;
  ordenarPor?: string;
  descendente?: boolean;

}
