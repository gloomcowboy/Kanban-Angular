import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { Task } from '../../models/task/task.component';
import { TaskService } from '../../services/task.service';

//Task statuses
type Status = 'nao-iniciado' | 'em-progresso' | 'cancelado' | 'finalizado';

@Component({
  selector: 'app-board',
  standalone: true, 
  imports: [CommonModule, DragDropModule, RouterLink],
  templateUrl: './board.component.html',
  styleUrls: ['./board.component.css']
})
//List for each task status
export class BoardComponent {
  naoIniciado: Task[] = [];
  emProgresso: Task[] = [];
  cancelado: Task[] = [];
  finalizado: Task[] = [];

  constructor(private taskService: TaskService){
    //Load task from local storage 
    this.load();
  }

  //Track by ID for ngFor for better rendering performance
  trackById = (_:number, t: Task) => t.id;

  
  //Load tasks from service and split into columns
  load(){
    const all = this.taskService.getTasks();
    this.naoIniciado = all.filter(t => t.status === 'nao-iniciado');
    this.emProgresso = all.filter(t => t.status === 'em-progresso');
    this.cancelado = all.filter(t => t.status === 'cancelado');
    this.finalizado = all.filter(t => t.status === 'finalizado');
  }

  //Save all tasks back to local storage
  private persist() {
    //Merge all columns back into a single array (local storage is != from UI storage format)
    const merged: Task[] = [
      ...this.naoIniciado.map(t => ({...t, status: 'nao-iniciado' as const})),
      ...this.emProgresso.map(t => ({...t, status: 'em-progresso' as const})),
      ...this.cancelado.map(t => ({...t, status: 'cancelado' as const})),
      ...this.finalizado.map(t => ({...t, status: 'finalizado' as const})),
    ];
    this.taskService.saveTasks(merged); 
  }
  //Handle drag and drop
  drop(event: CdkDragDrop<Task[]>, targetStatus: Status) {
   if (event.previousContainer === event.container) {
    //Dragged within the same list  = reorder
    moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
   }else {
    //Dragged between different lists -> move to new array
      transferArrayItem(
        event.previousContainer.data, //Source list
        event.container.data, //Destination list
        event.previousIndex, //Index from
        event.currentIndex //Index to
      );
      // Update moved task's status
      const moved = event.container.data[event.currentIndex];
      moved.status = targetStatus;
    }
    //Save changes to local storage
    this.persist();
  }

  //Remove task by ID
  removeTask(id: string) {
    // Remove from whichever list contains it
    const lists = [this.naoIniciado, this.emProgresso, this.cancelado, this.finalizado];
    for (const list of lists) {
      const i = list.findIndex(t => t.id === id);
      if (i > -1) { 
        list.splice(i, 1); //Remove from array
        break; 
      }
    }
    //Update task list
    this.persist();
  }
}
