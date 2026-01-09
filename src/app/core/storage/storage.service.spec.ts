import { TestBed } from '@angular/core/testing';
import { StorageService } from './storage.service';

describe('StorageService', () => {
  let service: StorageService;
  const TOKEN_KEY = 'accessToken';
  const TEST_TOKEN = 'test-token-123';

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StorageService);
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set token in localStorage', () => {
    service.setToken(TEST_TOKEN);
    expect(localStorage.getItem(TOKEN_KEY)).toBe(TEST_TOKEN);
  });

  it('should get token from localStorage', () => {
    localStorage.setItem(TOKEN_KEY, TEST_TOKEN);
    expect(service.getToken()).toBe(TEST_TOKEN);
  });

  it('should return null when token does not exist', () => {
    expect(service.getToken()).toBeNull();
  });

  it('should remove token from localStorage', () => {
    localStorage.setItem(TOKEN_KEY, TEST_TOKEN);
    service.removeToken();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('should return true when token exists', () => {
    localStorage.setItem(TOKEN_KEY, TEST_TOKEN);
    expect(service.hasToken()).toBe(true);
  });

  it('should return false when token does not exist', () => {
    expect(service.hasToken()).toBe(false);
  });
});
