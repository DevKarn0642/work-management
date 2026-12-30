import { Result } from 'antd';
import { Outlet } from 'react-router';
import { useAuth } from '../AuthContext.jsx';

// ซ่อนหน้าจอเท่านั้น สิทธิ์จริงตรวจที่ server
export function RequireRole({ role }) {
  const { user } = useAuth();
  return user.role === role ? <Outlet /> : <Result status="403" title="ไม่มีสิทธิ์เข้าหน้านี้" />;
}
