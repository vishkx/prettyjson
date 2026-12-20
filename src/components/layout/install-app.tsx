"use client";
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
      <button
        className="font-medium underline underline-offset-4"
        onClick={() => {
          void request.prompt();
          setRequest(undefined);
        }}
      >
        Install PrettyJSON
      </button>
    )
  );
}
