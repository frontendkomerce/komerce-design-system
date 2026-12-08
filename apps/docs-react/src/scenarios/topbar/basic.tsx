import React, { useState } from 'react';
import { Badge, Topbar, TopbarContent, TopbarTrigger } from '@km-design-system/react';

export default function ReactTopbarBasicScenario() {
  const [toggled, setToggled] = useState(0);

  return (
    <div className="kd:flex kd:flex-col kd:gap-2">
      <Topbar ariaLabel="Header aplikasi">
        <TopbarTrigger ariaLabel="Buka menu navigasi" onClick={() => setToggled((c) => c + 1)} />
        <TopbarContent>
          <span className="kd:text-sm kd:font-semibold">Komerce Seller</span>
          <Badge variant="success">Live</Badge>
        </TopbarContent>
      </Topbar>
      <span data-testid="topbar-clicks" className="kd:text-xs kd:text-foreground-muted">
        Trigger diklik: {toggled}
      </span>
    </div>
  );
}
