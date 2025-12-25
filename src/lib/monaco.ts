import { loader } from "@monaco-editor/react";

// Self-host Monaco Editor instead of loading from CDN
// This improves initial load time as files are served from Vercel's edge network
import * as monaco from "monaco-editor";

// Configure the loader to use the local Monaco instance
loader.config({ monaco });

// Pre-initialize Monaco in the background
// This ensures Monaco is ready before the editor component mounts
export const initMonaco = loader.init();

// Export for type usage if needed
export type Monaco = typeof monaco;
