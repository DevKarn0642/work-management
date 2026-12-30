import { useState } from 'react';
import { LockOutlined, LoginOutlined, MailOutlined, ScheduleOutlined } from '@ant-design/icons';
import { Alert, Button, Form, Input, Typography } from 'antd';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../AuthContext.jsx';
import { TaskFlowScene } from '../components/TaskFlowScene.jsx';
import styles from './LoginPage.module.css';

export function LoginPage() {
  const { status, login } = useAuth();
  const { state } = useLocation();
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // กลับไปหน้าที่ตั้งใจเปิดก่อนถูกพามาล็อกอิน
  if (status !== 'guest') return <Navigate to={state?.from ?? '/'} replace />;

  const handleFinish = async (values) => {
    setSubmitting(true);
    setError(null);
    try {
      await login(values);
    } catch (err) {
      setError(err);
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.scenePanel}>
        <TaskFlowScene className={styles.scene} />
      </div>

      <main className={styles.formPanel}>
        <div className={styles.form}>
          <ScheduleOutlined aria-hidden className={styles.logo} />
          <Typography.Title level={1} className={styles.title}>
            เข้าสู่ระบบ
          </Typography.Title>

          <Form size="large" onFinish={handleFinish} requiredMark={false}>
            {error && <Alert type="error" showIcon title={error.message} className={styles.error} />}
            <Form.Item name="email" rules={[{ required: true, whitespace: true, message: 'กรุณากรอกอีเมล' }]}>
              <Input
                prefix={<MailOutlined />}
                placeholder="อีเมล"
                aria-label="อีเมล"
                type="email"
                autoComplete="username"
                autoFocus
              />
            </Form.Item>
            <Form.Item name="password" rules={[{ required: true, message: 'กรุณากรอกรหัสผ่าน' }]}>
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="รหัสผ่าน"
                aria-label="รหัสผ่าน"
                autoComplete="current-password"
              />
            </Form.Item>
            <Button type="primary" htmlType="submit" block icon={<LoginOutlined />} loading={submitting}>
              เข้าสู่ระบบ
            </Button>
          </Form>
        </div>
      </main>
    </div>
  );
}
