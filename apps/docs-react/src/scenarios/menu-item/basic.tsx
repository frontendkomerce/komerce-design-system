import React, { useState } from 'react';
import { IconPlaceholder, Menu, MenuItem } from '@km-design-system/react';

export default function ReactMenuItemBasicScenario() {
  const [active, setActive] = useState('dashboard');

  return (
    <div className="kd:w-64 kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:p-2">
      <Menu ariaLabel="Navigasi utama">
        <MenuItem
          label="Dashboard"
          variant="primary"
          active={active === 'dashboard'}
          leadingIcon={IconPlaceholder}
          showBadge
          badgeLabel="Baru"
          onClick={() => setActive('dashboard')}
        />
        <MenuItem
          label="Produk"
          variant="primary"
          hasSubmenu
          defaultExpanded
          hasActiveChild={active === 'list' || active === 'orders'}
          leadingIcon={IconPlaceholder}
          showBadge
          badgeLabel="4"
        >
          <MenuItem label="Daftar Produk" active={active === 'list'} onClick={() => setActive('list')} />
          <MenuItem label="Pesanan Link" href="#orders" active={active === 'orders'} onClick={() => setActive('orders')} />
        </MenuItem>
        <MenuItem label="Laporan Terkunci" leadingIcon={IconPlaceholder} disabled />
      </Menu>
    </div>
  );
}
