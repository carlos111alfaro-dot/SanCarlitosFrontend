
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { Propietario } from '../models/propietario';
import { Observable } from 'rxjs';
import { PropietarioCreate } from '../models/propietario-create';
import { PropietarioQuery } from '../models/propietario-query';
import { Paginacion } from '../../../core/models/paginacion';


@Injectable({
  providedIn: 'root'
})
export class PropietariosService {

  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/propietarios`;

  // LISTAR PROPIETARIOS
  listar(): Observable<Propietario[]> {
    return this.http.get<Propietario[]>(this.apiUrl);
  }

  // LISTAR PROPIETARIOS PAGINADOS
  listarPaginado(
    consulta: PropietarioQuery
  ): Observable<Paginacion<Propietario>> {

    let params = new HttpParams()
      .set('pageNumber', consulta.pageNumber)
      .set('pageSize', consulta.pageSize);

    if (consulta.nombre) {
      params = params.set('nombre', consulta.nombre);
    }

    if (consulta.apellido) {
      params = params.set('apellido', consulta.apellido);
    }

    if (consulta.celular) {
      params = params.set('celular', consulta.celular);
    }

    if (consulta.ordenarPor) {
      params = params.set('ordenarPor', consulta.ordenarPor);
    }

    if (consulta.descendente !== undefined) {
      params = params.set('descendente', consulta.descendente);
    }

    return this.http.get<Paginacion<Propietario>>(
      `${this.apiUrl}/paginado`,
      { params }
    );
  }

  // OBTENER PROPIETARIO POR ID
  obtenerPorId(id: number): Observable<Propietario> {
    return this.http.get<Propietario>(`${this.apiUrl}/${id}`);
  }

  // REGISTRAR PROPIETARIO
  registrar(propietario: PropietarioCreate): Observable<Propietario> {
    return this.http.post<Propietario>(this.apiUrl, propietario);
  }

  // ACTUALIZAR PROPIETARIO
  actualizar(
    id: number,
    propietario: PropietarioCreate
  ): Observable<void> {
    return this.http.put<void>(
      `${this.apiUrl}/${id}`,
      propietario
    );
  }

  // ELIMINAR PROPIETARIO
  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
