import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { TasksApiService } from '../tasks-api.service';
import { Task } from '../../../shared/models/task.model';

@Component({
  selector: 'app-edit-task',
  templateUrl: './edit-task.component.html'
})
export class EditTaskComponent implements OnInit {
  editTaskForm: FormGroup;
  errorMessage: string = '';
  isLoading: boolean = false;
  isLoadingTask: boolean = false;
  taskId: string = '';

  priorities: { value: 'Alta' | 'Média' | 'Baixa'; label: string }[] = [
    { value: 'Alta', label: 'Alta' },
    { value: 'Média', label: 'Média' },
    { value: 'Baixa', label: 'Baixa' }
  ];

  constructor(
    private fb: FormBuilder,
    private tasksApiService: TasksApiService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.editTaskForm = this.fb.group({
      description: ['', [Validators.required, Validators.minLength(3)]],
      priority: ['Média', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.taskId = this.route.snapshot.paramMap.get('id') || '';
    
    if (!this.taskId) {
      this.router.navigate(['/tasks']);
      return;
    }

    const taskFromState = (history.state && history.state.task) as Task | undefined;

    if (taskFromState && taskFromState.id === this.taskId) {
      this.editTaskForm.patchValue({
        description: taskFromState.description,
        priority: taskFromState.priority
      });
    } else {
      this.loadTask();
    }
  }

  loadTask(): void {
    this.isLoadingTask = true;
    this.errorMessage = '';

    this.tasksApiService.getById(this.taskId).subscribe({
      next: (task) => {
        this.editTaskForm.patchValue({
          description: task.description,
          priority: task.priority
        });
        this.isLoadingTask = false;
      },
      error: (error) => {
        this.isLoadingTask = false;
        
        if (error.status === 401) {
          this.errorMessage = 'Sessão expirada. Faça login novamente.';
        } else if (error.status === 404) {
          this.errorMessage = 'Tarefa não encontrada ou você não tem permissão para editá-la.';
          setTimeout(() => {
            this.router.navigate(['/tasks']);
          }, 2000);
        } else if (error.status === 0) {
          this.errorMessage = 'Erro de conexão. Verifique se o servidor está rodando.';
        } else {
          const errorMsg = error.error?.message || error.message || 'Erro desconhecido';
          this.errorMessage = `Erro ao carregar tarefa: ${errorMsg}`;
        }
      }
    });
  }

  onSubmit(): void {
    if (this.editTaskForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const dto = this.editTaskForm.value;

    this.tasksApiService.update(this.taskId, dto).subscribe({
      next: () => {
        this.router.navigate(['/tasks']);
      },
      error: (error) => {
        this.isLoading = false;
        
        if (error.status === 401) {
          this.errorMessage = 'Sessão expirada. Faça login novamente.';
        } else if (error.status === 400) {
          this.errorMessage = error.error?.message || 'Dados inválidos. Verifique os campos preenchidos.';
        } else if (error.status === 404) {
          this.errorMessage = 'Tarefa não encontrada.';
        } else if (error.status === 0) {
          this.errorMessage = 'Erro de conexão. Verifique se o servidor está rodando.';
        } else {
          const errorMsg = error.error?.message || error.message || 'Erro desconhecido';
          this.errorMessage = `Erro ao atualizar tarefa: ${errorMsg}`;
        }
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/tasks']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.editTaskForm.controls).forEach(key => {
      const control = this.editTaskForm.get(key);
      control?.markAsTouched();
    });
  }

  get description() {
    return this.editTaskForm.get('description');
  }

  get priority() {
    return this.editTaskForm.get('priority');
  }
}
