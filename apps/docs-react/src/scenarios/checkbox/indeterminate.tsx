import React, { useState } from 'react';
import { Checkbox } from '@km-design-system/react';

export default function ReactCheckboxIndeterminateScenario() {
  const [items, setItems] = useState([true, false]);
  const allChecked = items.every(Boolean);
  const someChecked = items.some(Boolean) && !allChecked;

  const toggleAll = (next: boolean) => {
    setItems([next, next]);
  };

  return (
    <div className="kd:flex kd:flex-col kd:gap-3">
      <Checkbox checked={allChecked} indeterminate={someChecked} onCheckedChange={toggleAll}>
        Pilih semua kurir
      </Checkbox>
      <div className="kd:flex kd:flex-col kd:gap-2 kd:pl-6">
        <Checkbox
          checked={items[0]}
          onCheckedChange={(v) => setItems([v, items[1]])}
        >
          JNE Reguler
        </Checkbox>
        <Checkbox
          checked={items[1]}
          onCheckedChange={(v) => setItems([items[0], v])}
        >
          SiCepat Reguler
        </Checkbox>
      </div>
    </div>
  );
}
