import { Routes } from '@angular/router';

// COMPONENTES PRINCIPALES
import { AccesoDenegadoComponent } from './core/pages/acceso-denegado/acceso-denegado';
import { Login } from './core/pages/login/login';

// GUARDS
import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';

// LAYOUT PRINCIPAL
import { Navbar } from './core/components/navbar/navbar';

export const routes: Routes = [

  // ==========================================
  // LOGIN: ACCESO SIN AUTENTICACIÓN
  // ==========================================
  {
    path: 'login',
    component: Login
  },

  // ==========================================
  // ACCESO DENEGADO
  // ==========================================
  {
    path: 'acceso-denegado',
    component: AccesoDenegadoComponent
  },

  // ==========================================
  // SISTEMA PRINCIPAL
  // SOLAMENTE USUARIOS AUTENTICADOS
  // ==========================================
  {
    path: '',
    component: Navbar,

    canActivate: [authGuard],
    canActivateChild: [authGuard],

    children: [

      // ======================================
      // RUTA INICIAL
      // ======================================
      {
        path: '',
        redirectTo: 'mascotas',
        pathMatch: 'full'
      },

      // ======================================
      // INICIO: SOLO ADMINISTRADOR
      // ======================================
      {
        path: 'inicio',

        loadComponent: () => import(
          './core/pages/inicio/inicio'
        ).then(m => m.Inicio),

        canActivate: [roleGuard],

        data: {
          roles: ['Administrador']
        }
      },

      // ======================================
      // MASCOTAS: ADMINISTRADOR Y USUARIO
      // ======================================
      {
        path: 'mascotas',

        loadComponent: () => import(
          './features/mascotas/pages/mascotas-list/mascotas-list'
        ).then(m => m.MascotasList),

        canActivate: [roleGuard],

        data: {
          roles: ['Administrador', 'Usuario']
        }
      },

      // ======================================
      // PROPIETARIOS: ADMINISTRADOR Y USUARIO
      // ======================================
      {
        path: 'propietarios',

        loadComponent: () => import(
          './features/propietarios/pages/propietarios-list/propietarios-list'
        ).then(m => m.PropietariosList),

        canActivate: [roleGuard],

        data: {
          roles: ['Administrador', 'Usuario']
        }
      },

      // ======================================
      // VETERINARIOS: SOLO ADMINISTRADOR
      // ======================================
      {
        path: 'veterinarios',

        loadComponent: () => import(
          './features/veterinarios/pages/veterianarios-list/veterianarios-list'
        ).then(m => m.VeterinariosList),

        canActivate: [roleGuard],

        data: {
          roles: ['Administrador']
        }
      },

      // ======================================
      // CONSULTAS: SOLO ADMINISTRADOR
      // ======================================
      {
        path: 'consultas',

        loadComponent: () => import(
          './features/consultas/pages/consultas-list/consultas-list'
        ).then(m => m.ConsultasList),

        canActivate: [roleGuard],

        data: {
          roles: ['Administrador']
        }
      },

      // ======================================
      // NUEVA CONSULTA: SOLO ADMINISTRADOR
      // ======================================
      {
        path: 'consultas/nueva',

        loadComponent: () => import(
          './features/consultas/pages/consulta-form/consulta-form'
        ).then(m => m.ConsultaForm),

        canActivate: [roleGuard],

        data: {
          roles: ['Administrador']
        }
      },

      // ======================================
      // USUARIOS: SOLO ADMINISTRADOR
      // ======================================
      {
        path: 'usuarios',

        loadComponent: () => import(
          './features/usuarios/pages/usuarios-list/usuarios-list'
        ).then(m => m.UsuariosList),

        canActivate: [roleGuard],

        data: {
          roles: ['Administrador']
        }
      },

      // ======================================
      // ADMINISTRACIÓN: SOLO ADMINISTRADOR
      // ======================================
      {
        path: 'administracion',

        loadComponent: () => import(
          './core/pages/administracion/administracion'
        ).then(m => m.Administracion),

        canActivate: [roleGuard],

        data: {
          roles: ['Administrador']
        }
      },

      // ======================================
      // AGENDA DE CITAS: SOLO ADMINISTRADOR
      // ======================================
      {
        path: 'reportes/agenda',

        loadComponent: () => import(
          './features/reportes/pages/agenda-citas/agenda-citas'
        ).then(m => m.AgendaCitas),

        canActivate: [roleGuard],

        data: {
          roles: ['Administrador']
        }
      },

      // ======================================
      // INGRESOS POR VETERINARIO: SOLO ADMINISTRADOR
      // ======================================
      {
        path: 'reportes/ingresos',

        loadComponent: () => import(
          './features/reportes/pages/ingresos-veterinario/ingresos-veterinario'
        ).then(m => m.IngresosVeterinario),

        canActivate: [roleGuard],

        data: {
          roles: ['Administrador']
        }
      },

      // ======================================
      // REPORTES: SOLO ADMINISTRADOR
      // ======================================
      {
        path: 'reportes',

        loadComponent: () => import(
          './features/reportes/reporte-list/reportes'
        ).then(m => m.Reportes),

        canActivate: [roleGuard],

        data: {
          roles: ['Administrador']
        }
      }

    ]
  },

  // ==========================================
  // RUTA NO ENCONTRADA
  // ==========================================
  {
    path: '**',
    redirectTo: 'login'
  }

];