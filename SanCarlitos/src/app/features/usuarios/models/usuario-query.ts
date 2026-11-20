
export interface UsuarioQuery {
  pageNumber: number;
  pageSize: number;
  nombreUsuario?: string;
  correo?: string;
  rol?: string;
  activo?: boolean;
  ordenarPor?: string;
  descendente?: boolean;
}

