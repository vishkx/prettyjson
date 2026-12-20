"use client";

import dynamic from "next/dynamic";
import { EditorSkeleton } from "./skeletons";

export const Editor = dynamic(
  async () => {
    await import("@/lib/monaco");
    return (await import("@monaco-editor/react")).default;
  },
  { ssr: false, loading: () => <EditorSkeleton /> },
);
