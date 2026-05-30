import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { COOKIE_NAME, ONE_YEAR_MS } from "../shared/const";
import { appRouter } from "./routers";
import { configureDatabase } from "./db";
import { configureEnv, ENV } from "./_core/env";
import { createCookieResponse, createFetchContext } from "./_core/context";
import { getSessionCookieOptions } from "./_core/cookies";
import { sdk } from "./_core/sdk";
import { getUserByOpenId, upsertUser } from "./db";

type Env = Record<string, string | undefined> & {
  ASSETS: { fetch(request: Request): Promise<Response> };
  DB: unknown;
  UPLOADS?: {
    get(key: string): Promise<{
      body: ReadableStream;
      httpMetadata?: { contentType?: string };
    } | null>;
    put(
      key: string,
      value: ArrayBuffer,
      options?: { httpMetadata?: { contentType?: string } },
    ): Promise<unknown>;
  };
};

function json(data: unknown, init: ResponseInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("content-type", "application/json; charset=utf-8");
  return new Response(JSON.stringify(data), { ...init, headers });
}

function getQueryParam(url: URL, key: string): string | undefined {
  return url.searchParams.get(key) ?? undefined;
}

function buildUserResponse(user: any) {
  return {
    id: user?.id ?? null,
    openId: user?.openId ?? null,
    name: user?.name ?? null,
    email: user?.email ?? null,
    loginMethod: user?.loginMethod ?? null,
    role: user?.role ?? "user",
    status: user?.status ?? "active",
    lastSignedIn: (user?.lastSignedIn ?? new Date()).toISOString(),
  };
}

async function syncOAuthUser(userInfo: {
  openId?: string | null;
  name?: string | null;
  email?: string | null;
  loginMethod?: string | null;
  platform?: string | null;
}) {
  if (!userInfo.openId) {
    throw new Error("openId missing from user info");
  }

  await upsertUser({
    openId: userInfo.openId,
    name: userInfo.name || null,
    email: userInfo.email ?? null,
    loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
    lastSignedIn: new Date(),
  });

  return getUserByOpenId(userInfo.openId);
}

async function handleOAuthCallback(request: Request) {
  const url = new URL(request.url);
  const code = getQueryParam(url, "code");
  const state = getQueryParam(url, "state");

  if (!code || !state) {
    return json({ error: "code and state are required" }, { status: 400 });
  }

  const tokenResponse = await sdk.exchangeCodeForToken(code, state);
  const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
  await syncOAuthUser(userInfo);

  const sessionToken = await sdk.createSessionToken(userInfo.openId!, {
    name: userInfo.name || "",
    expiresInMs: ONE_YEAR_MS,
  });

  const headers = new Headers({
    location: ENV.appBaseUrl || url.origin,
  });
  createCookieResponse(headers).cookie(COOKIE_NAME, sessionToken, {
    ...getSessionCookieOptions({ headers: request.headers, url: request.url }),
    maxAge: ONE_YEAR_MS,
  });

  return new Response(null, { status: 302, headers });
}

async function handleOAuthMobile(request: Request) {
  const url = new URL(request.url);
  const code = getQueryParam(url, "code");
  const state = getQueryParam(url, "state");

  if (!code || !state) {
    return json({ error: "code and state are required" }, { status: 400 });
  }

  const tokenResponse = await sdk.exchangeCodeForToken(code, state);
  const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
  const user = await syncOAuthUser(userInfo);
  const sessionToken = await sdk.createSessionToken(userInfo.openId!, {
    name: userInfo.name || "",
    expiresInMs: ONE_YEAR_MS,
  });

  const headers = new Headers();
  createCookieResponse(headers).cookie(COOKIE_NAME, sessionToken, {
    ...getSessionCookieOptions({ headers: request.headers, url: request.url }),
    maxAge: ONE_YEAR_MS,
  });

  return json({ app_session_id: sessionToken, user: buildUserResponse(user) }, { headers });
}

async function handleAuthSession(request: Request) {
  const user = await sdk.authenticateRequest(request);
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return json({ error: "Bearer token required" }, { status: 400 });
  }

  const headers = new Headers();
  createCookieResponse(headers).cookie(COOKIE_NAME, authHeader.slice("Bearer ".length).trim(), {
    ...getSessionCookieOptions({ headers: request.headers, url: request.url }),
    maxAge: ONE_YEAR_MS,
  });

  return json({ success: true, user: buildUserResponse(user) }, { headers });
}

async function handleLogout(request: Request) {
  const headers = new Headers();
  createCookieResponse(headers).clearCookie(COOKIE_NAME, {
    ...getSessionCookieOptions({ headers: request.headers, url: request.url }),
  });
  return json({ success: true }, { headers });
}

async function handleUpload(request: Request, env: Env) {
  if (!env.UPLOADS) {
    return json({ error: "R2 bucket binding UPLOADS is not configured" }, { status: 500 });
  }

  const user = await sdk.authenticateRequest(request);
  if (user.role !== "admin") {
    return json({ error: "Admin access required" }, { status: 403 });
  }

  const form = (await request.formData()) as any;
  const file = form.get("file");
  if (!(file instanceof File)) {
    return json({ error: "No file uploaded" }, { status: 400 });
  }

  const productName = String(form.get("productName") || "temp");
  const safeName = productName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const ext = file.name.includes(".") ? file.name.slice(file.name.lastIndexOf(".")).toLowerCase() : "";
  const key = `assets/images/products/${safeName}/${Date.now()}-${crypto.randomUUID()}${ext}`;
  const data = await file.arrayBuffer();

  await env.UPLOADS.put(key, data, {
    httpMetadata: { contentType: file.type || "application/octet-stream" },
  });

  return json({
    url: `/${key}`,
    filename: key.split("/").pop(),
    size: file.size,
    mimetype: file.type,
  });
}

async function serveAssetOrUpload(request: Request, env: Env) {
  const assetResponse = await env.ASSETS.fetch(request);
  if (assetResponse.status !== 404 || !env.UPLOADS) {
    return assetResponse;
  }

  const key = decodeURIComponent(new URL(request.url).pathname.replace(/^\/+/, ""));
  const object = await env.UPLOADS.get(key);
  if (!object) {
    return assetResponse;
  }

  const headers = new Headers();
  if (object.httpMetadata?.contentType) {
    headers.set("content-type", object.httpMetadata.contentType);
  }
  headers.set("cache-control", "public, max-age=31536000, immutable");
  return new Response(object.body, { headers });
}

function configureRuntime(env: Env) {
  const vars: Record<string, string | undefined> = { NODE_ENV: "production" };
  for (const [key, value] of Object.entries(env)) {
    if (typeof value === "string") vars[key] = value;
  }
  configureEnv(vars);
  configureDatabase({ d1: env.DB });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    configureRuntime(env);

    const url = new URL(request.url);

    try {
      if (url.pathname === "/api/health") {
        return json({ ok: true, timestamp: Date.now() });
      }

      if (url.pathname.startsWith("/api/trpc")) {
        const responseHeaders = new Headers();
        return fetchRequestHandler({
          endpoint: "/api/trpc",
          req: request,
          router: appRouter,
          createContext: () => createFetchContext(request, responseHeaders),
          responseMeta: () => ({ headers: responseHeaders }),
        });
      }

      if (url.pathname === "/api/oauth/callback" && request.method === "GET") {
        return handleOAuthCallback(request);
      }

      if (url.pathname === "/api/oauth/mobile" && request.method === "GET") {
        return handleOAuthMobile(request);
      }

      if (url.pathname === "/api/auth/me" && request.method === "GET") {
        const user = await sdk.authenticateRequest(request);
        return json({ user: buildUserResponse(user) });
      }

      if (url.pathname === "/api/auth/logout" && request.method === "POST") {
        return handleLogout(request);
      }

      if (url.pathname === "/api/auth/session" && request.method === "POST") {
        return handleAuthSession(request);
      }

      if (url.pathname === "/api/upload" && request.method === "POST") {
        return handleUpload(request, env);
      }

      if (url.pathname.startsWith("/assets/")) {
        return serveAssetOrUpload(request, env);
      }

      return env.ASSETS.fetch(request);
    } catch (error) {
      console.error("[worker] request failed", error);
      return json(
        { error: error instanceof Error ? error.message : "Internal server error" },
        { status: 500 },
      );
    }
  },
};
