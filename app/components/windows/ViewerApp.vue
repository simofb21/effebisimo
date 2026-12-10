<script setup lang="ts">
defineProps<{
  src: string;
  title: string;
  downloadName?: string;
}>();

const emit = defineEmits<{
  (e: "download"): void;
}>();

const { t } = useI18n();
</script>

<template>
  <div class="viewer-body">
    <div v-if="downloadName" class="viewer-toolbar">
      <button type="button" class="win-primary-btn" @click="emit('download')">
        ⬇ {{ t("win.download") }} ({{ downloadName }})
      </button>
    </div>
    <div class="viewer-img-wrap">
      <img :src="src" :alt="title" />
    </div>
  </div>
</template>

<style scoped>
.viewer-body {
  background: #1e293b;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.viewer-toolbar {
  width: 100%;
  padding: 0.5rem 0.75rem;
  background: #0f172a;
  display: flex;
  justify-content: flex-end;
}
.win-primary-btn {
  background: #2563eb;
  color: #fff;
  border: 0;
  border-radius: 5px;
  padding: 0.4rem 0.85rem;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}
.viewer-img-wrap {
  padding: 0.75rem;
  display: flex;
  justify-content: center;
}
.viewer-img-wrap img {
  max-width: 100%;
  max-height: 58dvh;
  object-fit: contain;
  border-radius: 4px;
}
</style>
