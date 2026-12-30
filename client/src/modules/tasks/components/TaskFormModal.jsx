import { useState } from 'react';
import { SaveOutlined } from '@ant-design/icons';
import { Alert, DatePicker, Form, Input, Modal, Segmented } from 'antd';
import pickerLocale from 'antd/es/date-picker/locale/th_TH';
import { DATE_FORMAT, fromApiDate, toApiDate } from '@/shared/date.js';
import { TASK_STATUSES } from '../constants.jsx';

// ปฏิทินแสดงปี พ.ศ.
const buddhistLocale = {
  ...pickerLocale,
  lang: { ...pickerLocale.lang, fieldYearFormat: 'BBBB', cellYearFormat: 'BBBB', yearFormat: 'BBBB' },
};

// task: null = เพิ่มงานใหม่
export function TaskFormModal({ task, onSave, onClose }) {
  const [form] = Form.useForm();
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleFinish = async (values) => {
    setSaving(true);
    setError(null);
    try {
      await onSave({ ...values, dueDate: toApiDate(values.dueDate) });
      onClose();
    } catch (err) {
      setError(err);
      form.setFields(Object.entries(err.fields ?? {}).map(([name, message]) => ({ name, errors: [message] })));
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      title={task ? 'แก้ไขงาน' : 'เพิ่มงาน'}
      okText="บันทึก"
      okButtonProps={{ icon: <SaveOutlined />, htmlType: 'submit', form: 'task-form' }}
      confirmLoading={saving}
      onCancel={onClose}
    >
      {error && <Alert type="error" showIcon title={error.message} style={{ marginBottom: 16 }} />}
      <Form
        name="task-form"
        form={form}
        layout="vertical"
        requiredMark={false}
        onFinish={handleFinish}
        initialValues={{
          title: task?.title ?? '',
          description: task?.description ?? '',
          status: task?.status ?? 'todo',
          assignee: task?.assignee ?? '',
          dueDate: fromApiDate(task?.dueDate),
        }}
      >
        <Form.Item name="title" label="ชื่องาน" rules={[{ required: true, whitespace: true, message: 'กรุณากรอกชื่องาน' }]}>
          <Input maxLength={200} autoFocus />
        </Form.Item>
        <Form.Item name="description" label="รายละเอียด">
          <Input.TextArea autoSize={{ minRows: 2, maxRows: 6 }} maxLength={5000} />
        </Form.Item>
        <Form.Item name="status" label="สถานะ">
          <Segmented block options={TASK_STATUSES.map(({ value, label, icon }) => ({ value, label, icon }))} />
        </Form.Item>
        <Form.Item name="assignee" label="ผู้รับผิดชอบ">
          <Input maxLength={100} />
        </Form.Item>
        <Form.Item name="dueDate" label="กำหนดส่ง">
          <DatePicker locale={buddhistLocale} format={DATE_FORMAT} placeholder="" inputReadOnly style={{ width: '100%' }} />
        </Form.Item>
      </Form>
    </Modal>
  );
}
