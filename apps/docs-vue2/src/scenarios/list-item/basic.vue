<script>
import { List, ListItem } from '@komerce-design/vue2';

export default {
  name: 'Vue2ListItemBasicScenario',
  components: { List, ListItem },
};
</script>

<template>
  <List gap="sm" class-name="kd:max-w-sm">
    <ListItem dot-tone="series-1">
      <div class="kd:flex kd:w-full kd:items-center kd:justify-between kd:gap-2">
        <span>JNE Reguler</span>
        <span class="kd:font-semibold">540</span>
      </div>
    </ListItem>
    <ListItem dot-tone="series-2">
      <div class="kd:flex kd:w-full kd:items-center kd:justify-between kd:gap-2">
        <span>SiCepat Express</span>
        <span class="kd:font-semibold">320</span>
      </div>
    </ListItem>
    <ListItem marker="TOP">
      <div class="kd:flex kd:w-full kd:items-center kd:justify-between kd:gap-2">
        <span>J&amp;T Express</span>
        <span class="kd:font-semibold">210</span>
      </div>
    </ListItem>
  </List>
</template>
