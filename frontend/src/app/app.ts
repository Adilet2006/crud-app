import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Task {
  id: number;
  title: string;
  description: string;
  isCompleted: boolean;
  createdAt: string;
}

type FilterType = 'all' | 'active' | 'completed';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  tasks: Task[] = [];
  newTitle = '';
  newDescription = '';
  currentFilter: FilterType = 'all';

  editingTaskId: number | null = null;
  editTitle = '';
  editDescription = '';

  async ngOnInit(): Promise<void> {
    await this.loadTasks();
  }

  async loadTasks(): Promise<void> {
    const response = await fetch('http://localhost:5097/api/Tasks');
    this.tasks = await response.json();
  }

  async addTask(): Promise<void> {
    if (!this.newTitle.trim()) return;

    const response = await fetch('http://localhost:5097/api/Tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: this.newTitle,
        description: this.newDescription
      })
    });

    const createdTask = await response.json();
    this.tasks.unshift(createdTask);

    this.newTitle = '';
    this.newDescription = '';
  }

  async deleteTask(id: number): Promise<void> {
    await fetch(`http://localhost:5097/api/Tasks/${id}`, {
      method: 'DELETE'
    });

    this.tasks = this.tasks.filter(t => t.id !== id);
  }

  async toggleTask(task: Task): Promise<void> {
    const updated = {
      title: task.title,
      description: task.description,
      isCompleted: !task.isCompleted
    };

    await fetch(`http://localhost:5097/api/Tasks/${task.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updated)
    });

    task.isCompleted = !task.isCompleted;
  }

  setFilter(filter: FilterType): void {
    this.currentFilter = filter;
  }

  get filteredTasks(): Task[] {
    if (this.currentFilter === 'active') {
      return this.tasks.filter(task => !task.isCompleted);
    }

    if (this.currentFilter === 'completed') {
      return this.tasks.filter(task => task.isCompleted);
    }

    return this.tasks;
  }

  startEdit(task: Task): void {
    this.editingTaskId = task.id;
    this.editTitle = task.title;
    this.editDescription = task.description;
  }

  cancelEdit(): void {
    this.editingTaskId = null;
    this.editTitle = '';
    this.editDescription = '';
  }

  async saveEdit(task: Task): Promise<void> {
    const updatedTask = {
      title: this.editTitle,
      description: this.editDescription,
      isCompleted: task.isCompleted
    };

    await fetch(`http://localhost:5097/api/Tasks/${task.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updatedTask)
    });

    task.title = this.editTitle;
    task.description = this.editDescription;

    this.cancelEdit();
  }
}