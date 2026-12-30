import { createContext, use, useEffect, useState, useSyncExternalStore } from 'react';
import { tokenStore } from '@/shared/api/token.js';
import { authApi } from './api/auth.api.js';

const AuthContext = createContext(null);

export const useAuth = () => use(AuthContext);

// status: 'guest' | 'loading' | 'ready' | 'error'
export function AuthProvider({ children }) {
  const token = useSyncExternalStore(tokenStore.subscribe, tokenStore.get);
  // จำว่า user มาจาก token ไหน ถ้า token เปลี่ยนจะไม่แสดงข้อมูลของคนเดิม
  const [session, setSession] = useState({ token: null, user: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const current = session.token === token ? session : null;
  const user = (token && current?.user) || null;

  useEffect(() => {
    if (!token || user) return undefined;
    const controller = new AbortController();
    authApi
      .me(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setSession({ token, user: data, error: null });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setSession({ token, user: null, error });
      });
    return () => controller.abort();
  }, [token, user, attempt]);

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    setSession({ ...data, error: null });
    tokenStore.set(data.token);
  };

  const logout = () => tokenStore.set(null);

  // ใช้เมื่อผู้ใช้แก้ข้อมูลของตัวเอง ให้ชื่อบนหน้าจอเปลี่ยนตาม
  const setUser = (next) => setSession((prev) => ({ ...prev, user: next }));

  const retry = () => {
    setSession({ token: null, user: null, error: null });
    setAttempt((n) => n + 1);
  };

  const error = current?.error ?? null;
  const status = !token ? 'guest' : user ? 'ready' : error ? 'error' : 'loading';

  return (
    <AuthContext value={{ status, user, error, login, logout, setUser, retry }}>
      {children}
    </AuthContext>
  );
}
