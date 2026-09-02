export interface AdminUser {
  id: string;
  username: string;
  name: string;
  role: 'admin';
}

export interface AuthResponse {
  user: AdminUser | null;
  error: string | null;
}
