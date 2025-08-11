import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TaskService } from '../../services/task.service';
import { Task } from '../../models/task/task.component';
import { ActivatedRoute } from '@angular/router';
import { OnInit } from '@angular/core';

@Component({
  selector: 'app-new-task',
  standalone: true, //Can be used without being in a module
  imports: [CommonModule, ReactiveFormsModule, RouterLink], //Modules depend on it
  templateUrl: './new-task.component.html',
  styleUrls: ['./new-task.component.css']
})

export class NewTaskComponent implements OnInit {
  //Component state 
 form: FormGroup; // Holds all the form fields and validation
 preview?: string; //base64 preview for UI
 isEdit = false; //True if editing an existing task
 taskId?: string // ID of the task being edited

 constructor(
  private fb: FormBuilder, //Help build reactive forms
  private taskService: TaskService, // Service to manage tasks
  private router: Router, // Navigation
  private route: ActivatedRoute // To get route parameters (ex, task ID)
 ) {
  //Create form with default values and validators
  this.form = this.fb.group({
    title: ['',[Validators.required, Validators.maxLength(120)]], //Required (max 120 chars)
    description:[''], //Optional text
    image:[''], //base64 string
    status: ['nao-iniciado', Validators.required] //Default column value
  });
 }
 ngOnInit(): void {
  //Get task ID from URL (if present)
   this.taskId = this.route.snapshot.paramMap.get('id') ?? undefined;
   if (this.taskId) {
    //fetch existing task by ID
    const task = this.taskService.getTaskById(this.taskId);
    if (task) {
      //Fill form with task data
      this.form.patchValue(task);
      this.preview = task.image;
      this.isEdit = true; // Edit mode
    } else {
      //Invalid ID -> go back to tarefas
      this.router.navigateByUrl('/');
    }
   }
 }

 //convert selected file to base64 
 async onFileChange(event: Event){
  //Run when user selects a file
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if(!file){
    //No file -> clear image field and preview
    this.form.patchValue({image: ''});
    this.preview = undefined;
    return;
  }
  //convert file to base64
  const base64 = await this.fileTobase64(file);
  this.form.patchValue({image: base64});
  this.preview = base64; //Show preview in UI
 }

 //Convert file to base64 using fileReader API
 private fileTobase64(file: File): Promise<string>{
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('File read error'));
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(file); //Convert to base64 string
 });
 }

 async submit() {
   //If form is invalid, mark all fields as touched so erros show
  if (this.form.invalid) {
    this.form.markAllAsTouched();
    return;
  }

  const {title, description, image, status } = this.form.value as {
    title: string; 
    description: string; 
    image?: string; 
    status: Task['status'];
  };

  if (this.isEdit && this.taskId) {
    //Update existing task
    this.taskService.updateTask({
      id: this.taskId,
      title,
      description,
      image,
      status,
      createdAt: new Date() //override in service to keep original date
    });
  } else {
    //Create new task
    this.taskService.addTask({
    title,
    description,
    image,
    status,
  });
  }
  //After save go back to tarefas
  await this.router.navigateByUrl('/');
 }
//Getter for title control in template
 get titleCtrl() { return this.form.get('title'); }
}
