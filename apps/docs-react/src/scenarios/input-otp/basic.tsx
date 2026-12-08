import React, { useState } from 'react';
import { InputOTP } from '@km-design-system/react';

export default function ReactInputOTPBasicScenario() {
  const [code, setCode] = useState('');

  return (
    <div className="kd:flex kd:flex-col kd:gap-3">
      <InputOTP
        label="Kode Verifikasi OTP"
        hint="Masukkan 6 digit kode dari SMS."
        length={6}
        value={code}
        onValueChange={setCode}
      />
      <span data-testid="otp-value" className="kd:text-sm kd:text-foreground-muted">
        Kode: {code || '(kosong)'}
      </span>
    </div>
  );
}
