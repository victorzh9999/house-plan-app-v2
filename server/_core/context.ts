import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { sdk } from "./sdk";

type CookieOptions = {
  domain?: string;
  httpOnly?: boolean;
  maxAge?: number;
  path?: string;
  sameSite?: boolean | "lax" | "strict" | "none";
  secure?: boolean;
};

export type RequestLike = {
  headers: Headers | Record<string, any>;
  hostname?: string;
  protocol?: string;
  secure?: boolean;
  url?: string;
};

export type CookieResponseLike = {
  cookie(name: string, value: string, options?: CookieOptions): void;
  clearCookie(name: string, options?: CookieOptions): void;
};

export type TrpcContext = {
  req: RequestLike;
  res: CookieResponseLike;
  user: User | null;
};

export async function createContext(opts: CreateExpressContextOptions): Promise<TrpcContext> {
  let user: User | null = null;

  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    // Authentication is optional for public procedures.
    user = null;
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}

export function createCookieResponse(headers: Headers): CookieResponseLike {
  const serializeOptions = (options: CookieOptions = {}) => {
    const output: string[] = [];
    if (options.maxAge !== undefined) output.push(`Max-Age=${Math.floor(options.maxAge / 1000)}`);
    if (options.domain) output.push(`Domain=${options.domain}`);
    output.push(`Path=${options.path ?? "/"}`);
    if (options.httpOnly) output.push("HttpOnly");
    if (options.secure) output.push("Secure");
    if (options.sameSite) {
      const sameSite = options.sameSite === true ? "Strict" : String(options.sameSite);
      output.push(`SameSite=${sameSite.charAt(0).toUpperCase()}${sameSite.slice(1).toLowerCase()}`);
    }
    return output.join("; ");
  };

  const appendCookie = (name: string, value: string, options: CookieOptions = {}) => {
    headers.append(
      "Set-Cookie",
      `${encodeURIComponent(name)}=${encodeURIComponent(value)}; ${serializeOptions(options)}`,
    );
  };

  return {
    cookie: appendCookie,
    clearCookie(name, options = {}) {
      appendCookie(name, "", { ...options, maxAge: 0 });
    },
  };
}

export async function createFetchContext(
  request: Request,
  responseHeaders: Headers,
): Promise<TrpcContext> {
  const req = {
    headers: request.headers,
    url: request.url,
  };
  let user: User | null = null;

  try {
    user = await sdk.authenticateRequest(req);
  } catch {
    user = null;
  }

  return {
    req,
    res: createCookieResponse(responseHeaders),
    user,
  };
}
