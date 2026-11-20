
export interface PropietarioQuery {
  pageNumber: number;
  pageSize: number;
  nombre?: string;
  apellido?: string;
  celular?: string;
  ordenarPor?: string;
  descendente?: boolean;
}

