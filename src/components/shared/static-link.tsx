"use client";

import { Capacitor } from "@capacitor/core";
import Link from "next/link";
import { useEffect, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from "react";

interface StaticLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  readonly href: string;
  readonly children: ReactNode;
}

/**
 * Converts an extensionless app route (e.g. `/learn/animals`, or a relative
 * `pathname+search+hash` reconstructed from an incoming URL) into the literal
 * static-export path the native WebView actually has on disk. Exported so
 * `DeepLinkHandler` can reuse the exact same rule for an incoming Android App
 * Link — the two need to agree byte-for-byte or a deep link would land on a
 * path this navigation doesn't.
 */
export function toNativeStaticHref(href: string): string {
  if (
    href.startsWith("#") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("http://") ||
    href.startsWith("https://")
  ) {
    return href;
  }

  const hashIndex = href.indexOf("#");
  const queryIndex = href.indexOf("?");
  const splitIndex = [hashIndex, queryIndex]
    .filter((index) => index >= 0)
    .sort((a, b) => a - b)[0];

  const path = splitIndex === undefined ? href : href.slice(0, splitIndex);
  const suffix = splitIndex === undefined ? "" : href.slice(splitIndex);

  if (path === "" || path === "/") {
    return `/index.html${suffix}`;
  }

  const lastSegment = path.split("/").pop() ?? "";

  if (lastSegment.includes(".")) {
    return href;
  }

  return `${path}.html${suffix}`;
}

/** Strips the static-export `.html`/`index.html` suffix so paths compare like real routes. */
export function normalizePathname(pathname: string): string {
  let path = pathname;
  if (path.endsWith("/index.html")) {
    path = path.slice(0, -"/index.html".length) || "/";
  } else if (path.endsWith(".html")) {
    path = path.slice(0, -".html".length);
  }
  if (path.length > 1 && path.endsWith("/")) {
    path = path.slice(0, -1);
  }
  return path === "" ? "/" : path;
}

/**
 * True when `href` points at the page currently on screen (same path, query,
 * and hash). Tapping the tab you're already on does nothing, like a native
 * tab bar, instead of redrawing the page.
 */
export function isCurrentLocation(href: string): boolean {
  if (
    href.startsWith("#") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("http://") ||
    href.startsWith("https://")
  ) {
    return false;
  }

  const target = new URL(href, window.location.href);
  return (
    normalizePathname(target.pathname) === normalizePathname(window.location.pathname) &&
    target.search === window.location.search &&
    target.hash === window.location.hash
  );
}

export function StaticLink({
  href,
  children,
  onClick,
  target,
  ...props
}: StaticLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);

    if (event.defaultPrevented || target === "_blank") {
      return;
    }

    if (isCurrentLocation(href)) {
      event.preventDefault();
      return;
    }

    // Otherwise Next's `<Link>` does its normal client-side transition, on
    // the web and in both native apps. In the apps that fetches the target
    // page's static payload (`/games.txt`, a real file in the export), so
    // screens change instantly instead of reloading the whole document
    // (white flash, lost sounds and animations). If that fetch ever fails,
    // Next falls back to loading the URL itself, and
    // `useRecoverExtensionlessUrl` below sends that to the right file.
  }

  return (
    <Link href={href} target={target} {...props} onClick={handleClick}>
      {children}
    </Link>
  );
}

/**
 * Native apps only. After a client-side navigation the WebView's URL is the
 * extensionless route (e.g. `https://localhost/games`). If the document is
 * ever reloaded at that URL — the system kills the WebView's process in the
 * background, or Next falls back to a full navigation — Capacitor serves the
 * root `index.html` for any extensionless path, so the Home page would
 * render under the `/games` URL. This runs once per document load and swaps
 * such a URL for its real static file (`/games.html`). A no-op on the web
 * and on every normal launch (which starts at `/`).
 */
export function useRecoverExtensionlessUrl() {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const { pathname, search, hash } = window.location;
    const relative = `${pathname}${search}${hash}`;
    const staticHref = toNativeStaticHref(relative);

    if (normalizePathname(pathname) !== "/" && staticHref !== relative) {
      window.location.replace(staticHref);
    }
  }, []);
}
