export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  dueDateInicio: Date;
  dueDateVencimiento: Date;
  createdAt: Date;
  updatedAt: Date;
}

export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high'
}

export enum Status {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed'
}

export const PriorityLabels: Record<Priority, string> = {
  [Priority.LOW]: 'Baja',
  [Priority.MEDIUM]: 'Media',
  [Priority.HIGH]: 'Alta'
};

export const StatusLabels: Record<Status, string> = {
  [Status.PENDING]: 'Pendiente',
  [Status.IN_PROGRESS]: 'En Progreso',
  [Status.COMPLETED]: 'Completada'
};
