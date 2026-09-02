/**
 * DEVELOPMENT ONLY - MOCK CREDENTIALS
 * 
 * TODO [PRODUCTION_AUTH_REQUIRED]: In production, authentication MUST use a secure identity provider 
 * (such as Firebase Auth, Azure AD, Auth0, or a custom secure backend). 
 * Passwords must NEVER be stored, hardcoded, or validated in frontend code.
 * 
 * TODO [SESSION_EXPIRATION]: Add robust session expiration support in the future (both frontend and backend).
 */
export const MOCK_ADMIN_USER = {
  id: 'admin-001',
  username: 'admin',
  name: 'Portal Administrator',
  role: 'admin' as const,
};
