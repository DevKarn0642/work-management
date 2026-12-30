import { useCallback } from 'react';
import { useList } from '@/shared/hooks/useList.js';
import { tasksApi } from '../api/tasks.api.js';

export function useTasks(status) {
  const load = useCallback((signal) => tasksApi.list(status, signal), [status]);
  const { items: tasks, error, reload } = useList(load);

  const save = async (id, task) => {
    if (id) await tasksApi.update(id, task);
    else await tasksApi.create(task);
    reload();
  };

  const remove = async (id) => {
    await tasksApi.remove(id);
    reload();
  };

  return { tasks, error, reload, save, remove };
}
