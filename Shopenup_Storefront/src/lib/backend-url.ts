const DEFAULT_BACKEND_URL = "http://localhost:9000";
const BACKEND_PORT = "9000";

function getEnvBackendUrl(): string {
  return process.env.NEXT_PUBLIC_SHOPENUP_BACKEND_URL || DEFAULT_BACKEND_URL;
}

/** Resolve API host from the current browser location (LAN IP, localhost, etc.). */
export function getBackendUrl(): string {
  if (typeof window !== "undefined") {
    const { hostname, protocol } = window.location;

    if (hostname !== "localhost" && hostname !== "127.0.0.1") {
      return `${protocol}//${hostname}:${BACKEND_PORT}`;
    }
  }

  return getEnvBackendUrl();
}

/** Rewrite localhost static URLs so images load when the storefront is opened via LAN IP. */
export function rewriteBackendAssetUrl(url: string): string {
  if (!url || typeof window === "undefined") {
    return url;
  }

  const { hostname, protocol } = window.location;
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return url;
  }

  return url.replace(
    /^https?:\/\/(localhost|127\.0\.0\.1):9000/,
    `${protocol}//${hostname}:${BACKEND_PORT}`
  );
}
