import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Task, Priority, Status, PriorityLabels, StatusLabels } from '../models/task.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    ReactiveFormsModule
  ],
  templateUrl: './task-form.component.html',
  styleUrl: './task-form.component.scss'
})
export class TaskFormComponent implements OnInit {
  private dialogRef = inject(MatDialogRef<TaskFormComponent>);
  private fb = inject(FormBuilder);
  private data = inject(MAT_DIALOG_DATA);

  taskForm: FormGroup;
  isEditMode = false;

  Priority = Priority;
  Status = Status;
  PriorityLabels = PriorityLabels;
  StatusLabels = StatusLabels;

  constructor() {
    this.taskForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      priority: [Priority.MEDIUM, Validators.required],
      status: [Status.PENDING, Validators.required],
      dueDateInicio: [null, Validators.required],
      dueDateVencimiento: [null, Validators.required],

    });
  }

  ngOnInit() {
    const task = this.data;
    if (task) {
      this.isEditMode = true;
      this.taskForm.patchValue({
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: task.status,
        dueDateInicio: new Date(task.dueDateInicio),
        dueDateVencimiento: new Date(task.dueDateVencimiento),
      });
    }
  }

  onSubmit() {
    if (this.taskForm.valid) {
      const formValue = this.taskForm.value;
      const result = {
        title: formValue.title,
        description: formValue.description,
        priority: formValue.priority,
        status: formValue.status,
        dueDateInicio: formValue.dueDateInicio,
        dueDateVencimiento: formValue.dueDateVencimiento
      };
      
      // Include the ID if editing
      if (this.isEditMode && this.data?.id) {
        (result as any).id = this.data.id;
      }
      
      this.dialogRef.close(result);
    }
  }

  onCancel() {
    this.dialogRef.close();
  }

  get title() { return this.taskForm.get('title'); }
  get description() { return this.taskForm.get('description'); }
  get priority() { return this.taskForm.get('priority'); }
  get status() { return this.taskForm.get('status'); }
  get dueDateInicio() { return this.taskForm.get('dueDateInicio'); }
  get dueDateVencimiento() { return this.taskForm.get('dueDateVencimiento'); }
}
