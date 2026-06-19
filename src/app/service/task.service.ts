import { Injectable, signal } from '@angular/core';
import { Task, Priority, Status } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private tasks = signal<Task[]>(this.loadTasksFromStorage());

  getAllTasks() {
    return this.tasks.asReadonly();
  }

  getTaskById(id: string): Task | undefined {
    return this.tasks().find(task => task.id === id);
  }

  addTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task {
    const newTask: Task = {
      ...task,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.tasks.update(tasks => [...tasks, newTask]);
    this.saveTasksToStorage();
    return newTask;
  }

  updateTask(id: string, updates: Partial<Task>): Task | null {
    const tasks = this.tasks();
    const index = tasks.findIndex(task => task.id === id);
    
    if (index === -1) return null;

    const updatedTask: Task = {
      ...tasks[index],
      ...updates,
      updatedAt: new Date()
    };

    this.tasks.update(currentTasks => {
      const newTasks = [...currentTasks];
      newTasks[index] = updatedTask;
      return newTasks;
    });
    
    this.saveTasksToStorage();
    return updatedTask;
  }

  deleteTask(id: string): boolean {
    const tasks = this.tasks();
    const index = tasks.findIndex(task => task.id === id);
    
    if (index === -1) return false;

    this.tasks.update(currentTasks => currentTasks.filter(task => task.id !== id));
    this.saveTasksToStorage();
    return true;
  }

  updateTaskStatus(id: string, status: Status): Task | null {
    return this.updateTask(id, { status });
  }

  updateTaskPriority(id: string, priority: Priority): Task | null {
    return this.updateTask(id, { priority });
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private loadTasksFromStorage(): Task[] {
    try {
      const stored = localStorage.getItem('tasks');
      if (stored) {
        const tasks = JSON.parse(stored);
        return tasks.map((task: any) => ({
          ...task,
          dueDateInicio: new Date(task.dueDateInicio),
          dueDateVencimiento: new Date(task.dueDateVencimiento),
          createdAt: new Date(task.createdAt),
          updatedAt: new Date(task.updatedAt)
        }));
      }
    } catch (e) {
      console.error('Error loading tasks from storage:', e);
    }
    return [];
  }

  private saveTasksToStorage(): void {
    try {
      localStorage.setItem('tasks', JSON.stringify(this.tasks()));
    } catch (e) {
      console.error('Error saving tasks to storage:', e);
    }
  }
}
