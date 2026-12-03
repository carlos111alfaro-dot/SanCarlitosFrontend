
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';


import { Usuario } from '../models/usuario';
import { UsuarioQuery } from '../models/usuario-query';
import { UsuarioCreate } from '../models/usuario-create';
import { UsuarioUpdape } from '../models/usuario-updape';
import { Paginacion } from '../../../core/models/paginacion';
import { environment } from '../../../../environments/environmen';

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {

  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/usuarios`;

  // LISTAR TODOS LOS USUARIOS
  listar(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.apiUrl);
  }

  // LISTAR USUARIOS PAGINADOS, CON BÚSQUEDA Y ORDENAMIENTO
  listarPaginado(
    consulta: UsuarioQuery
  ): Observable<Paginacion<Usuario>> {

    let params = new HttpParams()
      .set('pageNumber', consulta.pageNumber.toString())
      .set('pageSize', consulta.pageSize.toString());

    // BÚSQUEDA GENERAL POR NOMBRE, CORREO O ROL
    if (consulta.busqueda?.trim()) {
      params = params.set(
        'busqueda',
        consulta.busqueda.trim()
      );
    }

    // FILTRO POR NOMBRE DE USUARIO
    if (consulta.nombreUsuario?.trim()) {
      params = params.set(
        'nombreUsuario',
        consulta.nombreUsuario.trim()
      );
    }

    // FILTRO POR CORREO
    if (consulta.correo?.trim()) {
      params = params.set(
        'correo',
        consulta.correo.trim()
      );
    }

    // FILTRO POR ROL
    if (consulta.rol?.trim()) {
      params = params.set(
        'rol',
        consulta.rol.trim()
      );
    }

    // FILTRO POR ESTADO
    if (consulta.activo !== undefined && consulta.activo !== null) {
      params = params.set(
        'activo',
        consulta.activo.toString()
      );
    }

    // ORDENAMIENTO
    if (consulta.ordenarPor?.trim()) {
      params = params.set(
        'ordenarPor',
        consulta.ordenarPor.trim()
      );
    }

    if (consulta.descendente !== undefined) {
      params = params.set(
        'descendente',
        consulta.descendente.toString()
      );
    }

    return this.http.get<Paginacion<Usuario>>(
      `${this.apiUrl}/paginado`,
      { params }
    );
  }

  // OBTENER USUARIO POR ID
  obtenerPorId(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(
      `${this.apiUrl}/${id}`
    );
  }

  // REGISTRAR USUARIO
  registrar(usuario: UsuarioCreate): Observable<Usuario> {
    return this.http.post<Usuario>(
      this.apiUrl,
      usuario
    );
  }

  // ACTUALIZAR USUARIO
  actualizar(
    id: number,
    usuario: UsuarioUpdape
  ): Observable<Usuario> {
    return this.http.put<Usuario>(
      `${this.apiUrl}/${id}`,
      usuario
    );
  }

  // CAMBIAR ESTADO DEL USUARIO
  cambiarEstado(
    id: number,
    activo: boolean
  ): Observable<void> {
    return this.http.put<void>(
      `${this.apiUrl}/${id}/estado`,
      { activo }
    );
  }

  // ELIMINAR USUARIO
  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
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

// DATOS PARA CAMBIAR CONTRASEÑA
export interface CambiarPassword {
  passwordActual: string;
  passwordNueva: string;
}
