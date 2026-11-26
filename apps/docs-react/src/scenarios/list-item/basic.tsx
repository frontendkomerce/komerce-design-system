import React from 'react';
import { ListItem } from '@komerce-design/react';

export default function ReactListItemBasicScenario() {
  return (
    <div className="kd:flex kd:max-w-sm kd:flex-col kd:gap-2">
      <ListItem dotTone="series-1" value="540">JNE Reguler</ListItem>
      <ListItem dotTone="series-2" value="320">SiCepat Express</ListItem>
      <ListItem badge="TOP" value="210">J&amp;T Express</ListItem>
    </div>
  );
}
