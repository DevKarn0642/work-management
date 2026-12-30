import { ReloadOutlined } from '@ant-design/icons';
import { Button, Flex, Result, Spin } from 'antd';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../AuthContext.jsx';

export function RequireAuth({ children }) {
  const { status, error, retry } = useAuth();
  const location = useLocation();

  if (status === 'ready') return children;
  if (status === 'guest') return <Navigate to="/login" replace state={{ from: location }} />;
  return (
    <Flex align="center" justify="center" style={{ minHeight: '100dvh' }}>
      {status === 'loading' ? (
        <Spin size="large" />
      ) : (
        <Result
          status="error"
          title={error.message}
          extra={<Button icon={<ReloadOutlined />} onClick={retry}>ลองใหม่</Button>}
        />
      )}
    </Flex>
  );
}
