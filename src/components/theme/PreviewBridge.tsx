"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { isToPreview, type FromPreview } from "@/lib/preview-protocol";

/**
 * Runs inside the admin's live preview iframe (Draft Mode only):
 * refreshes when the draft autosaves and isolates the home section being edited.
 */
export function PreviewBridge() {
  const router = useRouter();
  const styleRef = useRef<HTMLStyleElement | null>(null);

  useEffect(() => {
    if (window.self === window.top) return; // opened in a normal tab
    const root = document.documentElement;
    root.dataset.embedded = "true";

    const style = document.createElement("style");
    document.head.appendChild(style);
    styleRef.current = style;

    const post = (msg: FromPreview) => window.parent.postMessage(msg, window.location.origin);

    let activeSelector: string | null = null;
    let observedEl: Element | null = null;
    let lastHeight: number | null = null;

    const measureHeight = (el: Element | null) => {
      if (!el) return null;
      const height = Math.ceil(el.getBoundingClientRect().height);
      return height > 0 ? height : null;
    };

    const ro = new ResizeObserver(() => {
      if (!activeSelector || !observedEl) return;
      const height = measureHeight(observedEl);
      if (height !== null && height !== lastHeight) {
        lastHeight = height;
        post({ source: "seraya-preview", type: "height", height });
      }
    });

    const syncTarget = (emitIsolated: boolean) => {
      if (!activeSelector) return;
      const el = document.querySelector(activeSelector);
      if (el !== observedEl) {
        ro.disconnect();
        observedEl = el;
        if (el) ro.observe(el);
      }
      const height = measureHeight(el);
      if (emitIsolated) {
        lastHeight = height;
        post({ source: "seraya-preview", type: "isolated", height });
      } else if (height !== null && height !== lastHeight) {
        lastHeight = height;
        post({ source: "seraya-preview", type: "height", height });
      }
    };

    const mo = new MutationObserver(() => syncTarget(false));

    const clearIsolation = () => {
      activeSelector = null;
      observedEl = null;
      lastHeight = null;
      ro.disconnect();
      mo.disconnect();
      delete root.dataset.isolated;
      style.textContent = "";
    };

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || !isToPreview(event.data)) return;
      const msg = event.data;
      if (msg.type === "refresh") router.refresh();
      if (msg.type === "isolate") {
        // A style rule (not a DOM attribute) so isolation survives React re-renders after refresh.
        if (msg.id) {
          const id = CSS.escape(msg.id);
          activeSelector = `[data-block="${id}"]`;
          observedEl = null;
          lastHeight = null;
          ro.disconnect();
          mo.disconnect();
          root.dataset.isolated = "true";
          style.textContent = `html[data-isolated],html[data-isolated] body{height:auto!important;min-height:0!important;overflow:hidden!important}body>header,body>footer,[data-block]:not([data-block="${id}"]){display:none!important}[data-block="${id}"]{margin-top:0!important}`;
          window.scrollTo({ top: 0, behavior: "instant" });
          window.dispatchEvent(new Event("resize"));
          mo.observe(document.querySelector("main") ?? document.body, { childList: true, subtree: true });
          syncTarget(true);
        } else {
          clearIsolation();
          post({ source: "seraya-preview", type: "isolated", height: null });
        }
      }
    };

    // Keep the iframe on the previewed page instead of following storefront links.
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("a[href]")) event.preventDefault();
    };

    window.addEventListener("message", onMessage);
    document.addEventListener("click", onClick, true);
    post({ source: "seraya-preview", type: "ready" });
    return () => {
      window.removeEventListener("message", onMessage);
      document.removeEventListener("click", onClick, true);
      ro.disconnect();
      mo.disconnect();
      delete root.dataset.isolated;
      style.remove();
      delete root.dataset.embedded;
    };
  }, [router]);

  return null;
}
