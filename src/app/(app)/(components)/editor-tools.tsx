"use client";

import { useState, useEffect, useRef } from "react";
import { Braces, Plus, X, Play, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Kbd } from "@/components/ui/kbd";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { operations, privateInput, type Operation } from "@/lib/tool-list";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandItem,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { JsonGraph } from "./json-graph";

const sessionKey = "prettyjson.session.v1";
const downloads = { XML: "xml", TOML: "toml", JavaScript: "mjs" };

const storageKey = "prettyjson.history.v1";
export function EditorTools({
  input,
  onChange,
}: {
  input: string;
  onChange: (text: string) => void;
}) {
  const [confirmClose, setConfirmClose] = useState(false);
  const [tabs, setTabs] = useState([""]);
  const [palette, setPalette] = useState(false);
  const [graph, setGraph] = useState(false);
  const [restore, setRestore] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [tool, setTool] = useState<Operation>("Repair");
  const [path, setPath] = useState("$");
  const [schema, setSchema] = useState('{"type":"object"}');
  const [history, setHistory] = useState<string[]>([]);
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const currentInput = useRef(input);
  useEffect(() => {
    currentInput.current = input;
  }, [input]);
  const job = useRef<Worker | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        if (!new URLSearchParams(location.search).has("id")) {
          const savedTabs = JSON.parse(
            sessionStorage.getItem(sessionKey) ?? "null",
          );
          if (
            Array.isArray(savedTabs?.tabs) &&
            savedTabs.tabs.every((x: unknown) => typeof x === "string") &&
            Number.isInteger(savedTabs.active) &&
            typeof savedTabs.tabs[savedTabs.active] === "string"
          ) {
            setTabs(savedTabs.tabs);
            setActive(savedTabs.active);
            onChange(savedTabs.tabs[savedTabs.active]);
            setRestore(true);
          }
        }
        const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
        if (
          Array.isArray(saved) &&
          saved.every((item) => typeof item === "string")
        ) {
          setHistory(saved.slice(0, 5));
          setEnabled(true);
        }
      } catch {
        /* Storage can be disabled. */
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      job.current?.terminate();
      job.current = null;
    };
  }, [onChange]);

  useEffect(() => {
    if (!restore || new URLSearchParams(location.search).has("id")) return;
    const persist = () => {
      try {
        const snapshot = tabs
          .map((tab, i) => (i === active ? input : tab))
          .map((text) => (privateInput(text) ? "" : text));
        if (snapshot.reduce((total, tab) => total + tab.length, 0) > 2000000)
          throw Error();
        sessionStorage.setItem(
          sessionKey,
          JSON.stringify({ tabs: snapshot, active }),
        );
      } catch {
        setRestore(false);
        try {
          sessionStorage.removeItem(sessionKey);
        } catch {
          /* blocked storage */
        }
        toast.error(
          "Session too large or storage unavailable. Restoration disabled.",
        );
      }
    };
    const timer = setTimeout(persist, 150);
    window.addEventListener("pagehide", persist);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", persist);
    };
  }, [restore, tabs, active, input]);

  useEffect(() => {
    if (
      input.length > 200000 ||
      privateInput(input) ||
      new URLSearchParams(location.search).has("id")
    )
      return;
    if (!enabled || !input.trim() || input.length > 200000) return;
    const timer = setTimeout(() => {
      try {
        JSON.parse(input);
      } catch {
        return;
      }
      const next = [input, ...history.filter((item) => item !== input)].slice(
        0,
        5,
      );
      if (history[0] === input) return;
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
        setHistory(next);
      } catch {
        toast.error("Could not save history");
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [enabled, input, history]);

  function select(index: number, text = "") {
    const next = [...tabs];
    next[active] = input;
    if (index === tabs.length) next.push(text);
    setTabs(next);
    setActive(index);
    onChange(next[index]);
  }

  function closeTab() {
    if (tabs.length < 2 || busy) return;
    if (input) return setConfirmClose(true);
    discardTab();
  }

  function discardTab() {
    const next = tabs.filter((_, i) => i !== active);
    const index = Math.min(active, next.length - 1);
    setActive(index);
    setTabs(next);
    onChange(next[index]);
  }

  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (confirmClose) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && !busy) {
        e.preventDefault();
        setPalette(true);
        return;
      }
      if (!e.altKey || e.ctrlKey || e.metaKey || busy || e.repeat) return;
      if (document.querySelector('[role="dialog"],[role="alertdialog"]'))
        return;
      const key = e.code.replace(/^(Key|Digit)/, "").toLowerCase();
      if (key === "n") select(tabs.length);
      else if (key === "w") closeTab();
      else if (/^[1-9]$/.test(key) && Number(key) <= tabs.length)
        select(Number(key) - 1);
      else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  });

  useEffect(() => {
    document
      .querySelector("[data-json-tabs] [aria-pressed=true]")
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);

  function run(action: Operation = tool) {
    if (action === "Graph") {
      if (input.length > 1000000)
        return toast.error("Graph supports up to one million characters");
      try {
        const root = JSON.parse(input);
        if (!root || typeof root !== "object") throw Error();
        setGraph(true);
      } catch {
        toast.error("Graph requires a JSON object or array");
      }
      return;
    }
    let worker: Worker;
    try {
      worker = new Worker(new URL("./tools.worker.ts", import.meta.url));
    } catch {
      toast.error("Worker unavailable");
      return;
    }
    job.current = worker;
    setBusy(true);
    const timeout = setTimeout(() => finish("Operation timed out"), 5000);
    function finish(error?: string, output?: string, file?: string) {
      clearTimeout(timeout);
      worker.terminate();
      if (job.current !== worker) return;
      job.current = null;
      setBusy(false);
      if (currentInput.current !== input)
        return toast.error("Input changed. Run again.");
      if (error) toast.error(error);
      else if (file !== undefined && action in downloads) {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(
          new Blob([file], { type: "text/plain;charset=utf-8" }),
        );
        link.download =
          "prettyjson." + downloads[action as keyof typeof downloads];
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      } else if (action === "Schema") toast.success("Matches the schema");
      else if (output) select(tabs.length, output);
    }
    worker.onerror = () => finish("Unable to process input");
    worker.onmessage = ({ data }) => finish(data.error, data.output, data.file);
    worker.postMessage({
      input,
      action,
      arg: action === "Schema" ? schema : action === "Search" ? query : path,
    });
  }

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border bg-muted/30 p-2 text-xs">
      <div
        data-json-tabs
        role="group"
        aria-label="Documents"
        className="flex min-w-0 max-w-full items-center gap-1 overflow-x-auto sm:max-w-[40%]"
      >
        {tabs.map((_, i) => (
          <Button
            key={i}
            disabled={busy}
            aria-pressed={active === i}
            title={i < 9 ? "Alt+" + (i + 1) : undefined}
            variant={active === i ? "outline" : "ghost"}
            size="sm"
            className="shrink-0"
            onClick={() => select(i)}
          >
            <Braces size={14} /> JSON {i + 1}
          </Button>
        ))}
      </div>
      <Button
        title="New tab (Alt+N)"
        aria-label="New tab"
        variant="outline"
        size="icon"
        disabled={busy}
        onClick={() => select(tabs.length)}
      >
        <Plus size={15} />
      </Button>
      {tabs.length > 1 && (
        <Button
          variant="outline"
          size="icon"
          disabled={busy}
          title="Close tab (Alt+W)"
          onClick={closeTab}
        >
          <X size={15} />
          <span className="sr-only">Close tab</span>
        </Button>
      )}
      <Button
        variant="outline"
        size="sm"
        disabled={busy}
        onClick={() => setPalette(true)}
        title="Open command palette"
      >
        Commands <Kbd className="text-muted-foreground">Ctrl K</Kbd>
      </Button>
      <AlertDialog open={confirmClose} onOpenChange={setConfirmClose}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Close JSON {active + 1}?</AlertDialogTitle>
            <AlertDialogDescription>
              Closing this tab discards its contents. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={discardTab}>
              Discard tab
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Dialog open={palette} onOpenChange={setPalette}>
        <DialogContent className="p-2">
          <DialogTitle className="sr-only">Commands</DialogTitle>
          <DialogDescription className="sr-only">
            Choose an editor tool
          </DialogDescription>
          <Command>
            <CommandInput placeholder="Find a tool…" />
            <CommandList>
              <CommandEmpty>No matching tools</CommandEmpty>
              <CommandItem
                onSelect={() => {
                  setPalette(false);
                  select(tabs.length);
                }}
              >
                New tab
              </CommandItem>
              {operations.map((name) => (
                <CommandItem
                  key={name}
                  onSelect={() => {
                    setPalette(false);
                    setTool(name);
                    if (
                      input.trim() &&
                      !["JSONPath", "Schema", "Search"].includes(name)
                    )
                      run(name);
                  }}
                >
                  {name in downloads ? "Download " : ""}
                  {name}
                </CommandItem>
              ))}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
      {graph && <JsonGraph input={input} close={() => setGraph(false)} />}
      <Select
        disabled={busy}
        value={tool}
        onValueChange={(name) => setTool(name as Operation)}
      >
        <SelectTrigger aria-label="JSON tool" className="min-w-36 sm:ml-auto">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          {operations.map((name) => (
            <SelectItem key={name} value={name}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {tool === "Search" && (
        <Input
          type="search"
          className="min-w-36 flex-1"
          aria-label="Search keys, values and paths"
          placeholder="Key, value or path"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      )}
      {tool === "JSONPath" && (
        <Input
          className="min-w-36 flex-1 font-mono"
          aria-label="JSONPath expression"
          value={path}
          onChange={(e) => setPath(e.target.value)}
        />
      )}
      <Button
        size="default"
        disabled={busy || !input.trim()}
        onClick={() => run()}
      >
        <Play size={13} />
        {busy
          ? "Working…"
          : tool === "Schema"
            ? "Validate"
            : tool === "Graph"
              ? "Explore"
              : tool in downloads
                ? "Download"
                : "Run in new tab"}
      </Button>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline">
            <History />
            Storage{restore || enabled ? " · On" : ""}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          aria-label="Storage options"
          className="gap-4 p-4"
        >
          <Label
            className="flex items-center gap-2"
            title="Stores tabs in this browser session until closed. Avoid sensitive data."
          >
            <Checkbox
              checked={restore}
              onCheckedChange={(checked) => {
                try {
                  if (checked !== true) sessionStorage.removeItem(sessionKey);
                  else if (new URLSearchParams(location.search).has("id"))
                    return toast.error(
                      "Restoration is disabled on shared links",
                    );
                  setRestore(checked === true);
                } catch {
                  toast.error("Session storage unavailable");
                }
              }}
            />
            Restore tabs
          </Label>
          <Label className="flex items-center gap-2">
            <Checkbox
              checked={enabled}
              onCheckedChange={(checked) => {
                try {
                  if (checked === true) localStorage.setItem(storageKey, "[]");
                  else localStorage.removeItem(storageKey);
                  setHistory([]);
                  setEnabled(checked === true);
                } catch {
                  toast.error("Browser storage unavailable");
                }
              }}
            />
            Save last 5 locally
          </Label>
          {enabled && (
            <Select
              value=""
              disabled={busy || !history.length}
              onValueChange={(value) => {
                if (value) select(tabs.length, history[Number(value)]);
              }}
            >
              <SelectTrigger aria-label="Recent JSON" className="w-full">
                <SelectValue
                  placeholder={
                    history.length ? "Recent JSON" : "No recent documents"
                  }
                />
              </SelectTrigger>
              <SelectContent position="popper" className="max-w-72">
                {history.map((text, i) => (
                  <SelectItem key={i} value={String(i)}>
                    <span className="block max-w-52 truncate">
                      {i + 1}. {text.slice(0, 50)}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <span className="text-muted-foreground">
            Avoid saving sensitive documents.
          </span>
        </PopoverContent>
      </Popover>
      {tool === "Schema" && (
        <Textarea
          aria-label="JSON Schema"
          className="basis-full rounded-md border p-2 font-mono"
          value={schema}
          onChange={(e) => setSchema(e.target.value)}
        />
      )}
    </div>
  );
}
