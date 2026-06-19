import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog } from '@angular/material/dialog';
import { TaskService } from '../service/task.service';
import { Task, Priority, Status, PriorityLabels, StatusLabels } from '../models/task.model';
import { TaskFormComponent } from '../task-form/task-form.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatChipsModule,
    MatProgressBarModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatDividerModule
  ],
  templateUrl: './task-list.component.html',
  styleUrl: './task-list.component.scss'
})
export class TaskListComponent {
  private taskService = inject(TaskService);
  private dialog = inject(MatDialog);

  tasks = this.taskService.getAllTasks();
  
  filterStatus = signal<Status | 'all'>('all');
  filterPriority = signal<Priority | 'all'>('all');
  sortBy = signal<'dueDateInicio' | 'dueDateVencimiento' | 'priority' | 'createdAt'>('dueDateVencimiento');

  filteredTasks = computed(() => {
    let tasks = this.tasks();

    if (this.filterStatus() !== 'all') {
      tasks = tasks.filter(task => task.status === this.filterStatus());
    }

    if (this.filterPriority() !== 'all') {
      tasks = tasks.filter(task => task.priority === this.filterPriority());
    }

    tasks = this.sortTasks(tasks, this.sortBy());

    return tasks;
  });

  Priority = Priority;
  Status = Status;
  PriorityLabels = PriorityLabels;
  StatusLabels = StatusLabels;

  openTaskDialog(task?: Task) {
    const dialogRef = this.dialog.open(TaskFormComponent, {
      width: '90vw',
      maxWidth: '600px',
      data: task || null
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (task) {
          this.taskService.updateTask(task.id, result);
        } else {
          this.taskService.addTask(result);
        }
      }
    });
  }

  deleteTask(task: Task) {
    if (confirm(`¿Estás seguro de eliminar la tarea "${task.title}"?`)) {
      this.taskService.deleteTask(task.id);
    }
  }

  updateStatus(task: Task, status: Status) {
    this.taskService.updateTaskStatus(task.id, status);
  }

  updatePriority(task: Task, priority: Priority) {
    this.taskService.updateTaskPriority(task.id, priority);
  }

  getPriorityColor(priority: Priority): string {
    switch (priority) {
      case Priority.HIGH:
        return 'warn';
      case Priority.MEDIUM:
        return 'accent';
      case Priority.LOW:
        return 'primary';
      default:
        return 'primary';
    }
  }

  getStatusColor(status: Status): string {
    switch (status) {
      case Status.COMPLETED:
        return 'primary';
      case Status.IN_PROGRESS:
        return 'accent';
      case Status.PENDING:
        return 'warn';
      default:
        return 'primary';
    }
  }

  isOverdue(task: Task): boolean {
    return task.status !== Status.COMPLETED && new Date(task.dueDateVencimiento) < new Date();
  }

  private sortTasks(tasks: Task[], sortBy: string): Task[] {
    const sorted = [...tasks];
    switch (sortBy) {
      case 'dueDateInicio':
        return sorted.sort((a, b) => new Date(a.dueDateInicio).getTime() - new Date(b.dueDateInicio).getTime());
      case 'dueDateVencimiento':
        return sorted.sort((a, b) => new Date(a.dueDateVencimiento).getTime() - new Date(b.dueDateVencimiento).getTime());
      case 'priority':
        const priorityOrder = { [Priority.HIGH]: 0, [Priority.MEDIUM]: 1, [Priority.LOW]: 2 };
        return sorted.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
      case 'createdAt':
        return sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      default:
        return sorted;
    }
  }
}
