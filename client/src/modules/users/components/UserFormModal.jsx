import { useState } from 'react';
import { LockOutlined, MailOutlined, SaveOutlined, UserOutlined } from '@ant-design/icons';
import { Alert, Form, Input, Modal, Segmented } from 'antd';
import { USER_ROLES } from '../constants.jsx';

// user: null = เพิ่มผู้ใช้ใหม่, isSelf = กำลังแก้บัญชีของตัวเอง
export function UserFormModal({ user, isSelf, onSave, onClose }) {
  const [form] = Form.useForm();
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleFinish = async ({ password, ...values }) => {
    setSaving(true);
    setError(null);
    try {
      // เว้นรหัสผ่านว่างตอนแก้ไข = ใช้รหัสเดิม
      await onSave(password ? { ...values, password } : values);
      onClose();
    } catch (err) {
      setError(err);
      form.setFields(Object.entries(err.fields ?? {}).map(([name, message]) => ({ name, errors: [message] })));
      setSaving(false);
    }
  };

  const passwordHint = isSelf ? 'เปลี่ยนแล้วต้องเข้าสู่ระบบใหม่' : undefined;

  return (
    <Modal
      open
      title={user ? 'แก้ไขผู้ใช้' : 'เพิ่มผู้ใช้'}
      okText="บันทึก"
      okButtonProps={{ icon: <SaveOutlined />, htmlType: 'submit', form: 'user-form' }}
      confirmLoading={saving}
      onCancel={onClose}
    >
      {error && <Alert type="error" showIcon title={error.message} style={{ marginBottom: 16 }} />}
      <Form
        name="user-form"
        form={form}
        layout="vertical"
        requiredMark={false}
        onFinish={handleFinish}
        initialValues={{
          name: user?.name ?? '',
          email: user?.email ?? '',
          role: user?.role ?? 'user',
          password: '',
        }}
      >
        <Form.Item name="name" label="ชื่อ" rules={[{ required: true, whitespace: true, message: 'กรุณากรอกชื่อ' }]}>
          <Input prefix={<UserOutlined />} maxLength={100} autoComplete="off" autoFocus />
        </Form.Item>
        <Form.Item name="email" label="อีเมล" rules={[{ required: true, whitespace: true, message: 'กรุณากรอกอีเมล' }]}>
          <Input prefix={<MailOutlined />} type="email" maxLength={254} autoComplete="off" />
        </Form.Item>
        <Form.Item
          name="password"
          label={user ? 'รหัสผ่านใหม่' : 'รหัสผ่าน'}
          extra={passwordHint}
          rules={[
            { required: !user, message: 'กรุณากรอกรหัสผ่าน' },
            { min: 8, message: 'รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร' },
          ]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            autoComplete="new-password"
            placeholder={user ? 'เว้นว่างเพื่อใช้รหัสเดิม' : undefined}
          />
        </Form.Item>
        <Form.Item name="role" label="สิทธิ์">
          <Segmented
            block
            disabled={isSelf}
            options={USER_ROLES.map(({ value, label, icon }) => ({ value, label, icon }))}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
