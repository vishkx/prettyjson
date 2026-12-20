"use client";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
type InstallEvent = Event & { prompt(): Promise<unknown> };
export function InstallApp() {
  const [request, setRequest] = useState<InstallEvent>();
  useEffect(() => {
    function ready(event: Event) {
      event.preventDefault();
      setRequest(event as InstallEvent);
    }
    function clear() {
      setRequest(undefined);
    }
    window.addEventListener("beforeinstallprompt", ready);
    window.addEventListener("appinstalled", clear);
    return () => {
      window.removeEventListener("beforeinstallprompt", ready);
      window.removeEventListener("appinstalled", clear);
    };
  }, []);
  return (
    request && (
      <Button variant="link" size="sm"
        className="h-auto p-0 text-inherit font-medium underline underline-offset-4"
        onClick={() => {
          void request.prompt();
          setRequest(undefined);
        }}
      >
        Install PrettyJSON
      </Button>
    )
  );
}
