import { Routes } from '@angular/router';
import { CreateComponent } from './pages/create/create.component';
import { DetailsComponent } from './pages/details/details.component';
import { ListComponent } from './pages/list/list.component';

export default [
  {
    path: '',
    component: ListComponent,
    title: 'Equipes | Heroes GraphQL',
  },
  {
    path: 'new',
    component: CreateComponent,
    title: 'Nova equipe | Heroes GraphQL',
  },
  {
    path: ':id',
    component: DetailsComponent,
    title: 'Equipe | Heroes GraphQL',
  },
] as Routes;
