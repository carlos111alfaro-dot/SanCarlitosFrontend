import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Tratamiento } from '../models/tratamiento';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TratamientoService {

  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/tratamientos`;

  obtenerPorConsulta(consultaId: number): Observable<Tratamiento[]> {
    return this.http.get<Tratamiento[]>(
      `${this.apiUrl}/consulta/${consultaId}`
    );
  }
}
