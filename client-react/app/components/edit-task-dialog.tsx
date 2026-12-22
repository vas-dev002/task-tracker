'use client';

import React, { useEffect } from 'react';
import { Modal, Input, Form } from 'antd';

interface EditTaskDialogProps {
  isOpen: boolean;
  currentTitle: string;
  onClose: () => void;
  onSubmit: (data: { title: string }) => void;
}

export const EditTaskDialog: React.FC<EditTaskDialogProps> = ({
  isOpen,
  currentTitle,
  onClose,
  onSubmit,
}) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (isOpen) {
      form.setFields([{ name: 'title', value: currentTitle, errors: [] }]);
    }
  }, [isOpen, currentTitle, form]);

  const handleSubmit = () => {
    form
      .validateFields()
      .then((values) => {
        onSubmit({ title: values.title.trim() });
      })
      .catch(() => undefined);
  };

  const handleClose = () => {
    form.resetFields();
    onClose();
  };

  return (
    <Modal
      title="Edit Task"
      open={isOpen}
      onOk={handleSubmit}
      onCancel={handleClose}
      okText="Save"
      cancelText="Cancel"
    >
      <Form form={form} name="edit-task" layout="vertical" className="mt-4">
        <Form.Item
          name="title"
          label="Task Title"
          rules={[{ required: true, whitespace: true, message: 'Please enter a task title' }]}
        >
          <Input placeholder="Enter task title" size="large" />
        </Form.Item>
      </Form>
    </Modal>
  );
};
