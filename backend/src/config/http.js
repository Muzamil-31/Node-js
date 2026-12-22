import { isIP } from "node:net";
import cors from "cors";
import { errorResponse } from "../utils/apiResponse.js";

export function configureHttp(app, env) {
  const production = env.NODE_ENV === "production";
  app.locals.cookie = {
    httpOnly: true,
    sameSite: production ? "none" : "lax",
    secure: production,
  };
  const client = env.CLIENT_URL || (production ? "" : "http://localhost:5173");
  if (
    production &&
    (!client.startsWith("https://") || new URL(client).origin !== client)
  ) {
    throw new Error("CLIENT_URL must be an exact HTTPS origin");
  }
  if (env.TRUSTED_PROXIES) {
    const proxies = env.TRUSTED_PROXIES.split(",").map((value) => value.trim());
    for (const proxy of proxies) {
      const [ip, bits, ...extra] = proxy.split("/");
      if (
        !isIP(ip) ||
        extra.length ||
        (bits !== undefined &&
          (!/^[1-9]\d*$/.test(bits) ||
            Number(bits) > (isIP(ip) === 4 ? 32 : 128)))
      ) {
        throw new Error(
          "TRUSTED_PROXIES requires specific IP addresses or CIDRs",
        );
      }
    }
    app.set("trust proxy", proxies);
  }
  app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (production && !req.secure)
      return errorResponse(res, 403, "HTTPS required");
    const origin = req.get("origin");
    const local =
      !production && origin === req.protocol + "://" + req.get("host");
    if (origin && origin !== client && !local)
      return errorResponse(res, 403, "Origin not allowed");
    const browser = Boolean(
      origin || req.get("sec-fetch-site") || req.get("cookie"),
    );
    const write = !["GET", "HEAD", "OPTIONS"].includes(req.method);
    if (
      production &&
      write &&
      !origin &&
      (browser || (!req.is("application/json") && !req.get("authorization")))
    ) {
      return errorResponse(res, 403, "Trusted origin required");
    }
    res.locals.includeAccessToken = !production || !browser;
    next();
  });
  app.use(
    cors({
      origin: client,
      credentials: true,
      exposedHeaders: ["Retry-After"],
    }),
  );
}
