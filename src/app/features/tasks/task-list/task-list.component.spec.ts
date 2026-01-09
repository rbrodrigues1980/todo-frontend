import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError, Subject } from 'rxjs';
import { TaskListComponent } from './task-list.component';
import { TasksApiService } from '../tasks-api.service';
import { PriorityBadgeComponent } from '../../../shared/components/priority-badge/priority-badge.component';
import { Task } from '../../../shared/models/task.model';
import { PendingTasksResponse } from '../../../shared/models/task.model';

describe('TaskListComponent', () => {
  let component: TaskListComponent;
  let fixture: ComponentFixture<TaskListComponent>;
  let tasksApiService: jasmine.SpyObj<TasksApiService>;
  let router: jasmine.SpyObj<Router>;

  const mockTasks: Task[] = [
    {
      id: '1',
      description: 'Task 1',
      priority: 'Alta',
      done: false,
      createdAt: '2024-01-01T00:00:00.000Z'
    },
    {
      id: '2',
      description: 'Task 2',
      priority: 'Média',
      done: false,
      createdAt: '2024-01-01T00:00:00.000Z'
    }
  ];

  beforeEach(async () => {
    const tasksApiServiceSpy = jasmine.createSpyObj('TasksApiService', ['getPending', 'markAsDone']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      declarations: [TaskListComponent, PriorityBadgeComponent],
      providers: [
        { provide: TasksApiService, useValue: tasksApiServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskListComponent);
    component = fixture.componentInstance;
    tasksApiService = TestBed.inject(TasksApiService) as jasmine.SpyObj<TasksApiService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load pending tasks on init', () => {
    const mockResponse: PendingTasksResponse = {
      items: mockTasks,
      count: 2
    };

    tasksApiService.getPending.and.returnValue(of(mockResponse));

    fixture.detectChanges();

    expect(tasksApiService.getPending).toHaveBeenCalled();
    expect(component.tasks).toEqual(mockTasks);
    expect(component.isLoading).toBe(false);
  });

  it('should handle empty task list', () => {
    const mockResponse: PendingTasksResponse = {
      items: [],
      count: 0
    };

    tasksApiService.getPending.and.returnValue(of(mockResponse));

    fixture.detectChanges();

    expect(component.tasks).toEqual([]);
  });

  it('should mark task as done and reload list', () => {
    const mockResponse: PendingTasksResponse = {
      items: mockTasks,
      count: 2
    };

    const updatedTask: Task = {
      ...mockTasks[0],
      done: true
    };

    tasksApiService.getPending.and.returnValue(of(mockResponse));
    tasksApiService.markAsDone.and.returnValue(of(updatedTask));

    fixture.detectChanges();

    component.markAsDone('1');

    expect(tasksApiService.markAsDone).toHaveBeenCalledWith('1');
    expect(tasksApiService.getPending).toHaveBeenCalledTimes(2); // Once on init, once after markAsDone
  });

  it('should handle 401 error when loading tasks', () => {
    tasksApiService.getPending.and.returnValue(
      throwError(() => ({ status: 401 }))
    );

    fixture.detectChanges();

    expect(component.errorMessage).toBe('Sessão expirada. Faça login novamente.');
    expect(component.isLoading).toBe(false);
  });

  it('should handle 404 error when marking task as done', () => {
    const mockResponse: PendingTasksResponse = {
      items: mockTasks,
      count: 2
    };

    tasksApiService.getPending.and.returnValue(of(mockResponse));
    tasksApiService.markAsDone.and.returnValue(
      throwError(() => ({ status: 404 }))
    );

    fixture.detectChanges();

    component.markAsDone('1');

    expect(component.errorMessage).toBe('Tarefa não encontrada ou você não tem permissão para concluí-la.');
    expect(component.completingTaskId).toBeNull();
  });

  it('should prevent multiple clicks on same task', () => {
    const mockResponse: PendingTasksResponse = {
      items: mockTasks,
      count: 2
    };

    const markAsDoneSubject = new Subject<Task>();
    tasksApiService.getPending.and.returnValue(of(mockResponse));
    tasksApiService.markAsDone.and.returnValue(markAsDoneSubject.asObservable());

    fixture.detectChanges();

    component.markAsDone('1');
    expect(tasksApiService.markAsDone).toHaveBeenCalledTimes(1);
    expect(component.completingTaskId).toBe('1');

    component.markAsDone('1');
    expect(tasksApiService.markAsDone).toHaveBeenCalledTimes(1);

    markAsDoneSubject.next({} as Task);
    markAsDoneSubject.complete();
  });

  it('should navigate to edit task', () => {
    const task: Task = mockTasks[0];

    component.editTask(task);

    expect(router.navigate).toHaveBeenCalledWith(['/tasks/edit', task.id], {
      state: { task: task }
    });
  });
});
