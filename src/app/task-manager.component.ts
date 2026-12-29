
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { Task, TaskStatus } from './task.service';

export function minTrimmedLength(min: number) {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = typeof control.value === 'string'
      ? control.value.trim()
      : '';

    return value.length >= min ? null : { minTrimmedLength: true };
  };
}

@Component({
  selector: 'app-task-manager',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  styleUrl: './task-manager.component.css',
  template: `
    <main class="container">
      <h2>Angular Task Manager</h2>

      <form [formGroup]="taskForm" (ngSubmit)="onSubmit()">
        <input
          type="text"
          formControlName="title"
          placeholder="Enter a new task"
        />

        <button type="submit" [disabled]="taskForm.invalid">
          Add Task
        </button>

        @if (taskForm.controls.title.touched &&
             taskForm.controls.title.errors?.['minTrimmedLength']) {
          <small>Title must have at least 3 characters.</small>
        }

        @if (taskForm.controls.title.touched &&
             taskForm.controls.title.errors?.['maxlength']) {
          <small>Title cannot exceed 80 characters.</small>
        }
      </form>

      <div class="filters">
        <button type="button" (click)="setFilter('all')">All</button>
        <button type="button" (click)="setFilter('pending')">Pending</button>
        <button type="button" (click)="setFilter('done')">Done</button>
      </div>

      @if (errorMessage) {
        <p class="error">{{ errorMessage }}</p>
      }

      <ul>
        @for (task of filteredTasks; track task.id) {
          <li>
            <span class="task-title">{{ task.title }}</span>

            <span class="status"
              [class.done]="task.status === 'done'"
              [class.pending]="task.status === 'pending'">
              {{ task.status }}
            </span>

            <button type="button" (click)="toggleStatus(task)">
              Mark {{ task.status === 'pending' ? 'Done' : 'Pending' }}
            </button>

            <button type="button" class="delete-btn"
              (click)="deleteTask(task.id!)">
              Delete
            </button>
          </li>
        } @empty {
          <li>No tasks found.</li>
        }
      </ul>
    </main>
  `
})
export class TaskManagerComponent {
  private readonly fb = inject(FormBuilder);

  private readonly storageKey = 'angular-task-manager-tasks';

  tasks: Task[] = [];
  currentFilter: 'all' | TaskStatus = 'all';
  errorMessage = '';
  private nextId = 1001;

  readonly taskForm = this.fb.nonNullable.group({
    title: [
      '',
      [
        Validators.required,
        Validators.maxLength(80),
        minTrimmedLength(3)
      ]
    ]
  });

  constructor() {
    this.loadTasks();
  }

  get filteredTasks(): Task[] {
    if (this.currentFilter === 'all') {
      return this.tasks;
    }

    return this.tasks.filter(
      task => task.status === this.currentFilter
    );
  }

  loadTasks() {
    try {
      const saved = localStorage.getItem(this.storageKey);

      if (saved !== null) {
        const parsed: unknown = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          this.tasks = parsed.filter(
            (task): task is Task =>
              task !== null &&
              typeof task === 'object' &&
              typeof task.id === 'number' &&
              typeof task.title === 'string' &&
              (task.status === 'pending' || task.status === 'done')
          );

          this.nextId = Math.max(
            1000,
            ...this.tasks.map(task => task.id ?? 1000)
          ) + 1;
        }
      } else {
        this.tasks = [];
      }
    } catch {
      this.tasks = [];
      this.errorMessage = 'Unable to load saved tasks.';
    }
  }

  saveTasks() {
    try {
      localStorage.setItem(
        this.storageKey,
        JSON.stringify(this.tasks)
      );
      this.errorMessage = '';
    } catch {
      this.errorMessage = 'Unable to save tasks in Local Storage.';
    }
  }

  setFilter(filter: 'all' | TaskStatus) {
    this.currentFilter = filter;
  }

  onSubmit() {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const newTask: Task = {
      id: this.nextId++,
      title: this.taskForm.controls.title.value.trim(),
      status: 'pending'
    };

    this.tasks = [newTask, ...this.tasks];
    this.saveTasks();
    this.taskForm.reset();
  }

  toggleStatus(task: Task) {
    this.tasks = this.tasks.map(item =>
      item.id === task.id
        ? {
            ...item,
            status: item.status === 'pending' ? 'done' : 'pending'
          }
        : item
    );

    this.saveTasks();
  }

  deleteTask(id: number) {
    this.tasks = this.tasks.filter(task => task.id !== id);
    this.saveTasks();
  }
}
