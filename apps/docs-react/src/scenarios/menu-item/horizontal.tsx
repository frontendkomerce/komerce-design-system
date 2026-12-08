import React, { useState } from 'react';
import {
  IconPlaceholder,
  Menu,
  MenuBadge,
  MenuButton,
  MenuItem,
  MenuSub,
  MenuSubButton,
  MenuSubItem,
} from '@km-design-system/react';

export default function ReactMenuItemHorizontalScenario() {
  const [active, setActive] = useState('overview');
  const [open, setOpen] = useState(false);

  return (
    <div className="kd:pb-24">
      <Menu orientation="horizontal" ariaLabel="Navigasi atas" className="kd:rounded-kd-xl kd:border kd:border-border-default kd:bg-background-default kd:p-1.5">
        <MenuItem className="kd:w-auto">
          <MenuButton variant="primary" active={active === 'overview'} leadingIcon={IconPlaceholder} onClick={() => { setActive('overview'); setOpen(false); }}>
            Ringkasan
          </MenuButton>
        </MenuItem>
        <MenuItem className="kd:w-auto">
          <MenuButton hasSubmenu expanded={open} leadingIcon={IconPlaceholder} onClick={() => setOpen((v) => !v)}>
            Pengiriman
          </MenuButton>
          {open && (
            <MenuSub layout="dropdown">
              <MenuSubItem>
                <div className="kd:flex kd:w-full kd:items-center kd:gap-1">
                  <MenuSubButton active={active === 'pickup'} leadingIcon={IconPlaceholder} onClick={() => { setActive('pickup'); setOpen(false); }}>
                    Jadwal Pickup
                  </MenuSubButton>
                  <MenuBadge>8</MenuBadge>
                </div>
              </MenuSubItem>
              <MenuSubItem>
                <MenuSubButton active={active === 'tracking'} leadingIcon={IconPlaceholder} onClick={() => { setActive('tracking'); setOpen(false); }}>
                  Lacak Resi
                </MenuSubButton>
              </MenuSubItem>
            </MenuSub>
          )}
        </MenuItem>
      </Menu>
    </div>
  );
}
