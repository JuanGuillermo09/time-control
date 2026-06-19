import { Injectable, signal } from '@angular/core';
import { User, LoginCredentials, RegisterData } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUser = signal<User | null>(this.loadUserFromStorage());
  private users = signal<User[]>(this.loadUsersFromStorage());

  getCurrentUser() {
    return this.currentUser.asReadonly();
  }

  isLoggedIn() {
    return this.currentUser() !== null;
  }

  login(credentials: LoginCredentials): { success: boolean; message: string } {
    const users = this.users();
    const user = users.find(u => u.email === credentials.email && u.password === credentials.password);
    
    if (user) {
      this.currentUser.set(user);
      this.saveUserToStorage(user);
      return { success: true, message: 'Login exitoso' };
    }
    
    return { success: false, message: 'Credenciales inválidas' };
  }

  register(data: RegisterData): { success: boolean; message: string } {
    const users = this.users();
    
    // Check if email already exists
    if (users.some(u => u.email === data.email)) {
      return { success: false, message: 'El email ya está registrado' };
    }

    const newUser: User = {
      id: this.generateId(),
      email: data.email,
      password: data.password,
      name: data.name,
      createdAt: new Date()
    };

    this.users.update(currentUsers => [...currentUsers, newUser]);
    this.saveUsersToStorage();
    
    // Auto login after registration
    this.currentUser.set(newUser);
    this.saveUserToStorage(newUser);
    
    return { success: true, message: 'Registro exitoso' };
  }

  logout(): void {
    this.currentUser.set(null);
    localStorage.removeItem('currentUser');
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private loadUserFromStorage(): User | null {
    try {
      const stored = localStorage.getItem('currentUser');
      if (stored) {
        const user = JSON.parse(stored);
        return {
          ...user,
          createdAt: new Date(user.createdAt)
        };
      }
    } catch (e) {
      console.error('Error loading user from storage:', e);
    }
    return null;
  }

  private saveUserToStorage(user: User): void {
    try {
      localStorage.setItem('currentUser', JSON.stringify(user));
    } catch (e) {
      console.error('Error saving user to storage:', e);
    }
  }

  private loadUsersFromStorage(): User[] {
    try {
      const stored = localStorage.getItem('users');
      if (stored) {
        const users = JSON.parse(stored);
        return users.map((user: any) => ({
          ...user,
          createdAt: new Date(user.createdAt)
        }));
      }
    } catch (e) {
      console.error('Error loading users from storage:', e);
    }
    return [];
  }

  private saveUsersToStorage(): void {
    try {
      localStorage.setItem('users', JSON.stringify(this.users()));
    } catch (e) {
      console.error('Error saving users to storage:', e);
    }
  }
}
