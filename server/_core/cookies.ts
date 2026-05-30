const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

type HeaderMap = Headers | Record<string, any>;
type RequestLike = {
  headers: HeaderMap;
  hostname?: string;
  protocol?: string;
  secure?: boolean;
  url?: string;
};

type CookieOptions = {
  domain?: string;
  httpOnly?: boolean;
  path?: string;
  sameSite?: "lax" | "strict" | "none";
  secure?: boolean;
};

function getHeader(headers: HeaderMap, key: string): string | undefined {
  if (headers instanceof Headers) return headers.get(key) ?? undefined;
  const value = headers[key] ?? headers[key.toLowerCase()];
  if (Array.isArray(value)) return value[0];
  return value;
}

function isIpAddress(host: string) {
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return true;
  return host.includes(":");
}

function getHostname(req: RequestLike) {
  if (req.hostname) return req.hostname;
  if (req.url) return new URL(req.url).hostname;
  const host = getHeader(req.headers, "x-forwarded-host") ?? getHeader(req.headers, "host") ?? "";
  return host.split(":")[0];
}

function isSecureRequest(req: RequestLike) {
  if (req.protocol === "https") return true;
  if (req.secure) return true;
  if (req.url && new URL(req.url).protocol === "https:") return true;

  const forwardedProto = getHeader(req.headers, "x-forwarded-proto");
  if (!forwardedProto) return false;

  return forwardedProto
    .split(",")
    .some((proto) => proto.trim().toLowerCase() === "https");
}

function getParentDomain(hostname: string): string | undefined {
  if (LOCAL_HOSTS.has(hostname) || isIpAddress(hostname)) {
    return undefined;
  }

  const parts = hostname.split(".");
  if (parts.length < 3) {
    return undefined;
  }

  return "." + parts.slice(-2).join(".");
}

export function getSessionCookieOptions(
  req: RequestLike,
): Pick<CookieOptions, "domain" | "httpOnly" | "path" | "sameSite" | "secure"> {
  const hostname = getHostname(req);
  const domain = getParentDomain(hostname);
  const isSecure = isSecureRequest(req);
  const isLocalhost = LOCAL_HOSTS.has(hostname);

  return {
    domain,
    httpOnly: true,
    path: "/",
    sameSite: isLocalhost ? "lax" : "none",
    secure: isSecure,
  };
}
