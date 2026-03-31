import { Link, Outlet, useNavigate } from 'react-router-dom';

import { clearAccessToken } from './features/auth/token';

export function App() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      <header className="border-b bg-white">
        <nav className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-4">
          <Link to="/" className="font-semibold text-slate-900">
            Dashboard
          </Link>
          <Link to="/status" className="text-slate-600 hover:text-slate-900">
            Open Tasks
          </Link>
          <button
            type="button"
            className="ml-auto rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            onClick={() => {
              clearAccessToken();
              navigate('/login', { replace: true });
            }}
          >
            Logout
          </button>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
