import React, { useState } from 'react';
import { Button, MainMenu, Sidebar, SidebarBrand, SidebarNav, SidebarSection } from '@komerce-design/react';

export default function ReactSidebarBasicScenario() {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="kd:flex kd:flex-col kd:gap-3">
      <div>
        <Button variant="outline" size="small" onClick={() => setExpanded((v) => !v)}>
          {expanded ? 'Ciutkan Sidebar' : 'Lebarkan Sidebar'}
        </Button>
      </div>
      <div className="kd:h-56 kd:overflow-hidden kd:rounded-kd-lg kd:border kd:border-border-default">
        <Sidebar expanded={expanded} ariaLabel="Navigasi utama">
          <SidebarBrand expanded={expanded}>Komerce</SidebarBrand>
          <SidebarNav expanded={expanded}>
            <SidebarSection label="Menu" expanded={expanded}>
              <MainMenu active showLabel={expanded} showTrailingIcon={false}>Dashboard</MainMenu>
              <MainMenu showLabel={expanded} showTrailingIcon={false}>Pesanan</MainMenu>
            </SidebarSection>
          </SidebarNav>
        </Sidebar>
      </div>
    </div>
  );
}
