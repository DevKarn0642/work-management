import { useCallback, useEffect, useState } from 'react';

// load(signal) ต้องครอบด้วย useCallback หรือประกาศนอก component; เปลี่ยน load = โหลดใหม่
export function useList(load) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    // ยกเลิกคำขอเก่า กันผลลัพธ์เก่ามาทับ
    const controller = new AbortController();
    load(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setItems(data);
        setError(null);
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err);
      });
    return () => controller.abort();
  }, [load, version]);

  return { items, error, reload };
}
