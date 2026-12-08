<script>
import { List, ListItem, ListItemTitle, ListItemTrailing } from '@km-design-system/vue2';

export default {
  name: 'Vue2ListItemBasicScenario',
  components: { List, ListItem, ListItemTitle, ListItemTrailing },
};
</script>

<template>
  <List gap="sm" class-name="kd:max-w-sm">
    <ListItem dot-tone="series-1">
      <ListItemTitle>JNE Reguler</ListItemTitle>
      <ListItemTrailing>540</ListItemTrailing>
    </ListItem>
    <ListItem dot-tone="series-2">
      <ListItemTitle>SiCepat Express</ListItemTitle>
      <ListItemTrailing>320</ListItemTrailing>
    </ListItem>
    <ListItem marker="TOP">
      <ListItemTitle>J&amp;T Express</ListItemTitle>
      <ListItemTrailing>210</ListItemTrailing>
    </ListItem>
  </List>
</template>
