import React, { useState } from 'react';
import { MainMenu } from '@komerce-design/react';

export default function ReactMainMenuBasicScenario() {
  const [active, setActive] = useState('dashboard');

  return (
    <div className="kd:flex kd:max-w-xs kd:flex-col kd:gap-1">
      <MainMenu active={active === 'dashboard'} onClick={() => setActive('dashboard')}>
        Dashboard
      </MainMenu>
      <MainMenu active={active === 'orders'} showBadge badgeLabel="8" onClick={() => setActive('orders')}>
        Pesanan
      </MainMenu>
      <MainMenu disabled>Arsip</MainMenu>
      <span data-testid="main-menu-active" className="kd:mt-2 kd:text-sm kd:text-foreground-muted">
        Aktif: {active}
      </span>
    </div>
  );
}
