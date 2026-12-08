import React, { useState } from 'react';
import {
  IconPlaceholder,
  Menu,
  MenuAction,
  MenuBadge,
  MenuButton,
  MenuItem,
  MenuSub,
  MenuSubButton,
  MenuSubItem,
} from '@km-design-system/react';

export default function ReactMenuItemComposableScenario() {
  const [active, setActive] = useState('variants');
  const [level1, setLevel1] = useState(true);
  const [level2, setLevel2] = useState(true);

  return (
    <div className="kd:w-72 kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:p-2">
      <Menu ariaLabel="Menu komposabel 3 level">
        <MenuItem>
          <div className="kd:flex kd:w-full kd:items-center kd:gap-1">
            <MenuButton hasSubmenu expanded={level1} leadingIcon={IconPlaceholder} onClick={() => setLevel1((v) => !v)}>
              Katalog Produk
            </MenuButton>
            <MenuBadge>4</MenuBadge>
            <MenuAction ariaLabel="Tambah kategori">+</MenuAction>
          </div>
          {level1 && (
            <MenuSub>
              <MenuSubItem>
                <div className="kd:flex kd:w-full kd:items-center kd:gap-1">
                  <MenuSubButton hasSubmenu expanded={level2} leadingIcon={IconPlaceholder} onClick={() => setLevel2((v) => !v)}>
                    Inventori
                  </MenuSubButton>
                  <MenuBadge>3</MenuBadge>
                </div>
                {level2 && (
                  <MenuSub>
                    <MenuSubItem>
                      <div className="kd:flex kd:w-full kd:items-center kd:gap-1">
                        <MenuSubButton active={active === 'variants'} leadingIcon={IconPlaceholder} onClick={() => setActive('variants')}>
                          Varian SKU
                        </MenuSubButton>
                        <MenuBadge>12</MenuBadge>
                      </div>
                    </MenuSubItem>
                    <MenuSubItem>
                      <MenuSubButton href="#stock" active={active === 'stock'} leadingIcon={IconPlaceholder} onClick={() => setActive('stock')}>
                        Stok Menipis
                      </MenuSubButton>
                    </MenuSubItem>
                  </MenuSub>
                )}
              </MenuSubItem>
            </MenuSub>
          )}
        </MenuItem>
      </Menu>
    </div>
  );
}
