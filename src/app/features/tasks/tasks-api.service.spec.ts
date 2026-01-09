import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TasksApiService } from './tasks-api.service';
import { environment } from '../../../environments/environment';
import { Task } from '../../shared/models/task.model';
import { PendingTasksResponse } from '../../shared/models/task.model';
import { CreateTaskRequest } from '../../shared/models/create-task-request.model';
import { UpdateTaskRequest } from '../../shared/models/update-task-request.model';

describe('TasksApiService', () => {
  let service: TasksApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TasksApiService]
    });

    service = TestBed.inject(TasksApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getPending', () => {
    it('should fetch pending tasks', () => {
      const mockResponse: PendingTasksResponse = {
        items: [
          {
            id: '1',
            description: 'Test task',
            priority: 'Alta',
            done: false,
            createdAt: '2024-01-01T00:00:00.000Z'
          }
        ],
        count: 1
      };

      service.getPending().subscribe(response => {
        expect(response).toEqual(mockResponse);
        expect(response.items.length).toBe(1);
      });

      const req = httpMock.expectOne(`${environment.apiBaseUrl}/tasks/pending`);
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });
  });

  describe('getById', () => {
    it('should fetch task by id', () => {
      const mockTask: Task = {
        id: '1',
        description: 'Test task',
        priority: 'Alta',
        done: false,
        createdAt: '2024-01-01T00:00:00.000Z'
      };

      service.getById('1').subscribe(task => {
        expect(task).toEqual(mockTask);
      });

      const req = httpMock.expectOne(`${environment.apiBaseUrl}/tasks/1`);
      expect(req.request.method).toBe('GET');
      req.flush(mockTask);
    });
  });

  describe('create', () => {
    it('should create a new task', () => {
      const createRequest: CreateTaskRequest = {
        description: 'New task',
        priority: 'Média'
      };

      const mockTask: Task = {
        id: '2',
        description: 'New task',
        priority: 'Média',
        done: false,
        createdAt: '2024-01-01T00:00:00.000Z'
      };

      service.create(createRequest).subscribe(task => {
        expect(task).toEqual(mockTask);
      });

      const req = httpMock.expectOne(`${environment.apiBaseUrl}/tasks`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(createRequest);
      req.flush(mockTask);
    });
  });

  describe('update', () => {
    it('should update a task', () => {
      const updateRequest: UpdateTaskRequest = {
        description: 'Updated task',
        priority: 'Baixa'
      };

      const mockTask: Task = {
        id: '1',
        description: 'Updated task',
        priority: 'Baixa',
        done: false,
        createdAt: '2024-01-01T00:00:00.000Z'
      };

      service.update('1', updateRequest).subscribe(task => {
        expect(task).toEqual(mockTask);
      });

      const req = httpMock.expectOne(`${environment.apiBaseUrl}/tasks/1`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updateRequest);
      req.flush(mockTask);
    });
  });

  describe('markAsDone', () => {
    it('should mark task as done', () => {
      const mockTask: Task = {
        id: '1',
        description: 'Test task',
        priority: 'Alta',
        done: true,
        createdAt: '2024-01-01T00:00:00.000Z'
      };

      service.markAsDone('1').subscribe(task => {
        expect(task).toEqual(mockTask);
        expect(task.done).toBe(true);
      });

      const req = httpMock.expectOne(`${environment.apiBaseUrl}/tasks/1/done`);
      expect(req.request.method).toBe('PATCH');
      req.flush(mockTask);
    });
  });
});
