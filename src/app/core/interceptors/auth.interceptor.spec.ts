import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HTTP_INTERCEPTORS, HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthInterceptor } from './auth.interceptor';
import { AuthService } from '../auth/auth.service';
import { StorageService } from '../storage/storage.service';

describe('AuthInterceptor', () => {
  let httpMock: HttpTestingController;
  let http: HttpClient;
  let authService: jasmine.SpyObj<AuthService>;
  let router: jasmine.SpyObj<Router>;
  let storageService: StorageService;

  beforeEach(() => {
    const authServiceSpy = jasmine.createSpyObj('AuthService', ['getToken', 'logout']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        StorageService,
        { provide: AuthService, useValue: authServiceSpy },
        { provide: Router, useValue: routerSpy },
        {
          provide: HTTP_INTERCEPTORS,
          useClass: AuthInterceptor,
          multi: true
        }
      ]
    });

    httpMock = TestBed.inject(HttpTestingController);
    http = TestBed.inject(HttpClient);
    authService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    storageService = TestBed.inject(StorageService);
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should add Authorization header when token exists', () => {
    authService.getToken.and.returnValue('test-token-123');

    http.get('http://localhost:3000/tasks').subscribe();

    const req = httpMock.expectOne('http://localhost:3000/tasks');
    expect(req.request.headers.has('Authorization')).toBe(true);
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-token-123');
  });

  it('should not add Authorization header for auth endpoints', () => {
    authService.getToken.and.returnValue('test-token-123');

    http.post('http://localhost:3000/auth/login', {}).subscribe();

    const req = httpMock.expectOne('http://localhost:3000/auth/login');
    expect(req.request.headers.has('Authorization')).toBe(false);
  });

  it('should not add Authorization header when token does not exist', () => {
    authService.getToken.and.returnValue(null);

    http.get('http://localhost:3000/tasks').subscribe();

    const req = httpMock.expectOne('http://localhost:3000/tasks');
    expect(req.request.headers.has('Authorization')).toBe(false);
  });

  it('should logout and navigate to login on 401 error', () => {
    authService.getToken.and.returnValue('test-token-123');

    http.get('http://localhost:3000/tasks').subscribe({
      error: () => {}
    });

    const req = httpMock.expectOne('http://localhost:3000/tasks');
    req.flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(authService.logout).toHaveBeenCalled();
  });

  it('should not logout on non-401 errors', () => {
    authService.getToken.and.returnValue('test-token-123');

    http.get('http://localhost:3000/tasks').subscribe({
      error: () => {}
    });

    const req = httpMock.expectOne('http://localhost:3000/tasks');
    req.flush({}, { status: 404, statusText: 'Not Found' });

    expect(authService.logout).not.toHaveBeenCalled();
  });
});
