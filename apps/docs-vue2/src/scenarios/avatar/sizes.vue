<script>
import { Avatar } from '@km-design-system/vue2';

export default {
  name: 'Vue2AvatarSizesScenario',
  components: { Avatar },
};
</script>

<template>
  <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
    <Avatar type="initials" initials-text="MN" size="mini" :show-status="false" alt="Mini" />
    <Avatar type="initials" initials-text="SM" size="small" :show-status="false" alt="Small" />
    <Avatar type="initials" initials-text="RG" size="regular" :show-status="false" alt="Regular" />
    <Avatar type="initials" initials-text="LG" size="large" :show-status="false" alt="Large" />
    <Avatar type="initials" initials-text="XL" size="x-large" :show-status="false" alt="Extra Large" />
  </div>
</template>
