"use client";

import { useEffect, useRef, useState } from "react";

export function PwaRegister() {
  const [offline, setOffline] = useState(false);
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const reloading = useRef(false);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const forced = new URLSearchParams(window.location.search).has("sw");
    if (process.env.NODE_ENV !== "production" && !forced) return;

    const onControllerChange = () => {
      if (reloading.current) window.location.reload();
    };
    navigator.serviceWorker.addEventListener(
      "controllerchange",
      onControllerChange,
    );

    const register = () => {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          if (registration.waiting) setWaiting(registration.waiting);
          registration.addEventListener("updatefound", () => {
            const installing = registration.installing;
            installing?.addEventListener("statechange", () => {
              if (
                installing.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                setWaiting(registration.waiting);
              }
            });
          });
        })
        .catch(() => undefined);
    };

    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });

    return () => {
      window.removeEventListener("load", register);
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        onControllerChange,
      );
    };
  }, []);

  return (
    <div className="pwa-status" aria-live="polite">
      {offline && (
        <span className="pwa-pill pwa-pill--offline">
          Sem conexão · o progresso continua local
        </span>
      )}
      {waiting && (
        <button
          type="button"
          className="pwa-pill pwa-pill--update"
          onClick={() => {
            reloading.current = true;
            waiting.postMessage("SKIP_WAITING");
            window.setTimeout(() => window.location.reload(), 400);
          }}
        >
          Nova versão disponível · atualizar
        </button>
      )}
    </div>
  );
}
