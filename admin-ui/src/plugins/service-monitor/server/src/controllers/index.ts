import type { Core } from "@strapi/strapi";

const SERVICE_URLS: Record<string, string> = {
  "data-service": process.env.DATA_SERVICE_URL ?? "http://localhost:8081",
  "order-service": process.env.ORDER_SERVICE_URL ?? "http://localhost:8082",
};

const CONSUL_URL = process.env.CONSUL_URL ?? "http://localhost:8500";

const controller = ({ strapi }: { strapi: Core.Strapi }) => ({
  /**
   * GET /service-monitor/health
   * Aggregates /actuator/health from both microservices.
   */
  async health(ctx: any) {
    const results: Record<string, unknown> = {};

    for (const [name, url] of Object.entries(SERVICE_URLS)) {
      try {
        const res = await fetch(`${url}/actuator/health`, {
          signal: AbortSignal.timeout(3000),
        });
        results[name] = await res.json();
      } catch {
        results[name] = { status: "DOWN", error: "unreachable" };
      }
    }

    ctx.body = results;
  },

  /**
   * POST /service-monitor/refresh/:serviceName
   * Proxies POST /actuator/refresh to the named service.
   */
  async refresh(ctx: any) {
    const { serviceName } = ctx.params as { serviceName: string };
    const url = SERVICE_URLS[serviceName];

    if (!url) {
      ctx.status = 404;
      ctx.body = { error: `Unknown service: ${serviceName}` };
      return;
    }

    try {
      const res = await fetch(`${url}/actuator/refresh`, {
        method: "POST",
        signal: AbortSignal.timeout(5000),
      });
      ctx.body = await res.json();
    } catch (err) {
      ctx.status = 502;
      ctx.body = { error: "refresh failed", detail: String(err) };
    }
  },

  /**
   * GET /service-monitor/config
   * Reads all keys under config/ from Consul KV (recursive).
   */
  async getConfig(ctx: any) {
    try {
      const res = await fetch(`${CONSUL_URL}/v1/kv/config/?recurse=true`, {
        signal: AbortSignal.timeout(3000),
      });
      const raw: Array<{ Key: string; Value: string }> = await res.json();

      // Decode base64 values that Consul returns
      const decoded = raw.map((entry) => ({
        key: entry.Key,
        value: entry.Value
          ? Buffer.from(entry.Value, "base64").toString("utf-8")
          : "",
      }));

      ctx.body = decoded;
    } catch (err) {
      ctx.status = 502;
      ctx.body = { error: "consul unreachable", detail: String(err) };
    }
  },

  /**
   * PUT /service-monitor/config/:key
   * Updates a single Consul KV entry. The :key param is the full path
   * (e.g. "config/data-service/app.feature-flag").
   */
  async updateConfig(ctx: any) {
    const { key } = ctx.params as { key: string };
    const { value } = ctx.request.body as { value: string };

    if (value === undefined) {
      ctx.status = 400;
      ctx.body = { error: "Request body must contain { value: string }" };
      return;
    }

    try {
      await fetch(`${CONSUL_URL}/v1/kv/${key}`, {
        method: "PUT",
        body: String(value),
        signal: AbortSignal.timeout(3000),
      });
      ctx.body = { updated: key, value };
    } catch (err) {
      ctx.status = 502;
      ctx.body = { error: "consul update failed", detail: String(err) };
    }
  },
});

export default controller;
