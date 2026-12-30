import { useList } from '@/shared/hooks/useList.js';
import { usersApi } from '../api/users.api.js';

export function useUsers() {
  const { items: users, error, reload } = useList(usersApi.list);

  // คืนผู้ใช้ที่บันทึกแล้ว
  const save = async (uuid, values) => {
    const user = uuid ? await usersApi.update(uuid, values) : await usersApi.create(values);
    reload();
    return user;
  };

  const remove = async (uuid) => {
    await usersApi.remove(uuid);
    reload();
  };

  return { users, error, reload, save, remove };
}
