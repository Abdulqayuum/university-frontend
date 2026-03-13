/**
 * API Configuration
 * -----------------
 * Development can point at a local API via VITE_API_BASE_URL.
 * In production, if the baked env still points at localhost, fall back to the
 * current origin so deployments like https://www.qalintech.shop use /api.
 */

const envApiBase = import.meta.env.VITE_API_BASE_URL as string | undefined;
const hasWindow = typeof window !== "undefined";
const currentOrigin = hasWindow ? window.location.origin : undefined;
const currentHost = hasWindow ? window.location.hostname : undefined;
const isLocalHost = currentHost === "localhost" || currentHost === "127.0.0.1";
const envPointsToLocal =
  Boolean(envApiBase) && /localhost|127\.0\.0\.1/i.test(envApiBase ?? "");

export const API_BASE_URL: string | undefined = (() => {
  if (!hasWindow) {
    return envApiBase;
  }

  if (!isLocalHost && (!envApiBase || envPointsToLocal)) {
    return `${currentOrigin}/api`;
  }

  if (envApiBase) {
    return envApiBase;
  }

  if (isLocalHost) {
    return "http://localhost:4000/api";
  }

  return `${currentOrigin}/api`;
})();

/** True when the app is configured to talk to the Node.js API */
export const USE_REST_API = Boolean(API_BASE_URL && API_BASE_URL.length > 0);

