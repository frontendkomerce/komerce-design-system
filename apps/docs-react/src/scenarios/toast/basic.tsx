import React, { useEffect, useState } from 'react';
import { Button, Toast, ToastViewport, createOverlayController } from '@komerce-design/react';

const overlay = createOverlayController({
  defaultPlacement: 'top-right',
  defaultDuration: 0,
  defaultShowClose: true,
});

export default function ReactToastBasicScenario() {
  const [toast, setToast] = useState(() => overlay.getToastSnapshot());

  useEffect(() => {
    return overlay.subscribeToast((next) => {
      setToast({ ...next });
    });
  }, []);

  const showToast = () => {
    overlay.success('Perubahan Disimpan', {
      description: 'Data produk berhasil diperbarui.',
      duration: 0,
      showClose: true,
    });
  };

  const closeToast = () => {
    overlay.dismissToast(toast.id);
  };

  return (
    <div data-testid="scenario-toast-basic" className="kd:flex kd:items-center kd:gap-4">
      <Button variant="primary" onClick={showToast}>
        Tampilkan Toast
      </Button>
      <ToastViewport placement="top-right">
        <Toast
          id={toast.id}
          open={toast.open}
          type={toast.type}
          placement="inline"
          title={toast.title}
          description={toast.description}
          showDescription={toast.showDescription}
          showClose={toast.showClose}
          onClose={closeToast}
        />
      </ToastViewport>
    </div>
  );
}
