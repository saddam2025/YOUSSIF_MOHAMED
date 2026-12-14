import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'projects/:slug',
    loadComponent: () =>
      import('./pages/project-case-study/project-case-study').then(
        (m) => m.ProjectCaseStudy,
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
