<script>
import { ListItem } from '@komerce-design/vue2';

export default {
  name: 'Vue2ListItemBasicScenario',
  components: { ListItem },
};
</script>

<template>
  <div class="kd:flex kd:max-w-sm kd:flex-col kd:gap-2">
    <ListItem dot-tone="series-1" value="540">JNE Reguler</ListItem>
    <ListItem dot-tone="series-2" value="320">SiCepat Express</ListItem>
    <ListItem badge="TOP" value="210">J&amp;T Express</ListItem>
  </div>
</template>
