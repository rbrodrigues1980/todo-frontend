import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { StorageService } from '../storage/storage.service';
import { environment } from '../../../environments/environment';
import { RegisterRequest } from '../../shared/models/register-request.model';
import { LoginRequest } from '../../shared/models/login-request.model';
import { LoginResponse } from '../../shared/models/login-response.model';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let storageService: StorageService;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AuthService,
        StorageService,
        { provide: Router, useValue: routerSpy }
      ]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    storageService = TestBed.inject(StorageService);
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('register', () => {
    it('should register a new user', () => {
      const registerRequest: RegisterRequest = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
      };

      service.register(registerRequest).subscribe(response => {
        expect(response).toBeTruthy();
      });

      const req = httpMock.expectOne(`${environment.apiBaseUrl}/auth/register`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(registerRequest);
      req.flush({});
    });
  });

  describe('login', () => {
    it('should login and store token', () => {
      const loginRequest: LoginRequest = {
        email: 'test@example.com',
        password: 'password123'
      };

      const loginResponse: LoginResponse = {
        accessToken: 'test-token-123',
        tokenType: 'Bearer',
        expiresIn: 3600
      };

      spyOn(storageService, 'setToken');

      service.login(loginRequest).subscribe(response => {
        expect(response).toEqual(loginResponse);
        expect(storageService.setToken).toHaveBeenCalledWith('test-token-123');
      });

      const req = httpMock.expectOne(`${environment.apiBaseUrl}/auth/login`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(loginRequest);
      req.flush(loginResponse);
    });
  });

  describe('logout', () => {
    it('should remove token and navigate to login', () => {
      localStorage.setItem('accessToken', 'test-token');
      spyOn(storageService, 'removeToken');

      service.logout();

      expect(storageService.removeToken).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when token exists', () => {
      localStorage.setItem('accessToken', 'test-token');
      expect(service.isAuthenticated()).toBe(true);
    });

    it('should return false when token does not exist', () => {
      expect(service.isAuthenticated()).toBe(false);
    });
  });

  describe('getToken', () => {
    it('should return token when it exists', () => {
      localStorage.setItem('accessToken', 'test-token');
      expect(service.getToken()).toBe('test-token');
    });

    it('should return null when token does not exist', () => {
      expect(service.getToken()).toBeNull();
    });
  });
});
