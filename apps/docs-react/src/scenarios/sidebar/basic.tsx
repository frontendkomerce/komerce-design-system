import React, { useState } from 'react';
import { Button, Menu, MenuItem, Sidebar, SidebarBrand, SidebarNav, SidebarSection } from '@km-design-system/react';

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
              <Menu>
                <MenuItem label="Dashboard" variant="primary" active showLabel={expanded} />
                <MenuItem label="Pesanan" variant="primary" showLabel={expanded} />
              </Menu>
            </SidebarSection>
          </SidebarNav>
        </Sidebar>
      </div>
    </div>
  );
}
