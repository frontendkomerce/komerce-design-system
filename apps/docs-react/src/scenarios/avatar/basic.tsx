import React from 'react';
import { Avatar } from '@km-design-system/react';

export default function ReactAvatarBasicScenario() {
  return (
    <div className="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
      <Avatar type="initials" initialsText="DW" size="regular" status="online" alt="Dwi Ilham" />
      <Avatar type="initials" initialsText="KM" size="regular" status="away" alt="Komerce Ops" />
      <Avatar type="initials" initialsText="CS" size="regular" status="busy" alt="Customer Care" />
      <Avatar type="icon" size="regular" status="offline" alt="Pengguna" />
    </div>
  );
}
