
import { Routes } from '@angular/router';

import { ConsultaForm } from './features/consultas/pages/consulta-form/consulta-form';
import { ConsultaListaComponent } from './features/consultas/pages/consultas-list/consultas-list';

export const routes: Routes = [
  {
    path: 'mascotas',
    loadComponent: () =>
      import('./features/mascotas/pages/mascotas-list/mascotas-list')
        .then(m => m.MascotasList)
  },
  {
    path: 'veterinarios',
    loadComponent: () =>
      import('./features/veterinarios/pages/veterinarios-list/veterinarios-list')
        .then(m => m.Veterinarios)
  },
  {
    path: 'propietarios',
    loadComponent: () =>
      import('./features/propietarios/pages/propietarios-list/propietarios-list')
        .then(m => m.Propietarios)
  },
  {
    path: 'usuarios',
    loadComponent: () =>
      import('./features/usuarios/pages/usuario-list/usuario-list')
        .then(m => m.UsuariosList)
  },
  {
    path: 'consultas/nueva',
    component: ConsultaForm
  },
  {
    path: 'consultas',
    component: ConsultaListaComponent
  },
  
];
