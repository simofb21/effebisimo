<script setup lang="ts">
const emit = defineEmits<{
  (e: "select", mode: "linux" | "windows"): void;
}>();

const selected = ref<"linux" | "windows">("linux");

function onKey(e: KeyboardEvent) {
  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
    e.preventDefault();
    selected.value = selected.value === "linux" ? "windows" : "linux";
  } else if (e.key === "Enter") {
    e.preventDefault();
    emit("select", selected.value);
  }
}

onMounted(() => window.addEventListener("keydown", onKey));
onUnmounted(() => window.removeEventListener("keydown", onKey));
</script>

<template>
  <div class="boot-screen">
    <div class="boot-box">
      <div class="boot-header">GNU GRUB version 2.12 — effebisimo</div>

      <div class="boot-menu">
        <div
          class="boot-item"
          :class="{ active: selected === 'linux' }"
          @mouseenter="selected = 'linux'"
          @click="emit('select', 'linux')"
        >
          <span>{{ selected === "linux" ? "*" : " " }}</span>
          <span>Linux (Shell Mode) [RECOMMENDED]</span>
        </div>

        <div
          class="boot-item"
          :class="{ active: selected === 'windows' }"
          @mouseenter="selected = 'windows'"
          @click="emit('select', 'windows')"
        >
          <span>{{ selected === "windows" ? "*" : " " }}</span>
          <span>Windows OS (Graphical User Interface)</span>
        </div>
      </div>

      <div class="boot-footer">
        <p>
          Usa le frecce ↑/↓ e Invio per avviare, oppure clicca/tocca un sistema.
        </p>
        <p class="dim">Use ↑/↓ keys and Enter to boot, or click/tap an OS.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.boot-screen {
  min-height: 100dvh;
  background: #000;
  color: #d4d4d4;
  font-family: "JetBrains Mono", ui-monospace, monospace;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}
.boot-box {
  width: 100%;
  max-width: 640px;
}
.boot-header {
  text-align: center;
  margin-bottom: 1.5rem;
  color: #33ff66;
  font-weight: bold;
}
.boot-menu {
  border: 2px solid #555;
  padding: 0.75rem;
  background: #050505;
}
.boot-item {
  padding: 0.65rem 0.8rem;
  cursor: pointer;
  display: flex;
  gap: 0.75rem;
  font-weight: bold;
  transition: background 0.1s;
}
.boot-item.active {
  background: #d4d4d4;
  color: #000;
}
.boot-footer {
  margin-top: 1.25rem;
  font-size: 0.85rem;
  line-height: 1.5;
}
.dim {
  opacity: 0.6;
}
</style>
