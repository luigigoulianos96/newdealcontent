import type { UserRole } from '@newdeal/shared';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
}
