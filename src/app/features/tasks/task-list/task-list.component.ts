import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TasksApiService } from '../tasks-api.service';
import { Task } from '../../../shared/models/task.model';

@Component({
  selector: 'app-task-list',
  templateUrl: './task-list.component.html'
})
export class TaskListComponent implements OnInit {
  tasks: Task[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';
  completingTaskId: string | null = null;

  constructor(
    private tasksApiService: TasksApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadPendingTasks();
  }

  loadPendingTasks(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.tasksApiService.getPending().subscribe({
      next: (response) => {
        this.tasks = response.items || [];
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        if (error.status === 401) {
          this.errorMessage = 'Sessão expirada. Faça login novamente.';
        } else {
          this.errorMessage = 'Erro ao carregar tarefas. Tente novamente.';
        }
      }
    });
  }

  markAsDone(taskId: string): void {
    if (this.completingTaskId === taskId) {
      return;
    }

    this.errorMessage = '';
    this.completingTaskId = taskId;
    
    this.tasksApiService.markAsDone(taskId).subscribe({
      next: () => {
        this.completingTaskId = null;
        this.loadPendingTasks();
      },
      error: (error) => {
        this.completingTaskId = null;
        
        if (error.status === 401) {
          this.errorMessage = 'Sessão expirada. Faça login novamente.';
        } else if (error.status === 404) {
          this.errorMessage = 'Tarefa não encontrada ou você não tem permissão para concluí-la.';
        } else if (error.status === 403) {
          this.errorMessage = 'Você não tem permissão para concluir esta tarefa.';
        } else if (error.status === 0) {
          this.errorMessage = 'Erro de conexão. Verifique se o servidor está rodando.';
        } else if (error.status >= 500) {
          this.errorMessage = 'Erro no servidor. Tente novamente mais tarde.';
        } else {
          const errorMsg = error.error?.message || error.error?.error || error.message || 'Erro desconhecido';
          this.errorMessage = `Erro ao concluir tarefa: ${errorMsg}`;
        }
      }
    });
  }

  isCompleting(taskId: string): boolean {
    return this.completingTaskId === taskId;
  }

  editTask(task: Task): void {
    this.router.navigate(['/tasks/edit', task.id], {
      state: { task: task }
    });
  }
}
