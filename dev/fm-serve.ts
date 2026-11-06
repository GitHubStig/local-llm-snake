import type { Logger, Plugin, ProxyOptions } from "vite";

const FM_HOST = "127.0.0.1";
const FM_PORT = 1976;

/**
 * `fm serve` rejects any request whose Sec-Fetch-Site is `same-site` or
 * `cross-site` — which every browser sends on a cross-origin fetch — and has
 * no flag to change that. Routing it through the dev server at `/fm` makes the
 * browser's request same-origin, which it accepts (ADR-0007).
 */
const proxy: Record<string, ProxyOptions> = {
  "/fm": {
    target: `http://${FM_HOST}:${FM_PORT}`,
    changeOrigin: false,
    rewrite: (path) => path.replace(/^\/fm/, ""),
  },
};

/**
 * `fm serve` is started by hand, so it is usually not running, and every
 * model scan then fails to reach it. Vite reports that as an `http proxy
 * error` with a stack trace, which reads like a fault in the app. The app
 * already treats it as Apple being offline, so say that instead. Every other
 * error is logged as Vite would.
 */
function explainOffline(logger: Logger) {
  const logError = logger.error.bind(logger);
  logger.error = (msg, options) => {
    const err = options?.error as (Error & { code?: string; port?: number }) | null | undefined;
    if (err?.code === "ECONNREFUSED" && err.port === FM_PORT) {
      logger.warn(
        `Apple Foundation Models is offline: nothing is listening on ${FM_HOST}:${FM_PORT}. ` +
          "Run `fm serve` to use it; otherwise this can be ignored.",
        { timestamp: true },
      );
      return;
    }
    logError(msg, options);
  };
}

/** Apple's `fm serve`, reachable from the app at `/fm` in dev and preview. */
export function fmServe(): Plugin {
  return {
    name: "fm-serve",
    config: () => ({ server: { proxy }, preview: { proxy } }),
    configureServer: (server) => explainOffline(server.config.logger),
    configurePreviewServer: (server) => explainOffline(server.config.logger),
  };
}
