"use client";

import { Button } from "@/components/ui/button";
import { useState } from "react";
import { LosslessNumber } from "lossless-json";
import { readJson } from "@/lib/exact-json";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

type Node = { name: string; value: unknown };

export function JsonGraph({
  input,
  close,
}: {
  input: string;
  close: () => void;
}) {
  const [trail, setTrail] = useState<Node[]>(() => [
    { name: "$", value: readJson(input) },
  ]);
  const [page, setPage] = useState(0);
  const node = trail[trail.length - 1];
  const entries = Object.entries(node.value as object);
  const visible = entries.slice(page * 12, page * 12 + 12);
  const mid = visible.length * 22;
  function move(next: Node[]) {
    setTrail(next);
    setPage(0);
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-auto sm:max-w-3xl">
        <DialogTitle>JSON graph</DialogTitle>
        <DialogDescription>
          Choose an object or array to explore its children.
        </DialogDescription>
        <div className="flex gap-2 overflow-x-auto font-mono text-sm">
          {trail.map(({ name }, i) => (
            <Button variant="ghost" size="sm"
              key={i}
              className="h-auto p-1 shrink-0 rounded bg-muted px-2 py-1"
              onClick={() => move(trail.slice(0, i + 1))}
            >
              {name}
            </Button>
          ))}
        </div>
        <div className="overflow-auto">
          <div className="grid min-w-[460px] grid-cols-[110px_70px_1fr] items-center">
            <span
              className="truncate rounded-lg bg-primary p-3 font-mono text-primary-foreground"
              title={node.name}
            >
              {node.name}
            </span>
            <svg
              aria-hidden
              width="70"
              height={Math.max(44, mid * 2)}
              className="text-muted-foreground"
            >
              {visible.map(([name], i) => (
                <path
                  key={name}
                  d={
                    "M0 " +
                    mid +
                    " C35 " +
                    mid +
                    " 35 " +
                    (i * 44 + 22) +
                    " 70 " +
                    (i * 44 + 22)
                  }
                  stroke="currentColor"
                  fill="none"
                />
              ))}
            </svg>
            <div className="min-w-0">
              {visible.map(([name, value]) => {
                const branch =
                  value !== null &&
                  typeof value === "object" &&
                  !(value instanceof LosslessNumber);
                const label = branch
                  ? (Array.isArray(value) ? "Array" : "Object") +
                    " (" +
                    Object.keys(value as object).length +
                    ") ›"
                  : String(value);
                return (
                  <div key={name} className="flex h-11 items-center">
                    <Button variant="ghost" size="sm"
                      disabled={!branch}
                      title={name + " • " + label}
                      className="h-auto flex w-full min-w-0 shrink justify-between gap-3 rounded-md border px-3 py-2 font-mono text-xs enabled:hover:bg-muted"
                      onClick={() => move([...trail, { name, value }])}
                    >
                      <strong className="truncate">{name}</strong>
                      <span className="truncate text-muted-foreground">
                        {label}
                      </span>
                    </Button>
                  </div>
                );
              })}
              {!entries.length && "Empty container"}
            </div>
          </div>
        </div>
        {entries.length > 12 && (
          <div className="flex justify-between">
            <Button variant="ghost" size="sm" disabled={!page} onClick={() => setPage(page - 1)}>
              Previous
            </Button>
            {page + 1} / {Math.ceil(entries.length / 12)}
            <Button variant="ghost" size="sm"
              disabled={(page + 1) * 12 >= entries.length}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
