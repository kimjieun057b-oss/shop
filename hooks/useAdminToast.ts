'use client';

import { useCallback, useRef, useState } from 'react';

export function useAdminToast(duration = 2200) {
  const [message, setMessage] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback(
    (next: string) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setMessage(next);
      timerRef.current = setTimeout(() => setMessage(null), duration);
    },
    [duration]
  );

  return { message, showToast };
}
