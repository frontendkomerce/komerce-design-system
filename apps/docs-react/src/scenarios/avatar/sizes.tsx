import React from 'react';
import { Avatar } from '@km-design-system/react';

export default function ReactAvatarSizesScenario() {
  return (
    <div className="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
      <Avatar type="initials" initialsText="MN" size="mini" showStatus={false} alt="Mini" />
      <Avatar type="initials" initialsText="SM" size="small" showStatus={false} alt="Small" />
      <Avatar type="initials" initialsText="RG" size="regular" showStatus={false} alt="Regular" />
      <Avatar type="initials" initialsText="LG" size="large" showStatus={false} alt="Large" />
      <Avatar type="initials" initialsText="XL" size="x-large" showStatus={false} alt="Extra Large" />
    </div>
  );
}
