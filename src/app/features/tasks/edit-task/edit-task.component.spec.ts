import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { of, throwError } from 'rxjs';
import { EditTaskComponent } from './edit-task.component';
import { TasksApiService } from '../tasks-api.service';
import { Task } from '../../../shared/models/task.model';

describe('EditTaskComponent', () => {
  let component: EditTaskComponent;
  let fixture: ComponentFixture<EditTaskComponent>;
  let tasksApiService: jasmine.SpyObj<TasksApiService>;
  let router: jasmine.SpyObj<Router>;
  let route: ActivatedRoute;

  const mockTask: Task = {
    id: '1',
    description: 'Test task',
    priority: 'Alta',
    done: false,
    createdAt: '2024-01-01T00:00:00.000Z'
  };

  beforeEach(async () => {
    const tasksApiServiceSpy = jasmine.createSpyObj('TasksApiService', ['getById', 'update']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate', 'getCurrentNavigation']);

    await TestBed.configureTestingModule({
      declarations: [EditTaskComponent],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: TasksApiService, useValue: tasksApiServiceSpy },
        { provide: Router, useValue: routerSpy },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: (key: string) => '1'
              }
            }
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EditTaskComponent);
    component = fixture.componentInstance;
    tasksApiService = TestBed.inject(TasksApiService) as jasmine.SpyObj<TasksApiService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    route = TestBed.inject(ActivatedRoute);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load task from backend when state is not available', () => {
    tasksApiService.getById.and.returnValue(of(mockTask));

    fixture.detectChanges();

    expect(tasksApiService.getById).toHaveBeenCalledWith('1');
    expect(component.editTaskForm.get('description')?.value).toBe('Test task');
    expect(component.editTaskForm.get('priority')?.value).toBe('Alta');
  });

  it('should update task and navigate to tasks on success', () => {
    tasksApiService.getById.and.returnValue(of(mockTask));
    const updatedTask: Task = {
      ...mockTask,
      description: 'Updated task',
      priority: 'Média'
    };
    tasksApiService.update.and.returnValue(of(updatedTask));

    fixture.detectChanges();

    component.editTaskForm.patchValue({
      description: 'Updated task',
      priority: 'Média'
    });

    component.onSubmit();

    expect(tasksApiService.update).toHaveBeenCalledWith('1', {
      description: 'Updated task',
      priority: 'Média'
    });
    expect(router.navigate).toHaveBeenCalledWith(['/tasks']);
  });

  it('should handle 404 error when loading task', () => {
    tasksApiService.getById.and.returnValue(
      throwError(() => ({ status: 404 }))
    );

    fixture.detectChanges();

    expect(component.errorMessage).toBe('Tarefa não encontrada ou você não tem permissão para editá-la.');
  });

  it('should handle 401 error when updating task', () => {
    tasksApiService.getById.and.returnValue(of(mockTask));
    tasksApiService.update.and.returnValue(
      throwError(() => ({ status: 401 }))
    );

    fixture.detectChanges();

    component.editTaskForm.patchValue({
      description: 'Updated task',
      priority: 'Média'
    });

    component.onSubmit();

    expect(component.errorMessage).toBe('Sessão expirada. Faça login novamente.');
  });

  it('should cancel and navigate to tasks', () => {
    component.cancel();

    expect(router.navigate).toHaveBeenCalledWith(['/tasks']);
  });

  it('should not submit if form is invalid', () => {
    tasksApiService.getById.and.returnValue(of(mockTask));

    fixture.detectChanges();

    component.editTaskForm.patchValue({
      description: '',
      priority: ''
    });

    component.onSubmit();

    expect(tasksApiService.update).not.toHaveBeenCalled();
  });
});
