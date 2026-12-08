import React, { useState } from 'react';
import { InputTextArea } from '@km-design-system/react';

export default function ReactInputTextAreaBasicScenario() {
  const [note, setNote] = useState('');

  return (
    <div className="kd:flex kd:max-w-md kd:flex-col kd:gap-3">
      <InputTextArea
        label="Catatan Pengiriman"
        placeholder="Contoh: Titipkan di pos satpam"
        rows={3}
        maxLength={120}
        showCharacterCount
        value={note}
        onValueChange={setNote}
      />
      <span data-testid="input-textarea-value" className="kd:text-sm kd:text-foreground-muted">
        Panjang: {note.length} karakter
      </span>
    </div>
  );
}
