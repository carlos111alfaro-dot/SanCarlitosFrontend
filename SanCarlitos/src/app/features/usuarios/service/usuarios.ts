
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';

import { Usuario } from '../models/usuario';
import { UsuarioQuery } from '../models/usuario-query';
import { UsuarioCreate } from '../models/usuario-create';
import { UsuarioUpdate } from '../models/usuario-updape';

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {

  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/usuarios`;

  // LISTAR USUARIOS
  listar(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.apiUrl);
  }

  // LISTAR USUARIOS PAGINADOS Y BUSCAR
  listarPaginado(
    consulta: UsuarioQuery
  ): Observable<PagedResult<Usuario>> {

    let params = new HttpParams()
      .set('pageNumber', consulta.pageNumber)
      .set('pageSize', consulta.pageSize);

    // Búsqueda general por nombre de usuario o correo
    if (consulta.busqueda?.trim()) {
      params = params.set('busqueda', consulta.busqueda.trim());
    }

    if (consulta.nombreUsuario?.trim()) {
      params = params.set(
        'nombreUsuario',
        consulta.nombreUsuario.trim()
      );
    }

    if (consulta.correo?.trim()) {
      params = params.set('correo', consulta.correo.trim());
    }

    if (consulta.rol) {
      params = params.set('rol', consulta.rol);
    }

    if (consulta.activo !== undefined) {
      params = params.set('activo', consulta.activo);
    }

    if (consulta.ordenarPor) {
      params = params.set('ordenarPor', consulta.ordenarPor);
    }

    if (consulta.descendente !== undefined) {
      params = params.set('descendente', consulta.descendente);
    }

    return this.http.get<PagedResult<Usuario>>(
      `${this.apiUrl}/paginado`,
      { params }
    );
  }

  // OBTENER USUARIO POR ID
  obtenerPorId(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.apiUrl}/${id}`);
  }

  // REGISTRAR USUARIO
  registrar(usuario: UsuarioCreate): Observable<Usuario> {
    return this.http.post<Usuario>(this.apiUrl, usuario);
  }

  // ACTUALIZAR USUARIO
  actualizar(
    id: number,
    usuario: UsuarioUpdate
  ): Observable<Usuario> {
    return this.http.put<Usuario>(
      `${this.apiUrl}/${id}`,
      usuario
    );
  }

  // ELIMINAR USUARIO
  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // CAMBIAR CONTRASEÑA
  cambiarPassword(
    id: number,
    datos: CambiarPassword
  ): Observable<void> {
    return this.http.put<void>(
      `${this.apiUrl}/${id}/cambiar-password`,
      datos
    );
  }
}

// DTO CAMBIAR CONTRASEÑA
export interface CambiarPassword {
  passwordActual: string;
  passwordNueva: string;
}

// RESULTADO DE PAGINACIÓN
export interface PagedResult<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}
