import { useAuth } from '@/modules/auth';
import { AppLayout } from '@/shared/layout/AppLayout.jsx';
import { modules } from './modules.js';

export function Shell() {
  const { user, logout } = useAuth();
  const nav = modules.filter(({ role }) => !role || role === user.role).map((module) => module.nav);
  return <AppLayout nav={nav} user={user} onLogout={logout} />;
}
