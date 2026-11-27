import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Propietario } from '../models/propietario';
import { PropietarioCreate } from '../models/propietario-create';
import { PropietarioQuery } from '../models/propietario-query';
import { Paginacion } from '../../../core/models/paginacion';

@Injectable({
  providedIn: 'root'
})
export class PropietariosService {

  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/propietarios`;

  // LISTAR TODOS LOS PROPIETARIOS
  listar(): Observable<Propietario[]> {
    return this.http.get<Propietario[]>(this.apiUrl);
  }

  // LISTAR PROPIETARIOS PAGINADOS Y CON BÚSQUEDA GENERAL
  listarPaginado(
    consulta: PropietarioQuery
  ): Observable<Paginacion<Propietario>> {

    let params = new HttpParams()
      .set('PageNumber', consulta.pageNumber)
      .set('PageSize', consulta.pageSize);

    // BÚSQUEDA GENERAL POR NOMBRE, APELLIDO O CELULAR
    const texto = (
      consulta.nombre ||
      consulta.apellido ||
      consulta.celular ||
      ''
    ).trim();

    if (texto) {
      params = params
        .set('Nombre', texto)
        .set('Apellido', texto)
        .set('Celular', texto);
    }

    // ORDENAMIENTO
    if (consulta.ordenarPor) {
      params = params.set(
        'OrdenarPor',
        consulta.ordenarPor
      );
    }

    if (consulta.descendente !== undefined) {
      params = params.set(
        'Descendente',
        consulta.descendente
      );
    }

    return this.http.get<Paginacion<Propietario>>(
      `${this.apiUrl}/paginado`,
      { params }
    );
  }

  // OBTENER PROPIETARIO POR ID
  obtenerPorId(id: number): Observable<Propietario> {
    return this.http.get<Propietario>(
      `${this.apiUrl}/${id}`
    );
  }

  // REGISTRAR PROPIETARIO
  registrar(propietario: PropietarioCreate): Observable<Propietario> {
    return this.http.post<Propietario>(
      this.apiUrl,
      propietario
    );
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
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }
}