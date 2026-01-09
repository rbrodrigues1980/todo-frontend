import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PendingTasksResponse, Task } from '../../shared/models/task.model';
import { CreateTaskRequest } from '../../shared/models/create-task-request.model';
import { UpdateTaskRequest } from '../../shared/models/update-task-request.model';

@Injectable({
  providedIn: 'root'
})
export class TasksApiService {
  private readonly apiUrl = `${environment.apiBaseUrl}/tasks`;

  constructor(private http: HttpClient) {}

  getPending(): Observable<PendingTasksResponse> {
    return this.http.get<PendingTasksResponse>(`${this.apiUrl}/pending`);
  }

  getById(taskId: string): Observable<Task> {
    return this.http.get<Task>(`${this.apiUrl}/${taskId}`);
  }

  create(dto: CreateTaskRequest): Observable<Task> {
    return this.http.post<Task>(this.apiUrl, dto);
  }

  update(taskId: string, dto: UpdateTaskRequest): Observable<Task> {
    return this.http.put<Task>(`${this.apiUrl}/${taskId}`, dto);
  }

  markAsDone(taskId: string): Observable<Task> {
    return this.http.patch<Task>(`${this.apiUrl}/${taskId}/done`, {});
  }
}
