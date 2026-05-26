import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'kiosco/identificacion', pathMatch: 'full' },

  // Flujo kiosco
  {
    path: 'kiosco',
    children: [
      {
        path: 'identificacion',
        loadComponent: () =>
          import('./features/kiosco/pages/identificacion/identificacion.component')
            .then(m => m.IdentificacionComponent),
      },
      {
        path: 'secretaria',
        loadComponent: () =>
          import('./features/kiosco/pages/secretaria/secretaria.component')
            .then(m => m.SecretariaComponent),
      },
      {
        path: 'motivo/:secretariaId',
        loadComponent: () =>
          import('./features/kiosco/pages/motivo/motivo.component')
            .then(m => m.MotivoComponent),
      },
      {
        path: 'turno-asignado',
        loadComponent: () =>
          import('./features/kiosco/pages/turno-asignado/turno-asignado.component')
            .then(m => m.TurnoAsignadoComponent),
      },
    ],
  },

  // Panel de administración
  {
    path: 'admin',
    children: [
      {
        path: 'panel',
        loadComponent: () =>
          import('./features/admin/pages/panel/panel.component')
            .then(m => m.PanelComponent),
      },
      { path: '', redirectTo: 'panel', pathMatch: 'full' },
    ],
  },

  // Pantalla de visualización pública
  {
    path: 'display',
    loadComponent: () =>
      import('./features/display/pages/display/display.component')
        .then(m => m.DisplayComponent),
  },

  { path: '**', redirectTo: 'kiosco/identificacion' },
];
