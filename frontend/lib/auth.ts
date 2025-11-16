import api from './api';
import { LoginRequest, LoginResponse, SignupRequest, User } from './types';

export const auth = {
  // Login user
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    // Step 1: Get JWT tokens from Django
    const tokenResponse = await api.post<{ access: string; refresh: string }>('/auth/token/', credentials);
    const { access, refresh } = tokenResponse.data;
    
    // Store tokens first
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    
    // Step 2: Fetch user profile using the access token
    const userResponse = await api.get<User>('/users/users/me/');
    const user = userResponse.data;
    
    // Store user data
    localStorage.setItem('user', JSON.stringify(user));
    
    return { access, refresh, user };
  },

  // Signup new user
  async signup(userData: SignupRequest): Promise<LoginResponse> {
    // Step 1: Create user account
    const signupResponse = await api.post<User>('/users/users/', userData);
    const user = signupResponse.data;
    
    // Step 2: Login to get tokens
    const tokenResponse = await api.post<{ access: string; refresh: string }>('/auth/token/', {
      username: userData.username,
      password: userData.password,
    });
    const { access, refresh } = tokenResponse.data;
    
    // Store tokens and user data
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    localStorage.setItem('user', JSON.stringify(user));
    
    return { access, refresh, user };
  },

  // Logout user
  logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  },

  // Get current user from localStorage
  getCurrentUser(): User | null {
    if (typeof window === 'undefined') return null;
    
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  // Check if user is authenticated
  isAuthenticated(): boolean {
    if (typeof window === 'undefined') return false;
    return !!localStorage.getItem('access_token');
  },

  // Get access token
  getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('access_token');
  },

  // Refresh user data
  async refreshUser(): Promise<User> {
    const response = await api.get<User>('/users/users/me/');
    localStorage.setItem('user', JSON.stringify(response.data));
    return response.data;
  },
};
