import { Injectable } from '@angular/core';
import { Task } from '../models/task/task.component';
import {v4 as uuidv4} from 'uuid'; //Creates unique ID for tasks

//Mark this class as a service that can be injected into other components/services
@Injectable({
  providedIn: 'root' //service is available app-wide
})

export class TaskService {
  private storageKey = 'kanbanTasks' //key name for storing tasks in browser's local Storage

  constructor() { }

  //Return task list from local Storage, if none, return empty array
  getTasks(): Task[] {
    const stored = localStorage.getItem(this.storageKey);
    return stored ? JSON.parse(stored) : [];
  }
  //Save array of tasks
  saveTasks(tasks: Task[]): void{
    localStorage.setItem(this.storageKey, JSON.stringify(tasks));
  }
  //Add new task to storage
  addTask(task: Omit<Task, 'id' | 'createdAt'>): void{
    const tasks = this.getTasks();
    //Create a full task object with unique ID and current date
    const newTask: Task = {
      ...task,
      id: uuidv4(),
      createdAt: new Date(),
    };
    tasks.push(newTask); // Add the new task to the list
    this.saveTasks(tasks); // Save updated list to local Storage
  }

  //Update existing task
  //Looks for task by ID, replaces its data, keeps original creation date
  updateTask(updatedTask: Task): void{
    const tasks = this.getTasks();
    const index = tasks.findIndex(task => task.id === updatedTask.id);

    if (index > -1) {
      tasks[index] = {
        ...tasks[index], // Copy all existing properties of the old task (...object) = takes all properties from the object and spreads to new object
        ...updatedTask, //Overwrite with updated data
        createdAt: tasks[index].createdAt // preserve original creation date
      };
      this.saveTasks(tasks);
    }
  }

  // Delete task from storage by ID
  deleteTask(id:string): void{
    const tasks = this.getTasks().filter((task) => task.id != id);
    this.saveTasks(tasks);
  }

  //Retrieves a single task by ID
  getTaskById(id:string): Task | undefined {
    return this.getTasks().find((Task) => Task.id === id);
  }
}
