type RuntimeEnv = Record<string, string | undefined>;

const processEnv = (): RuntimeEnv => {
  if (typeof process === "undefined" || !process.env) return {};
  return process.env;
};

const read = (env: RuntimeEnv, key: string, fallback = "") => env[key] ?? fallback;

const initialEnv = processEnv();

export const ENV = {
  appId: read(initialEnv, "EXPO_PUBLIC_APP_ID", read(initialEnv, "VITE_APP_ID")),
  cookieSecret: read(initialEnv, "JWT_SECRET"),
  databaseUrl: read(initialEnv, "DATABASE_URL"),
  oAuthServerUrl: read(
    initialEnv,
    "OAUTH_SERVER_URL",
    read(initialEnv, "EXPO_PUBLIC_OAUTH_SERVER_URL"),
  ),
  ownerOpenId: read(initialEnv, "OWNER_OPEN_ID", read(initialEnv, "EXPO_PUBLIC_OWNER_OPEN_ID")),
  isProduction: read(initialEnv, "NODE_ENV") === "production",
  forgeApiUrl: read(initialEnv, "BUILT_IN_FORGE_API_URL"),
  forgeApiKey: read(initialEnv, "BUILT_IN_FORGE_API_KEY"),
  paypalClientId: read(initialEnv, "PAYPAL_CLIENT_ID"),
  paypalClientSecret: read(initialEnv, "PAYPAL_CLIENT_SECRET"),
  paypalMode: read(initialEnv, "PAYPAL_MODE", "sandbox") as "sandbox" | "live",
  appBaseUrl: read(initialEnv, "APP_BASE_URL"),
};

export function configureEnv(env: RuntimeEnv) {
  ENV.appId = read(env, "EXPO_PUBLIC_APP_ID", read(env, "VITE_APP_ID", ENV.appId));
  ENV.cookieSecret = read(env, "JWT_SECRET", ENV.cookieSecret);
  ENV.databaseUrl = read(env, "DATABASE_URL", ENV.databaseUrl);
  ENV.oAuthServerUrl = read(
    env,
    "OAUTH_SERVER_URL",
    read(env, "EXPO_PUBLIC_OAUTH_SERVER_URL", ENV.oAuthServerUrl),
  );
  ENV.ownerOpenId = read(env, "OWNER_OPEN_ID", read(env, "EXPO_PUBLIC_OWNER_OPEN_ID", ENV.ownerOpenId));
  ENV.isProduction = read(env, "NODE_ENV", ENV.isProduction ? "production" : "") === "production";
  ENV.forgeApiUrl = read(env, "BUILT_IN_FORGE_API_URL", ENV.forgeApiUrl);
  ENV.forgeApiKey = read(env, "BUILT_IN_FORGE_API_KEY", ENV.forgeApiKey);
  ENV.paypalClientId = read(env, "PAYPAL_CLIENT_ID", ENV.paypalClientId);
  ENV.paypalClientSecret = read(env, "PAYPAL_CLIENT_SECRET", ENV.paypalClientSecret);
  ENV.paypalMode = read(env, "PAYPAL_MODE", ENV.paypalMode) as "sandbox" | "live";
  ENV.appBaseUrl = read(env, "APP_BASE_URL", ENV.appBaseUrl);
}
