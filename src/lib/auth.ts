import { cookies } from 'next/headers';
import type { User, UserRole } from './types';
import { users } from './mock-data';

// In a real app, this would involve session validation, database lookups, etc.
// This function is being deprecated in favor of Firebase Auth.
export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = cookies();
  const role = cookieStore.get('user-role')?.value as UserRole | undefined;

  // Default to student if no cookie is set, or find the user by role
  const selectedRole = role || 'student';
  return users.find(u => u.role === selectedRole) || users[1];
}
