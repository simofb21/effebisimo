<script setup lang="ts">
// Usa ~/components/windows/WindowsDesktop.vue (con la tilde ~)
import WindowsDesktop from "~/components/windows/WindowsDesktop.vue";

const osMode = ref<"boot" | "linux" | "windows">("boot");
</script>

<template>
  <div>
    <BootSelector
      v-if="osMode === 'boot'"
      @select="(mode) => (osMode = mode)"
    />
    <Terminal v-else-if="osMode === 'linux'" />
    <WindowsDesktop v-else @switch-linux="osMode = 'linux'" />
  </div>
</template>
