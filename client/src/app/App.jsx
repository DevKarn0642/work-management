import { App as AntApp, ConfigProvider } from 'antd';
import thTH from 'antd/locale/th_TH';
import { RouterProvider } from 'react-router/dom';
import { AuthProvider } from '@/modules/auth';
import { router } from './router.jsx';
import { theme } from './theme.js';

export function App() {
  return (
    <ConfigProvider locale={thTH} theme={theme}>
      <AntApp>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </AntApp>
    </ConfigProvider>
  );
}
