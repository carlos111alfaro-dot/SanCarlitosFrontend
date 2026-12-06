
export interface ReporteIngresosVeterinarios {
  inicio: string;
  fin: string;
  veterinarios: IngresoVeterinario[];
  resumenGeneral: IngresoVeterinario;
}

export interface IngresoVeterinario {
  veterinarioId: number;
  veterinarioNombre: string;
  cantidadConsultas: number;
  ingresosConsultas: number;
  ingresosTratamientos: number;
  ingresoTotal: number;
  promedioPorConsulta: number;
}
