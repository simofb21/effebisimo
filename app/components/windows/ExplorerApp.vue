<script setup lang="ts">
import {
  projectsList,
  statusEmoji,
  cyclingPhotos,
  type ProjectData,
} from "~/data/content";
import type { FolderId, VFile } from "~/types/windows";

const props = defineProps<{
  folder: FolderId;
  pathTitle: string;
}>();

const emit = defineEmits<{
  (e: "open", item: VFile): void;
  (e: "back"): void;
  (e: "download-cv"): void;
}>();

const { t } = useI18n();

const items = computed<VFile[]>(() => {
  if (props.folder === "whoami") {
    const secs = ["cycling", "cs", "education", "work", "passions", "other"];
    const body = secs
      .map((s) => {
        const extra = s === "work" ? "simofusar@gmail.com" : "";
        return `=== ${t(`whoami.sections.${s}.title`).toUpperCase()} ===\n${t(`whoami.sections.${s}.body`)}${extra}`;
      })
      .join("\n\n");

    return [
      {
        id: "whoami-txt",
        name: "whoami.txt",
        type: "txt",
        icon: "📝",
        content: `${t("whoami.h1")}\n${t("whoami.intro")}\n\n${body}`,
      },
    ];
  }

  if (props.folder === "gimme_cv") {
    return [
      {
        id: "cv-img",
        name: "CV_Simone.jpeg",
        type: "img",
        icon: "🖼️",
        imgSrc: "/cv.jpeg",
        downloadName: "CV_Simone.jpeg",
      },
    ];
  }

  if (props.folder === "cycling") {
    return [
      {
        id: "cycling-desc",
        name: t("win.files.cyclingStory"),
        type: "txt",
        icon: "📝",
        content: t("cycling.description"),
      },
      ...cyclingPhotos.map((src, i) => ({
        id: `bici-${i + 1}`,
        name: `bici${i + 1}.jpg`,
        type: "img" as const,
        icon: "🖼️",
        imgSrc: src,
      })),
    ];
  }

  if (props.folder === "projects") {
    return projectsList.map((p) => ({
      id: `proj-${p.slug}`,
      name: p.name,
      type: "folder" as const,
      icon: "📂",
      folderTarget: `project:${p.slug}` as FolderId,
    }));
  }

  if (props.folder.startsWith("project:")) {
    const slug = props.folder.replace("project:", "");
    const proj: ProjectData | undefined = projectsList.find(
      (p) => p.slug === slug,
    );
    if (!proj) return [];

    return [
      {
        id: `${slug}-img`,
        name: `${slug}.jpg`,
        type: "img",
        icon: "🖼️",
        imgSrc: proj.image,
      },
      {
        id: `${slug}-status`,
        name: "status.txt",
        type: "txt",
        icon: "📝",
        content: `${statusEmoji[proj.status]} ${t(`projects.status.${proj.status}`)}`,
      },
      {
        id: `${slug}-tech`,
        name: t("win.files.tech"),
        type: "txt",
        icon: "📝",
        content: proj.tech,
      },
      {
        id: `${slug}-link`,
        name: "link.url",
        type: "url",
        icon: "🔗",
        content: proj.github ?? t("projects.noSource"),
        url: proj.github,
      },
      {
        id: `${slug}-desc`,
        name: t("win.files.desc"),
        type: "txt",
        icon: "📝",
        content: t(`projects.items.${proj.slug}.description`),
      },
    ];
  }

  return [];
});
</script>

<template>
  <div class="explorer-body">
    <div class="explorer-toolbar">
      <button
        v-if="folder.startsWith('project:')"
        type="button"
        class="win-btn"
        @click="emit('back')"
      >
        ← {{ t("win.back") }}
      </button>
      <span class="explorer-path">{{ pathTitle }}</span>
    </div>

    <div class="explorer-grid">
      <button
        v-for="sub in items"
        :key="sub.id"
        type="button"
        class="explorer-item"
        @click="emit('open', sub)"
      >
        <span class="exp-icon">{{ sub.icon }}</span>
        <span class="exp-name">{{ sub.name }}</span>
      </button>
    </div>

    <div v-if="folder === 'gimme_cv'" class="explorer-footer">
      <button
        type="button"
        class="win-primary-btn"
        @click="emit('download-cv')"
      >
        ⬇ {{ t("win.downloadCv") }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.explorer-toolbar {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0.75rem;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  font-size: 0.82rem;
}
.explorer-path {
  color: #475569;
  font-family: ui-monospace, monospace;
}
.explorer-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(115px, 1fr));
  gap: 0.75rem;
  padding: 1rem;
}
.explorer-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 6px;
  padding: 0.6rem 0.3rem;
  cursor: pointer;
  text-align: center;
}
.explorer-item:hover {
  background: #eff6ff;
  border-color: #bfdbfe;
}
.exp-icon {
  font-size: 2rem;
}
.exp-name {
  font-size: 0.82rem;
  color: #1e293b;
  word-break: break-word;
}
.explorer-footer {
  padding: 0.75rem 1rem;
  border-top: 1px solid #e2e8f0;
  background: #f8fafc;
}
.win-btn {
  background: #e2e8f0;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  padding: 0.25rem 0.6rem;
  font-size: 0.8rem;
  cursor: pointer;
}
.win-primary-btn {
  background: #2563eb;
  color: #fff;
  border: 0;
  border-radius: 5px;
  padding: 0.45rem 0.9rem;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}
</style>
