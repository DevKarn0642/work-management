const KEY = 'work-management.token';
const listeners = new Set();
const notify = () => listeners.forEach((listener) => listener());

// แท็บอื่นล็อกอินหรือออกจากระบบ ให้แท็บนี้เปลี่ยนตาม (key เป็น null เมื่อล้าง storage ทั้งหมด)
window.addEventListener('storage', (event) => {
  if (event.key === KEY || event.key === null) notify();
});

export const tokenStore = {
  get: () => localStorage.getItem(KEY),
  set(token) {
    if (token) localStorage.setItem(KEY, token);
    else localStorage.removeItem(KEY);
    notify();
  },
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
