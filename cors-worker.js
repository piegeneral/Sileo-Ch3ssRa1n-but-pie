/**
 * Sileo by Pie — fixed-repository CORS bridge
 * Only proxies https://verback2308.github.io/repo/*
 */
const ALLOWED_ORIGIN = "https://piegeneral.github.io";
const UPSTREAM_ORIGIN = "https://verback2308.github.io";
const UPSTREAM_PREFIX = "/repo/";

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    if (origin !== ALLOWED_ORIGIN) {
      return new Response("Origin not allowed", { status: 403 });
    }
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors(origin) });
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405 });
    }

    let relativePath;
    try {
      relativePath = decodeURIComponent(url.pathname.replace(/^\/+/, ""));
    } catch {
      return new Response("Invalid path", { status: 400 });
    }
    if (!relativePath || relativePath.includes("\\") ||
        relativePath.split("/").some(part => part === "." || part === "..")) {
      return new Response("Invalid path", { status: 400 });
    }

    const upstreamUrl = new URL(UPSTREAM_PREFIX + relativePath, UPSTREAM_ORIGIN);
    const upstream = await fetch(upstreamUrl.toString(), {
      method: request.method,
      headers: { "Accept": request.headers.get("Accept") || "*/*" },
      redirect: "follow"
    });
    const headers = new Headers(upstream.headers);
    for (const [key, value] of Object.entries(cors(origin))) headers.set(key, value);
    headers.set("X-Content-Type-Options", "nosniff");
    headers.delete("Set-Cookie");
    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers
    });
  }
};
