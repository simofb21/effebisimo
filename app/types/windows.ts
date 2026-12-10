export type FolderId =
  | "whoami"
  | "gimme_cv"
  | "projects"
  | "cycling"
  | `project:${string}`;

export interface VFile {
  id: string;
  name: string;
  type: "folder" | "txt" | "img" | "url" | "exe";
  icon: string;
  folderTarget?: FolderId;
  content?: string;
  url?: string;
  imgSrc?: string;
  downloadName?: string;
  action?: () => void;
}

export interface WinInstance {
  id: number;
  title: string;
  app: "explorer" | "notepad" | "viewer";
  zIndex: number;
  x: number;
  y: number;
  currentFolder?: FolderId;
  textContent?: string;
  linkUrl?: string;
  imgSrc?: string;
  downloadName?: string;
}
