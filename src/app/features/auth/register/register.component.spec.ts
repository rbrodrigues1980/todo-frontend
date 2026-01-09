import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { RegisterComponent } from './register.component';
import { AuthService } from '../../../core/auth/auth.service';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let authService: jasmine.SpyObj<AuthService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    const authServiceSpy = jasmine.createSpyObj('AuthService', ['register']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      declarations: [RegisterComponent],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: AuthService, useValue: authServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty values', () => {
    expect(component.registerForm.get('name')?.value).toBe('');
    expect(component.registerForm.get('email')?.value).toBe('');
    expect(component.registerForm.get('password')?.value).toBe('');
  });

  it('should validate required fields', () => {
    component.registerForm.patchValue({
      name: '',
      email: '',
      password: ''
    });

    expect(component.registerForm.get('name')?.hasError('required')).toBe(true);
    expect(component.registerForm.get('email')?.hasError('required')).toBe(true);
    expect(component.registerForm.get('password')?.hasError('required')).toBe(true);
  });

  it('should validate email format', () => {
    component.registerForm.patchValue({
      email: 'invalid-email'
    });

    expect(component.registerForm.get('email')?.hasError('email')).toBe(true);
  });

  it('should validate minimum length for name', () => {
    component.registerForm.patchValue({
      name: 'A'
    });

    expect(component.registerForm.get('name')?.hasError('minlength')).toBe(true);
  });

  it('should validate minimum length for password', () => {
    component.registerForm.patchValue({
      password: '12345'
    });

    expect(component.registerForm.get('password')?.hasError('minlength')).toBe(true);
  });

  it('should submit form and navigate to login on success', (done) => {
    authService.register.and.returnValue(of({}));
    jasmine.clock().install();

    component.registerForm.patchValue({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123'
    });

    component.onSubmit();

    expect(authService.register).toHaveBeenCalled();
    expect(component.isLoading).toBe(true);

    jasmine.clock().tick(1500);
    expect(component.successMessage).toBe('Usuário cadastrado com sucesso');
    expect(router.navigate).toHaveBeenCalledWith(['/login']);

    jasmine.clock().uninstall();
    done();
  });

  it('should handle 409 error (email already exists)', () => {
    authService.register.and.returnValue(
      throwError(() => ({ status: 409 }))
    );

    component.registerForm.patchValue({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123'
    });

    component.onSubmit();

    expect(component.errorMessage).toBe('Este e-mail já está cadastrado');
    expect(component.isLoading).toBe(false);
  });

  it('should handle 400 error (invalid data)', () => {
    authService.register.and.returnValue(
      throwError(() => ({ status: 400 }))
    );

    component.registerForm.patchValue({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123'
    });

    component.onSubmit();

    expect(component.errorMessage).toBe('Dados inválidos. Verifique os campos preenchidos.');
    expect(component.isLoading).toBe(false);
  });

  it('should not submit if form is invalid', () => {
    component.registerForm.patchValue({
      name: '',
      email: '',
      password: ''
    });

    component.onSubmit();

    expect(authService.register).not.toHaveBeenCalled();
  });
});
