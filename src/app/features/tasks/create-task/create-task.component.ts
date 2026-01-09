import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TasksApiService } from '../tasks-api.service';

@Component({
  selector: 'app-create-task',
  templateUrl: './create-task.component.html'
})
export class CreateTaskComponent {
  createTaskForm: FormGroup;
  errorMessage: string = '';
  isLoading: boolean = false;

  priorities: { value: 'Alta' | 'Média' | 'Baixa'; label: string }[] = [
    { value: 'Alta', label: 'Alta' },
    { value: 'Média', label: 'Média' },
    { value: 'Baixa', label: 'Baixa' }
  ];

  constructor(
    private fb: FormBuilder,
    private tasksApiService: TasksApiService,
    private router: Router
  ) {
    this.createTaskForm = this.fb.group({
      description: ['', [Validators.required, Validators.minLength(3)]],
      priority: ['Média', [Validators.required]]
    });
  }

  onSubmit(): void {
    if (this.createTaskForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const dto = this.createTaskForm.value;

    this.tasksApiService.create(dto).subscribe({
      next: () => {
        this.router.navigate(['/tasks']);
      },
      error: (error) => {
        this.isLoading = false;
        
        if (error.status === 401) {
          this.errorMessage = 'Sessão expirada. Faça login novamente.';
        } else if (error.status === 400) {
          this.errorMessage = error.error?.message || 'Dados inválidos. Verifique os campos preenchidos.';
        } else if (error.status === 0) {
          this.errorMessage = 'Erro de conexão. Verifique se o servidor está rodando.';
        } else {
          const errorMsg = error.error?.message || error.message || 'Erro desconhecido';
          this.errorMessage = `Erro ao criar tarefa: ${errorMsg}`;
        }
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/tasks']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.createTaskForm.controls).forEach(key => {
      const control = this.createTaskForm.get(key);
      control?.markAsTouched();
    });
  }

  get description() {
    return this.createTaskForm.get('description');
  }

  get priority() {
    return this.createTaskForm.get('priority');
  }
}
