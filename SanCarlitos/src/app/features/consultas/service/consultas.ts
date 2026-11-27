
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Consulta, CrearConsulta } from '../models/consulta';

@Injectable({
  providedIn: 'root'
})
export class ConsultasService {

  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/consultas`;

  obtenerTodas(): Observable<Consulta[]> {
    return this.http.get<Consulta[]>(this.apiUrl).pipe(
      tap(respuesta => {
        console.log('Respuesta de GET /api/consultas:', respuesta);
        console.log('¿Es una lista?', Array.isArray(respuesta));
      })
    );
  }

  obtenerPorId(id: number): Observable<Consulta> {
    return this.http.get<Consulta>(`${this.apiUrl}/${id}`);
  }

  crearCompleta(dto: CrearConsulta): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/completa`,
      dto
    );
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
