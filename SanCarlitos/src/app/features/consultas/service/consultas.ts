
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Consulta } from '../models/consulta';
import { ConsultaCreate } from '../models/consulta-create';

@Injectable({
  providedIn: 'root'
})
export class ConsultasService {

  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/consultas`;

  // LISTAR CONSULTAS
  listar(): Observable<Consulta[]> {
    return this.http.get<Consulta[]>(this.apiUrl);
  }

  // OBTENER CONSULTA POR ID
  obtenerPorId(id: number): Observable<Consulta> {
    return this.http.get<Consulta>(`${this.apiUrl}/${id}`);
  }

  // REGISTRAR CONSULTA
  registrar(consulta: ConsultaCreate): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(
      this.apiUrl,
      consulta
    );
  }

  // ACTUALIZAR CONSULTA
  actualizar(
    id: number,
    consulta: ConsultaCreate
  ): Observable<{ mensaje: string }> {
    return this.http.put<{ mensaje: string }>(
      `${this.apiUrl}/${id}`,
      consulta
    );
  }

  // ELIMINAR CONSULTA
  eliminar(id: number): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(
      `${this.apiUrl}/${id}`
    );
  }

  // LISTAR CONSULTAS POR MASCOTA
  listarPorMascota(mascotaId: number): Observable<Consulta[]> {
    return this.http.get<Consulta[]>(
      `${this.apiUrl}/mascota/${mascotaId}`
    );
  }

  // LISTAR CONSULTAS POR VETERINARIO
  listarPorVeterinario(veterinarioId: number): Observable<Consulta[]> {
    return this.http.get<Consulta[]>(
      `${this.apiUrl}/veterinario/${veterinarioId}`
    );
  }
}
