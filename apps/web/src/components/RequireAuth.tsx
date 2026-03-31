import type { PropsWithChildren } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import { getAccessToken } from '../features/auth/token';

export function RequireAuth({ children }: PropsWithChildren) {
  const location = useLocation();
  const token = getAccessToken();

  if (!token) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}
