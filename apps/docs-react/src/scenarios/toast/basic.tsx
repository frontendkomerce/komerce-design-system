import React, { useRef } from 'react';
import { Button, Toaster, toast } from '@km-design-system/react';

const TYPES = ['success', 'info', 'warning', 'error'] as const;

export default function ReactToastBasicScenario() {
  const seq = useRef(0);

  const showToast = () => {
    seq.current += 1;
    const type = TYPES[(seq.current - 1) % TYPES.length];
    toast[type](`Perubahan Disimpan #${seq.current}`, {
      description: 'Geser kiri/kanan untuk dismiss, atau hover / Alt+T untuk expand daftar.',
      duration: 5000,
      showClose: true,
    });
  };

  return (
    <div data-testid="scenario-toast-basic" className="kd:flex kd:flex-wrap kd:items-center kd:gap-3">
      <Button variant="primary" onClick={showToast}>
        Tampilkan Toast
      </Button>
      <Button variant="secondary" onClick={() => toast.dismissAll()}>
        Tutup Semua
      </Button>
      <Toaster placement="top-right" closeButton />
    </div>
  );
}
