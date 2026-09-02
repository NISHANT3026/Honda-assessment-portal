import { AdminUser, AuthResponse } from './types';
import { MOCK_ADMIN_USER } from './mockCredentials';

const SESSION_KEY = 'honda_assessment_admin_session';

export class AuthService {
  /**
   * Simulates an authentication request
   * TODO [PRODUCTION_AUTH_REQUIRED]: Replace this with actual backend API call.
   */
  static async login(username: string, password: string): Promise<AuthResponse> {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    if (!username || !password) {
      return { user: null, error: 'Username and password are required.' };
    }

    // MOCK LOGIN: Accept any credentials matching 'admin' for demo purposes.
    if (username === 'admin') {
      const user = MOCK_ADMIN_USER;
      this.setSession(user);
      return { user, error: null };
    }

    return { user: null, error: 'Invalid username or password.' };
  }

  static logout(): void {
    sessionStorage.removeItem(SESSION_KEY);
  }

  static getCurrentUser(): AdminUser | null {
    try {
      const stored = sessionStorage.getItem(SESSION_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }

  private static setSession(user: AdminUser): void {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }
}
