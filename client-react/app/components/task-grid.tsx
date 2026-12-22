'use client';

import React, { useState } from 'react';
import { Task } from '@shared/models/task';
import { useTasksApi } from '../hooks/use-tasks-api';
import { AddTaskDialog } from './add-task-dialog';
import { EditTaskDialog } from './edit-task-dialog';
import { Table, Button, Checkbox, Space, Popconfirm, Card, message } from 'antd';
import { ClearOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

export const TaskGrid: React.FC = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isClearingCompleted, setIsClearingCompleted] = useState(false);
  const { useGetTasks, useCreateTask, useUpdateTask, useDeleteTask } = useTasksApi();

  const { data: tasks = [], isLoading, error } = useGetTasks();
  const createTaskMutation = useCreateTask();
  const updateTaskMutation = useUpdateTask();
  const deleteTaskMutation = useDeleteTask();

  const handleAddTask = () => {
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
  };

  const handleTaskSubmit = (data: { title: string }) => {
    createTaskMutation.mutate(
      { title: data.title, completed: false },
      {
        onSuccess: () => {
          setIsDialogOpen(false);
          message.success('Task added successfully');
        },
        onError: () => {
          message.error('Failed to add task');
        },
      }
    );
  };

  const handleTaskToggle = (task: Task) => {
    updateTaskMutation.mutate(
      {
        id: task.id,
        task: { completed: !task.completed },
      },
      {
        onSuccess: () => {
          message.success(task.completed ? 'Task marked as incomplete' : 'Task completed');
        },
        onError: () => {
          message.error('Failed to update task');
        },
      }
    );
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
  };

  const handleEditDialogClose = () => {
    setEditingTask(null);
  };

  const handleEditSubmit = (data: { title: string }) => {
    if (!editingTask) {
      return;
    }

    updateTaskMutation.mutate(
      { id: editingTask.id, task: { title: data.title } },
      {
        onSuccess: () => {
          setEditingTask(null);
          message.success('Task renamed successfully');
        },
        onError: () => {
          message.error('Failed to update task');
        },
      }
    );
  };

  const handleTaskDelete = (taskId: string) => {
    deleteTaskMutation.mutate(taskId, {
      onSuccess: () => {
        message.success('Task deleted successfully');
      },
      onError: () => {
        message.error('Failed to delete task');
      },
    });
  };

  const handleClearCompleted = async () => {
    const completedTasks = tasks.filter((task) => task.completed);

    setIsClearingCompleted(true);
    const results = await Promise.allSettled(
      completedTasks.map((task) => deleteTaskMutation.mutateAsync(task.id))
    );
    setIsClearingCompleted(false);

    if (results.some((result) => result.status === 'rejected')) {
      message.error('Failed to delete task');
      return;
    }

    message.success('Completed tasks cleared');
  };

  const columns: ColumnsType<Task> = [
    {
      title: 'Status',
      dataIndex: 'completed',
      key: 'completed',
      width: 100,
      render: (completed: boolean, record: Task) => (
        <Checkbox checked={completed} onChange={() => handleTaskToggle(record)} />
      ),
    },
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: Task) => (
        <span style={{ textDecoration: record.completed ? 'line-through' : 'none' }}>{title}</span>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 140,
      render: (_, record: Task) => (
        <Space>
          <Button type="text" onClick={() => handleEditTask(record)}>
            Edit
          </Button>
          <Popconfirm
            title="Delete Task"
            description="Are you sure you want to delete this task?"
            onConfirm={() => handleTaskDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  if (error) {
    message.error('Error loading tasks');
  }

  const completedCount = tasks.filter((task) => task.completed).length;

  return (
    <div className="container mx-auto p-6">
      <Card
        title="Task Manager"
        extra={
          <Space>
            <Button
              icon={<ClearOutlined />}
              onClick={handleClearCompleted}
              disabled={completedCount === 0 || isClearingCompleted}
              loading={isClearingCompleted}
            >
              Clear completed
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAddTask}>
              Add Task
            </Button>
          </Space>
        }
      >
        {tasks.length > 0 && (
          <div className="mb-4 text-gray-700">
            {`${completedCount} of ${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'} completed`}
          </div>
        )}
        <Table
          columns={columns}
          dataSource={tasks}
          rowKey="id"
          loading={isLoading}
          pagination={false}
          locale={{
            emptyText: 'No tasks yet',
          }}
        />
      </Card>

      <AddTaskDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        onSubmit={handleTaskSubmit}
      />

      <EditTaskDialog
        isOpen={editingTask !== null}
        currentTitle={editingTask?.title ?? ''}
        onClose={handleEditDialogClose}
        onSubmit={handleEditSubmit}
      />
    </div>
  );
};
