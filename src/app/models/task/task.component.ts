import { Component } from '@angular/core';


export interface Task {
  id: string;
  title: string;
  description: string,
  image?: string //b64
  status: 'nao-iniciado'| 'em-progresso'| 'cancelado'| 'finalizado';
  createdAt: Date;
}
@Component({
  selector: 'app-task',
  imports: [],
  templateUrl: './task.component.html',
  styleUrl: './task.component.css'
})
export class TaskComponent {

}
