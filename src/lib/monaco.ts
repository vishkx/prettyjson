import { loader } from "@monaco-editor/react";

// Self-host Monaco Editor instead of loading from CDN
// This improves initial load time as files are served from Vercel's edge network
import * as monaco from "monaco-editor";

if (typeof window !== "undefined") {
  window.MonacoEnvironment = {
    getWorker(_moduleId, label) {
      return label === "json"
        ? new Worker(new URL("./monaco-json.worker.ts", import.meta.url))
        : new Worker(new URL("./monaco-editor.worker.ts", import.meta.url));
    },
  };
}

// Configure the loader to use the local Monaco instance
loader.config({ monaco });

// Pre-initialize Monaco in the background
// This ensures Monaco is ready before the editor component mounts
export const initMonaco = loader.init();

// Export for type usage if needed
export type Monaco = typeof monaco;
