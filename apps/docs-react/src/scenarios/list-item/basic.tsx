import React from 'react';
import { List, ListItem } from '@komerce-design/react';

export default function ReactListItemBasicScenario() {
  return (
    <List gap="sm" className="kd:max-w-sm">
      <ListItem dotTone="series-1">
        <div className="kd:flex kd:w-full kd:items-center kd:justify-between kd:gap-2">
          <span>JNE Reguler</span>
          <span className="kd:font-semibold">540</span>
        </div>
      </ListItem>
      <ListItem dotTone="series-2">
        <div className="kd:flex kd:w-full kd:items-center kd:justify-between kd:gap-2">
          <span>SiCepat Express</span>
          <span className="kd:font-semibold">320</span>
        </div>
      </ListItem>
      <ListItem marker="TOP">
        <div className="kd:flex kd:w-full kd:items-center kd:justify-between kd:gap-2">
          <span>J&amp;T Express</span>
          <span className="kd:font-semibold">210</span>
        </div>
      </ListItem>
    </List>
  );
}
