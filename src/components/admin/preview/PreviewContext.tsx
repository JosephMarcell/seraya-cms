"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { isFromPreview, type ToPreview } from "@/lib/preview-protocol";

export interface IsolatedSection {
  id: string;
  enabled: boolean;
}

interface PreviewApi {
  path: string;
  /** Monotonic key identifying the current iframe instance (changes on path, sheet, or minimize remounts). */
  frameKey: string;
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  /** Re-render the iframe with the latest saved draft. */
  refresh: () => void;
  /** Show only one home block in the preview (null shows the whole page). */
  isolate: (section: IsolatedSection | null) => void;
  isolated: IsolatedSection | null;
  /** True once the current iframe instance has applied isolation. */
  ready: boolean;
  /** Measured unscaled pixel height of the isolated section, or null if unknown/not isolated. */
  contentHeight: number | null;
  /** Mobile/tablet: full-screen preview sheet. */
  sheetOpen: boolean;
  setSheetOpen: (open: boolean) => void;
  /** Desktop (xl+): hide the sticky preview pane so the settings form expands to full width. */
  minimized: boolean;
  setMinimized: (minimized: boolean) => void;
}

const PreviewContext = createContext<PreviewApi | null>(null);

export function PreviewProvider({ path, children }: { path: string; children: React.ReactNode }) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const isolatedId = useRef<string | null>(null);
  const [isolated, setIsolated] = useState<IsolatedSection | null>(null);
  const [view, setView] = useState({ sheetOpen: false, minimized: false, gen: 0 });
  const { sheetOpen, minimized } = view;
  const setSheetOpen = useCallback((next: boolean) => {
    setView((prev) => (prev.sheetOpen === next ? prev : { ...prev, sheetOpen: next, gen: prev.gen + 1 }));
  }, []);
  const setMinimized = useCallback((next: boolean) => {
    setView((prev) => (prev.minimized === next ? prev : { ...prev, minimized: next, gen: prev.gen + 1 }));
  }, []);
  const frameKey = `${path}:${view.gen}`;
  const frameKeyRef = useRef(frameKey);
  useEffect(() => {
    frameKeyRef.current = frameKey;
  }, [frameKey]);
  const [syncedKey, setSyncedKey] = useState<string | null>(null);
  const [heightState, setHeightState] = useState<{ key: string; height: number } | null>(null);

  const send = useCallback((msg: ToPreview) => {
    iframeRef.current?.contentWindow?.postMessage(msg, window.location.origin);
  }, []);

  const refresh = useCallback(() => send({ source: "seraya-admin", type: "refresh" }), [send]);

  const isolate = useCallback(
    (section: IsolatedSection | null) => {
      const nextId = section ? section.id : null;
      isolatedId.current = nextId;
      if (nextId === null) setHeightState(null);
      setIsolated((prev) =>
        prev?.id === section?.id && prev?.enabled === section?.enabled ? prev : section,
      );
      send({ source: "seraya-admin", type: "isolate", id: nextId });
    },
    [send],
  );

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || !isFromPreview(event.data)) return;
      if (event.data.type === "ready") {
        if (isolatedId.current !== null) {
          send({ source: "seraya-admin", type: "isolate", id: isolatedId.current });
        } else {
          setSyncedKey(frameKeyRef.current);
        }
      }
      if (event.data.type === "isolated") {
        const key = frameKeyRef.current;
        setSyncedKey(key);
        const height = event.data.height;
        setHeightState(typeof height === "number" && height > 0 ? { key, height } : null);
      }
      if (event.data.type === "height") {
        const height = event.data.height;
        if (typeof height === "number" && height > 0) {
          const key = frameKeyRef.current;
          setHeightState((prev) => (prev?.key === key && prev.height === height ? prev : { key, height }));
        }
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [send]);

  const ready = syncedKey === frameKey;
  const contentHeight = heightState?.key === frameKey ? heightState.height : null;

  const api = useMemo<PreviewApi>(
    () => ({
      path,
      frameKey,
      iframeRef,
      refresh,
      isolate,
      isolated,
      ready,
      contentHeight,
      sheetOpen,
      setSheetOpen,
      minimized,
      setMinimized,
    }),
    [path, frameKey, refresh, isolate, isolated, ready, contentHeight, sheetOpen, setSheetOpen, minimized, setMinimized],
  );

  return <PreviewContext.Provider value={api}>{children}</PreviewContext.Provider>;
}

/** Null outside a PreviewProvider (e.g. product forms), so callers can use it optionally. */
export function usePreview(): PreviewApi | null {
  return useContext(PreviewContext);
}
