
export interface UsuarioQuery {
  pageNumber: number;
  pageSize: number;
  busqueda?: string;
  nombreUsuario?: string;
  correo?: string;
  rol?: string;
  activo?: boolean;
  ordenarPor?: string;
  descendente?: boolean;
}
