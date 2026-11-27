import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Mascota } from '../models/mascota';
import { MascotaCreate } from '../models/mascota-create';
import { MascotaQuery } from '../models/mascota-query';
import { Paginacion } from '../../../core/models/paginacion';

@Injectable({
  providedIn: 'root'
})
export class MascotasService {

  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/mascotas`;

  // LISTAR TODAS LAS MASCOTAS
  listar(): Observable<Mascota[]> {
    return this.http.get<Mascota[]>(this.apiUrl);
  }

  // LISTAR MASCOTAS PAGINADAS Y FILTRADAS
  listarPaginado(
    consulta: MascotaQuery
  ): Observable<Paginacion<Mascota>> {

    let params = new HttpParams()
      .set('PageNumber', consulta.pageNumber)
      .set('PageSize', consulta.pageSize);

    const textoNombre = consulta.nombre?.trim();
    const textoEspecie = consulta.especie?.trim();

    // FILTRO POR NOMBRE
    if (textoNombre) {
      params = params.set('Nombre', textoNombre);
    }

    // FILTRO POR ESPECIE
    if (textoEspecie) {
      params = params.set('Especie', textoEspecie);
    }

    // FILTRO POR ID DEL PROPIETARIO
    if (
      consulta.propietarioId !== undefined &&
      consulta.propietarioId !== null
    ) {
      params = params.set(
        'PropietarioId',
        consulta.propietarioId
      );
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

    return this.http.get<Paginacion<Mascota>>(
      `${this.apiUrl}/paginado`,
      { params }
    );
  }

  // OBTENER MASCOTA POR ID
  obtenerPorId(id: number): Observable<Mascota> {
    return this.http.get<Mascota>(
      `${this.apiUrl}/${id}`
    );
  }

  // REGISTRAR MASCOTA
  registrar(mascota: MascotaCreate): Observable<Mascota> {
    return this.http.post<Mascota>(
      this.apiUrl,
      mascota
    );
  }

  // ACTUALIZAR MASCOTA
  actualizar(
    id: number,
    mascota: MascotaCreate
  ): Observable<void> {
    return this.http.put<void>(
      `${this.apiUrl}/${id}`,
      mascota
    );
  }

  // ELIMINAR MASCOTA
  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }
}