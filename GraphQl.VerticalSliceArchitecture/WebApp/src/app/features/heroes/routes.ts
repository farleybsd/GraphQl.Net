import { Routes } from '@angular/router';
import { CreateOrEditComponent } from './pages/create-or-edit/create-or-edit.component';
import { getHeroByIdResolver } from './pages/create-or-edit/resolvers/get-hero-by-id-resolver';
import { ListComponent } from './pages/list/list.component';

export default [
  {
    path: '',
    component: ListComponent,
    title: 'Heróis | Heroes GraphQL',
  },
  {
    path: 'new',
    component: CreateOrEditComponent,
    title: 'Novo herói | Heroes GraphQL',
  },
  {
    path: ':id/edit',
    component: CreateOrEditComponent,
    resolve: {
      hero: getHeroByIdResolver,
    },
    title: 'Editar herói | Heroes GraphQL',
  },
] as Routes;
