<script setup lang="ts">
import type { VFile, WinInstance } from "~/types/windows";

defineProps<{
  windows: WinInstance[];
  icons: VFile[];
}>();

const emit = defineEmits<{
  (e: "open-item", item: VFile): void;
  (e: "focus-win", id: number): void;
  (e: "toggle-lang"): void;
  (e: "switch-linux"): void;
}>();

const { locale } = useI18n();
const startMenuOpen = ref(false);
const clock = ref("");

function updateClock() {
  clock.value = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

let timer: ReturnType<typeof setInterval>;
onMounted(() => {
  updateClock();
  timer = setInterval(updateClock, 10000);
});
onUnmounted(() => clearInterval(timer));
</script>

<template>
  <div v-if="startMenuOpen" class="start-menu" @click.stop>
    <div class="start-header">Simone Fusar Bassini — Windows OS</div>
    <div class="start-list">
      <button
        v-for="icon in icons"
        :key="icon.id"
        type="button"
        class="start-item"
        @click="
          startMenuOpen = false;
          emit('open-item', icon);
        "
      >
        <span>{{ icon.icon }}</span>
        <span>{{ icon.name }}</span>
      </button>
    </div>
  </div>

  <footer class="win-taskbar" @click.stop>
    <button
      type="button"
      class="start-btn"
      @click="startMenuOpen = !startMenuOpen"
    >
      ⊞ Start
    </button>

    <div class="taskbar-wins">
      <button
        v-for="win in windows"
        :key="win.id"
        type="button"
        class="taskbar-tab"
        @click="emit('focus-win', win.id)"
      >
        {{ win.title }}
      </button>
    </div>

    <div class="taskbar-tray">
      <button type="button" class="tray-btn" @click="emit('toggle-lang')">
        {{ locale.toUpperCase() }}
      </button>
      <button
        type="button"
        class="tray-btn linux-tray"
        @click="emit('switch-linux')"
      >
        🐧 Linux
      </button>
      <span class="tray-clock">{{ clock }}</span>
    </div>
  </footer>
</template>

<style scoped>
.start-menu {
  position: absolute;
  bottom: 48px;
  left: 8px;
  width: 300px;
  max-width: calc(100vw - 16px);
  background: rgba(248, 250, 252, 0.97);
  backdrop-filter: blur(12px);
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);
  z-index: 9998;
  overflow: hidden;
}
.start-header {
  padding: 0.75rem 1rem;
  background: #1e3a8a;
  color: #fff;
  font-weight: 600;
  font-size: 0.85rem;
}
.start-list {
  display: flex;
  flex-direction: column;
  padding: 0.4rem;
}
.start-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0.75rem;
  background: transparent;
  border: 0;
  border-radius: 5px;
  text-align: left;
  font-size: 0.85rem;
  cursor: pointer;
}
.start-item:hover {
  background: #e2e8f0;
}
.win-taskbar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 44px;
  background: rgba(15, 23, 42, 0.92);
  backdrop-filter: blur(10px);
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  display: flex;
  align-items: center;
  padding: 0 0.5rem;
  gap: 0.5rem;
  z-index: 9999;
}
.start-btn {
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
  border: 0;
  border-radius: 5px;
  padding: 0.35rem 0.75rem;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  white-space: nowrap;
}
.taskbar-wins {
  flex: 1;
  display: flex;
  gap: 0.35rem;
  overflow-x: auto;
}
.taskbar-tab {
  background: rgba(255, 255, 255, 0.15);
  color: #f8fafc;
  border: 0;
  border-bottom: 2px solid #60a5fa;
  border-radius: 4px;
  padding: 0.3rem 0.65rem;
  font-size: 0.78rem;
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}
.taskbar-tray {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: #f8fafc;
  font-size: 0.8rem;
}
.tray-btn {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border: 0;
  border-radius: 4px;
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  cursor: pointer;
}
.linux-tray {
  background: rgba(51, 255, 102, 0.2);
  color: #33ff66;
  font-weight: 600;
}
.tray-clock {
  padding: 0 0.35rem;
  white-space: nowrap;
}
</style>
