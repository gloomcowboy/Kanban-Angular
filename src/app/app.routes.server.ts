import { RenderMode, ServerRoute } from '@angular/ssr';
import { Routes } from '@angular/router';
import { BoardComponent } from './pages/board/board.component';
import { NewTaskComponent } from './pages/new-task/new-task.component';

//routes for client-side app
export const routes: Routes = [
  {path: '', component: BoardComponent},
  {path: 'new-task', loadComponent: () => 
    import('./pages/new-task/new-task.component').then(m => m.NewTaskComponent)
  },
  {path: 'edit/:id', loadComponent: () =>
    import('./pages/new-task/new-task.component').then(m => m.NewTaskComponent)
  }
  //add more paths
];

//server stuff
export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
