import React, { useEffect, useRef, useState } from 'react';
import { InputText, createFormController, useFormField } from '@km-design-system/react';

type IsolationValues = { shopName: string; city: string };

function IsolatedField({
  controller,
  name,
  label,
  placeholder,
  counterTestId,
}: {
  controller: ReturnType<typeof createFormController<IsolationValues>>;
  name: keyof IsolationValues;
  label: string;
  placeholder: string;
  counterTestId: string;
}) {
  const field = useFormField(controller, name);
  const updates = useRef(0);
  const prevVal = useRef(field.state.value);
  if (prevVal.current !== field.state.value) {
    updates.current += 1;
    prevVal.current = field.state.value;
  }

  return (
    <div className="kd:flex kd:flex-col kd:gap-1">
      <div className="kd:flex kd:items-center kd:justify-between">
        <span className="kd:text-xs kd:font-medium kd:text-foreground-primary">{label}</span>
        <span data-testid={counterTestId} className="kd:text-xs kd:text-foreground-muted">
          updates: {updates.current}
        </span>
      </div>
      <InputText placeholder={placeholder} showLabel={false} showHint={false} {...field.bind} />
    </div>
  );
}

export default function ReactFormFieldIsolationScenario() {
  const [controller] = useState(() =>
    createFormController<IsolationValues>({
      initialValues: { shopName: '', city: '' },
    })
  );

  useEffect(() => () => controller.dispose(), [controller]);

  return (
    <div data-testid="scenario-form-isolation" className="kd:grid kd:max-w-lg kd:grid-cols-1 kd:gap-4 sm:kd:grid-cols-2">
      <IsolatedField
        controller={controller}
        name="shopName"
        label="Nama Toko"
        placeholder="Ketik nama toko..."
        counterTestId="isolation-shop-count"
      />
      <IsolatedField
        controller={controller}
        name="city"
        label="Kota Asal"
        placeholder="Ketik kota..."
        counterTestId="isolation-city-count"
      />
    </div>
  );
}
