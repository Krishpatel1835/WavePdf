import {
  Images,
  Layers,
  Scissors,
  FileType2,
  FileText,
  Table2,
  Sheet,
  type LucideIcon,
} from "lucide-react";

export type ToolCategory = "Convert" | "Organize" | "Create";

export interface Tool {
  id: string;
  title: string;
  short: string;
  description: string;
  category: ToolCategory;
  icon: LucideIcon;
  gradient: string;
  badge?: string;
  accepted: string[];
  maxFiles: number;
  maxSizeMB: number;
  clientSide: boolean;
}

export const tools: Tool[] = [
  {
    id: "images-to-pdf",
    title: "Images to PDF",
    short: "JPG, PNG & more to PDF",
    description:
      "Turn JPG, PNG, WebP, and other images into a single polished PDF — in your browser. Reorder, resize pages and pick your paper size.",
    category: "Create",
    icon: Images,
    gradient: "from-sky-500 to-cyan-500",
    accepted: [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/bmp",
      "image/tiff",
      "image/svg+xml",
      "image/avif",
    ],
    maxFiles: 100,
    maxSizeMB: 50,
    clientSide: true,
  },
  {
    id: "merge-pdf",
    title: "Merge PDF",
    short: "Combine PDFs & images",
    description:
      "Combine multiple PDFs and images into one document. Drag to reorder files before merging — everything stays in your browser.",
    category: "Organize",
    icon: Layers,
    gradient: "from-indigo-500 to-violet-500",
    accepted: [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/bmp",
      "image/tiff",
      "image/svg+xml",
    ],
    maxFiles: 50,
    maxSizeMB: 100,
    clientSide: true,
  },
  {
    id: "split-pdf",
    title: "Split PDF",
    short: "Split pages & organize",
    description:
      "Split a PDF by ranges or extract single pages. Reorder, rotate, and remove pages with live thumbnails.",
    category: "Organize",
    icon: Scissors,
    gradient: "from-fuchsia-500 to-pink-500",
    accepted: ["application/pdf"],
    maxFiles: 1,
    maxSizeMB: 100,
    clientSide: true,
  },
  {
    id: "pdf-to-word",
    title: "PDF to Word",
    short: "Editable .docx output",
    description:
      "Reconstruct your PDF into an editable Word document with preserved paragraphs, tables, and images.",
    category: "Convert",
    icon: FileType2,
    gradient: "from-amber-500 to-orange-500",
    accepted: ["application/pdf"],
    maxFiles: 1,
    maxSizeMB: 50,
    clientSide: false,
  },
  {
    id: "word-to-pdf",
    title: "Word to PDF",
    short: "DOCX & DOC to PDF",
    description:
      "Convert Word documents to pixel-perfect PDFs with fonts, tables, and layout fully preserved.",
    category: "Convert",
    icon: FileText,
    gradient: "from-blue-500 to-indigo-500",
    accepted: [
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.oasis.opendocument.text",
    ],
    maxFiles: 1,
    maxSizeMB: 50,
    clientSide: false,
  },
  {
    id: "excel-to-pdf",
    title: "Excel to PDF",
    short: "XLSX & XLS to PDF",
    description:
      "Turn Excel spreadsheets into clean, print-ready PDFs that keep every column, row, and formula result intact.",
    category: "Convert",
    icon: Table2,
    gradient: "from-emerald-500 to-green-600",
    accepted: [
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.oasis.opendocument.spreadsheet",
      "text/csv",
    ],
    maxFiles: 1,
    maxSizeMB: 50,
    clientSide: false,
  },
  {
    id: "pdf-to-excel",
    title: "PDF to Excel",
    short: "Extract tables to .xlsx",
    description:
      "Extract tables from your PDF into a fully editable Excel workbook — one sheet per detected table.",
    category: "Convert",
    icon: Sheet,
    gradient: "from-teal-500 to-emerald-500",
    accepted: ["application/pdf"],
    maxFiles: 1,
    maxSizeMB: 50,
    clientSide: false,
  },
];

export const categories: ToolCategory[] = ["Convert", "Organize", "Create"];

export function getTool(id: string): Tool | undefined {
  return tools.find((t) => t.id === id);
}

export function toolsByCategory(category: ToolCategory): Tool[] {
  return tools.filter((t) => t.category === category);
}
