import { createBrowserRouter } from 'react-router-dom';

import { App } from './App';
import { RequireAuth } from './components/RequireAuth';
import { ContentTaskDetailPage } from './pages/ContentTaskDetailPage';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { StatusPage } from './pages/StatusPage';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: (
      <RequireAuth>
        <App />
      </RequireAuth>
    ),
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: 'status',
        element: <StatusPage />,
      },
      {
        path: 'content-tasks/:id',
        element: <ContentTaskDetailPage />,
      },
    ],
  },
]);
