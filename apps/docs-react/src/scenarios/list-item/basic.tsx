import React from 'react';
import { List, ListItem, ListItemTitle, ListItemTrailing } from '@km-design-system/react';

export default function ReactListItemBasicScenario() {
  return (
    <List gap="sm" className="kd:max-w-sm">
      <ListItem dotTone="series-1">
        <ListItemTitle>JNE Reguler</ListItemTitle>
        <ListItemTrailing>540</ListItemTrailing>
      </ListItem>
      <ListItem dotTone="series-2">
        <ListItemTitle>SiCepat Express</ListItemTitle>
        <ListItemTrailing>320</ListItemTrailing>
      </ListItem>
      <ListItem marker="TOP">
        <ListItemTitle>J&amp;T Express</ListItemTitle>
        <ListItemTrailing>210</ListItemTrailing>
      </ListItem>
    </List>
  );
}
