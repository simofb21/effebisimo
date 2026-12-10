<script setup lang="ts">
import { projectsList, socialLinks } from "~/data/content";
import type { FolderId, VFile, WinInstance } from "~/types/windows";
import ExplorerApp from "./ExplorerApp.vue";
import Taskbar from "./Taskbar.vue";

const emit = defineEmits<{
  (e: "switch-linux"): void;
}>();

const { t, locale, setLocale } = useI18n();
const windows = ref<WinInstance[]>([]);
let nextWinId = 1;
let topZ = 10;

// --- Posizioni Draggable delle Icone sul Desktop ---
const iconPositions = ref<Record<string, { x: number; y: number }>>({});

function initIconPositions() {
  const isMobile = window.innerWidth <= 768;
  const cols = isMobile ? 3 : 2;
  const stepX = isMobile ? Math.floor((window.innerWidth - 24) / 3) : 112;
  const stepY = 106;

  desktopIcons.value.forEach((icon, idx) => {
    if (!iconPositions.value[icon.id]) {
      const col = isMobile ? idx % cols : Math.floor(idx / 5);
      const row = isMobile ? Math.floor(idx / cols) : idx % 5;
      iconPositions.value[icon.id] = {
        x: 14 + col * stepX,
        y: 14 + row * stepY,
      };
    }
  });
}

onMounted(initIconPositions);

// --- Drag & Drop Icone (Mouse + Touch) ---
function onIconPointerDown(e: PointerEvent, icon: VFile) {
  let moved = false;
  const pos = iconPositions.value[icon.id] ?? { x: 14, y: 14 };
  const startX = e.clientX - pos.x;
  const startY = e.clientY - pos.y;

  const onMove = (ev: PointerEvent) => {
    const nx = ev.clientX - startX;
    const ny = ev.clientY - startY;
    if (Math.abs(nx - pos.x) > 10 || Math.abs(ny - pos.y) > 10) {
      moved = true;
    }
    if (moved) {
      iconPositions.value[icon.id] = {
        x: Math.max(4, Math.min(window.innerWidth - 96, nx)),
        y: Math.max(4, Math.min(window.innerHeight - 135, ny)),
      };
    }
  };

  const onUp = () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    if (!moved) openItem(icon);
  };

  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
}

// --- Azioni Eseguibili ---
function downloadCv() {
  const link = document.createElement("a");
  link.href = "/cv.jpeg";
  link.download = "CV_Simone.jpeg";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

async function toggleLang() {
  await setLocale(locale.value === "it" ? "en" : "it");
}

const linksFullText = computed(() =>
  socialLinks.map((l) => `[${l.label}] ${l.handle}\n -> ${l.url}`).join("\n\n"),
);

const desktopIcons = computed<VFile[]>(() => [
  {
    id: "linux",
    name: t("win.files.switchLinux"),
    type: "exe",
    icon: "🐧",
    action: () => emit("switch-linux"),
  },
  {
    id: "whoami",
    name: "whoami",
    type: "folder",
    icon: "📁",
    folderTarget: "whoami",
  },
  {
    id: "gimme_cv",
    name: "gimme_cv",
    type: "folder",
    icon: "📁",
    folderTarget: "gimme_cv",
  },
  {
    id: "projects",
    name: "projects",
    type: "folder",
    icon: "📁",
    folderTarget: "projects",
  },
  {
    id: "cycling",
    name: "cycling",
    type: "folder",
    icon: "📁",
    folderTarget: "cycling",
  },
  {
    id: "best-ride",
    name: "best-ride.exe",
    type: "exe",
    icon: "🚴",
    action: () =>
      window.open(
        "https://best-ride.vercel.app",
        "_blank",
        "noopener,noreferrer",
      ),
  },
  {
    id: "links",
    name: "links.txt",
    type: "txt",
    icon: "📄",
    content: linksFullText.value,
  },
  {
    id: "lang",
    name: `lang (${locale.value.toUpperCase()}).exe`,
    type: "exe",
    icon: "🌐",
    action: toggleLang,
  },
  {
    id: "paolinux",
    name: "paolinux.exe",
    type: "exe",
    icon: "⚡",
    action: () =>
      window.open(
        "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        "_blank",
        "noopener,noreferrer",
      ),
  },
]);

// --- Gestione Finestre ---
function getFolderTitle(folder: FolderId): string {
  if (folder.startsWith("project:")) {
    const slug = folder.replace("project:", "");
    const proj = projectsList.find((p) => p.slug === slug);
    return `C:\\Users\\Simone\\projects\\${proj?.name ?? slug}`;
  }
  return `C:\\Users\\Simone\\${folder}`;
}

function focusWindow(id: number) {
  const win = windows.value.find((w) => w.id === id);
  if (win) win.zIndex = ++topZ;
}

function closeWindow(id: number) {
  windows.value = windows.value.filter((w) => w.id !== id);
}

function openItem(item: VFile, parentWin?: WinInstance) {
  if (item.type === "exe" && item.action) {
    item.action();
    return;
  }

  const offset = (windows.value.length % 6) * 26;

  if (item.type === "folder" && item.folderTarget) {
    if (parentWin && parentWin.app === "explorer") {
      parentWin.currentFolder = item.folderTarget;
      parentWin.title = getFolderTitle(item.folderTarget);
      focusWindow(parentWin.id);
    } else {
      windows.value.push({
        id: nextWinId++,
        title: getFolderTitle(item.folderTarget),
        app: "explorer",
        currentFolder: item.folderTarget,
        zIndex: ++topZ,
        x: 90 + offset,
        y: 50 + offset,
      });
    }
    return;
  }

  if (item.type === "txt" || item.type === "url") {
    windows.value.push({
      id: nextWinId++,
      title: `${item.name} - Notepad`,
      app: "notepad",
      textContent: item.content ?? "",
      linkUrl: item.url,
      zIndex: ++topZ,
      x: 130 + offset,
      y: 80 + offset,
    });
    return;
  }

  if (item.type === "img" && item.imgSrc) {
    windows.value.push({
      id: nextWinId++,
      title: `${item.name} - Viewer`,
      app: "viewer",
      imgSrc: item.imgSrc,
      downloadName: item.downloadName,
      zIndex: ++topZ,
      x: 150 + offset,
      y: 70 + offset,
    });
  }
}

function navigateBack(win: WinInstance) {
  if (win.currentFolder?.startsWith("project:")) {
    win.currentFolder = "projects";
    win.title = getFolderTitle("projects");
  }
}

// --- Drag & Drop Finestre ---
function startWinDrag(e: PointerEvent, win: WinInstance) {
  focusWindow(win.id);
  const startX = e.clientX - win.x;
  const startY = e.clientY - win.y;

  const onMove = (ev: PointerEvent) => {
    win.x = Math.max(0, ev.clientX - startX);
    win.y = Math.max(0, ev.clientY - startY);
  };
  const onUp = () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
  };
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
}
</script>

<template>
  <div class="win-desktop">
    <!-- Icone Spostabili sul Desktop -->
    <div
      v-for="icon in desktopIcons"
      :key="icon.id"
      class="desktop-icon"
      :class="{ 'recommended-icon': icon.id === 'linux' }"
      :style="{
        left: (iconPositions[icon.id]?.x ?? 14) + 'px',
        top: (iconPositions[icon.id]?.y ?? 14) + 'px',
      }"
      @pointerdown="onIconPointerDown($event, icon)"
    >
      <span class="icon-emoji">{{ icon.icon }}</span>
      <span class="icon-label">{{ icon.name }}</span>
    </div>

    <!-- Finestre Aperte -->
    <div
      v-for="win in windows"
      :key="win.id"
      class="win-window"
      :style="{ zIndex: win.zIndex, top: win.y + 'px', left: win.x + 'px' }"
      @pointerdown="focusWindow(win.id)"
    >
      <div class="win-titlebar" @pointerdown="startWinDrag($event, win)">
        <span class="win-title-text">{{ win.title }}</span>
        <button
          type="button"
          class="win-close"
          aria-label="Chiudi"
          @pointerdown.stop
          @click.stop="closeWindow(win.id)"
        >
          ✕
        </button>
      </div>

      <div class="win-body">
        <!-- APP 1: ESPLORA RISORSE -->
        <ExplorerApp
          v-if="win.app === 'explorer' && win.currentFolder"
          :folder="win.currentFolder"
          :path-title="win.title"
          @open="(sub) => openItem(sub, win)"
          @back="navigateBack(win)"
          @download-cv="downloadCv"
        />

        <!-- APP 2: BLOCCO NOTE (Integrato) -->
        <div v-else-if="win.app === 'notepad'" class="notepad-wrap">
          <div class="notepad-menubar">
            <span>File</span>
            <span>Edit</span>
            <span>Format</span>
            <span>View</span>
          </div>
          <div class="notepad-content">
            <a
              v-if="win.linkUrl"
              :href="win.linkUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="notepad-url"
            >
              {{ win.textContent }} ↗
            </a>
            <pre v-else class="notepad-text">{{ win.textContent }}</pre>
          </div>
        </div>

        <!-- APP 3: VISUALIZZATORE FOTO (Integrato) -->
        <div v-else-if="win.app === 'viewer'" class="viewer-wrap">
          <div v-if="win.downloadName" class="viewer-toolbar">
            <button type="button" class="win-primary-btn" @click="downloadCv">
              ⬇ {{ t("win.download") }} ({{ win.downloadName }})
            </button>
          </div>
          <div class="viewer-img-wrap">
            <img :src="win.imgSrc" :alt="win.title" />
          </div>
        </div>
      </div>
    </div>

    <!-- Barra Inferiore -->
    <Taskbar
      :windows="windows"
      :icons="desktopIcons"
      @open-item="openItem"
      @focus-win="focusWindow"
      @toggle-lang="toggleLang"
      @switch-linux="emit('switch-linux')"
    />
  </div>
</template>

<style scoped>
.win-desktop {
  position: relative;
  width: 100%;
  height: 100dvh;
  overflow: hidden;
  background: radial-gradient(
    circle at 65% 35%,
    #2563eb 0%,
    #1e3a8a 45%,
    #0f172a 100%
  );
  font-family:
    "Segoe UI",
    system-ui,
    -apple-system,
    sans-serif;
  color: #111827;
  user-select: none;
}
.desktop-icon {
  position: absolute;
  width: 96px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  border: 1px solid transparent;
  border-radius: 6px;
  padding: 0.45rem 0.25rem;
  color: #fff;
  cursor: grab;
  text-align: center;
  touch-action: none;
}
.desktop-icon:hover {
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.25);
}
.desktop-icon:active {
  cursor: grabbing;
}
.recommended-icon {
  background: rgba(51, 255, 102, 0.14);
  border-color: rgba(51, 255, 102, 0.4);
}
.icon-emoji {
  font-size: 2rem;
  line-height: 1;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.45));
}
.icon-label {
  font-size: 0.75rem;
  line-height: 1.2;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9);
  word-break: break-word;
}
.win-window {
  position: absolute;
  width: 560px;
  max-width: 92vw;
  max-height: 76dvh;
  background: #ffffff;
  border: 1px solid #94a3b8;
  border-radius: 8px;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  z-index: 20;
}
.win-titlebar {
  background: #f1f5f9;
  border-bottom: 1px solid #cbd5e1;
  padding: 0.5rem 0.75rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: grab;
  touch-action: none;
}
.win-title-text {
  font-size: 0.85rem;
  font-weight: 600;
  color: #1e293b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.win-close {
  background: transparent;
  border: 0;
  font-size: 0.95rem;
  padding: 0.2rem 0.55rem;
  border-radius: 4px;
  cursor: pointer;
  color: #334155;
}
.win-close:hover {
  background: #ef4444;
  color: #fff;
}
.win-body {
  flex: 1;
  overflow-y: auto;
  user-select: text;
}

/* Notepad integrato */
.notepad-menubar {
  display: flex;
  gap: 1rem;
  padding: 0.3rem 0.75rem;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  font-size: 0.78rem;
  color: #475569;
}
.notepad-content {
  padding: 1rem;
  background: #fff;
  min-height: 220px;
}
.notepad-text {
  margin: 0;
  font-family: "Consolas", "JetBrains Mono", monospace;
  font-size: 0.9rem;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-word;
  color: #0f172a;
}
.notepad-url {
  font-family: "Consolas", monospace;
  font-size: 0.95rem;
  color: #2563eb;
  text-decoration: underline;
  word-break: break-all;
}

/* Viewer foto integrato */
.viewer-wrap {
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

@media (max-width: 768px) {
  .win-window {
    top: 12px !important;
    left: 3vw !important;
    width: 94vw !important;
    max-height: calc(100dvh - 68px);
  }
}
</style>
