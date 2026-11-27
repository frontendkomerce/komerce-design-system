<script lang="ts">
  import { Button, Tooltip } from '@komerce-design/svelte';
</script>

<div class="kd:flex kd:items-center kd:gap-4 kd:py-4">
  <Tooltip text="Klik di luar area atau tekan Escape untuk menutup" trigger="click" position="top">
    <Button variant="outline">Buka Tooltip (Klik)</Button>
  </Tooltip>
</div>
