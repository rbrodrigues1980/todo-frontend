import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { CreateTaskComponent } from './create-task.component';
import { TasksApiService } from '../tasks-api.service';
import { Task } from '../../../shared/models/task.model';

describe('CreateTaskComponent', () => {
  let component: CreateTaskComponent;
  let fixture: ComponentFixture<CreateTaskComponent>;
  let tasksApiService: jasmine.SpyObj<TasksApiService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    const tasksApiServiceSpy = jasmine.createSpyObj('TasksApiService', ['create']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      declarations: [CreateTaskComponent],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: TasksApiService, useValue: tasksApiServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CreateTaskComponent);
    component = fixture.componentInstance;
    tasksApiService = TestBed.inject(TasksApiService) as jasmine.SpyObj<TasksApiService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with default values', () => {
    expect(component.createTaskForm.get('description')?.value).toBe('');
    expect(component.createTaskForm.get('priority')?.value).toBe('Média');
  });

  it('should validate required fields', () => {
    component.createTaskForm.patchValue({
      description: '',
      priority: ''
    });

    expect(component.createTaskForm.get('description')?.hasError('required')).toBe(true);
    expect(component.createTaskForm.get('priority')?.hasError('required')).toBe(true);
  });

  it('should validate minimum length for description', () => {
    component.createTaskForm.patchValue({
      description: 'AB'
    });

    expect(component.createTaskForm.get('description')?.hasError('minlength')).toBe(true);
  });

  it('should submit form and navigate to tasks on success', () => {
    const mockTask: Task = {
      id: '1',
      description: 'New task',
      priority: 'Alta',
      done: false,
      createdAt: '2024-01-01T00:00:00.000Z'
    };

    tasksApiService.create.and.returnValue(of(mockTask));

    component.createTaskForm.patchValue({
      description: 'New task',
      priority: 'Alta'
    });

    component.onSubmit();

    expect(tasksApiService.create).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/tasks']);
  });

  it('should handle 401 error', () => {
    tasksApiService.create.and.returnValue(
      throwError(() => ({ status: 401 }))
    );

    component.createTaskForm.patchValue({
      description: 'New task',
      priority: 'Alta'
    });

    component.onSubmit();

    expect(component.errorMessage).toBe('Sessão expirada. Faça login novamente.');
    expect(component.isLoading).toBe(false);
  });

  it('should handle 400 error', () => {
    tasksApiService.create.and.returnValue(
      throwError(() => ({ status: 400, error: { message: 'Invalid data' } }))
    );

    component.createTaskForm.patchValue({
      description: 'New task',
      priority: 'Alta'
    });

    component.onSubmit();

    expect(component.errorMessage).toBe('Invalid data');
    expect(component.isLoading).toBe(false);
  });

  it('should cancel and navigate to tasks', () => {
    component.cancel();

    expect(router.navigate).toHaveBeenCalledWith(['/tasks']);
  });

  it('should not submit if form is invalid', () => {
    component.createTaskForm.patchValue({
      description: '',
      priority: ''
    });

    component.onSubmit();

    expect(tasksApiService.create).not.toHaveBeenCalled();
  });
});
