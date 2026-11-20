export interface VeterinariosQuery {
  pageNumber: number;
  pageSize: number;
  nombre?: string;
  apellido?: string;
  especialidad?: string;
  matriculaProfesional?: string;
  ordenarPor?: string;
  descendente?: boolean;
}
