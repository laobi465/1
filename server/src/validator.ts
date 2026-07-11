import http from 'node:http';
import net from 'node:net';
import { SocksClient } from 'socks';
import { config } from './config';
import type { Protocol, RawProxy, StoredProxy } from './types';

let realIp: string | null = null;

/** Detect this server's own public IP (used to detect proxies that leak it). */
export async function detectRealIp(): Promise<string | null> {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    const res = await fetch('http://ip-api.com/json/?fields=query', {
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    const data = (await res.json()) as { query?: string };
    realIp = data.query || null;
  } catch {
    realIp = null;
  }
  return realIp;
}

export function getRealIp(): string | null {
  return realIp;
}

// ---- low-level networking helpers -----------------------------------------

/** Open a SOCKS4/5 tunnel to (host:port) through the given proxy. */
function openSocksTunnel(
  proxy: { ip: string; port: number; protocol: string },
  host: string,
  port: number,
  timeoutMs: number,
): Promise<net.Socket> {
  return SocksClient.createConnection({
    proxy: {
      host: proxy.ip,
      port: proxy.port,
      type: proxy.protocol === 'socks4' ? 4 : 5,
    },
    command: 'connect',
    destination: { host, port },
    timeout: timeoutMs,
  }).then((info) => info.socket as unknown as net.Socket);
}

/** Perform an HTTP request and resolve { statusCode, body, ms }. */
function request(
  opts: http.RequestOptions & { createConnection?: () => net.Socket },
  timeoutMs: number,
): Promise<{ statusCode: number; body: string; ms: number }> {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const req = http.request(opts, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () =>
        resolve({
          statusCode: res.statusCode || 0,
          body: Buffer.concat(chunks).toString('utf8'),
          ms: Date.now() - start,
        }),
      );
      res.on('error', reject);
    });
    req.on('error', reject);
    req.setTimeout(timeoutMs, () => req.destroy(new Error('timeout')));
    req.end();
  });
}

interface TestResult {
  statusCode: number;
  body: string;
  ms: number;
}

/** Validate a single proxy by requesting ip-api.com through it. */
export async function validateOne(raw: RawProxy): Promise<StoredProxy | null> {
  const v = config.validation;
  const target = `http://${v.testHost}${v.testPath}`;
  try {
    let result: TestResult;
    if (raw.protocol === 'socks4' || raw.protocol === 'socks5') {
      // SOCKS proxies: tunnel a raw socket to the target, then speak HTTP over it.
      const socket = await openSocksTunnel(raw, v.testHost, 80, v.timeoutMs);
      result = await request(
        {
          host: v.testHost,
          path: v.testPath,
          headers: { Host: v.testHost },
          createConnection: () => socket,
        },
        v.timeoutMs,
      );
    } else {
      // HTTP / HTTPS proxies: forward-proxy GET with an absolute URI.
      result = await request(
        {
          host: raw.ip,
          port: raw.port,
          path: target,
          headers: { Host: v.testHost },
        },
        v.timeoutMs,
      );
    }

    if (result.statusCode !== 200) return null;
    let data: any;
    try {
      data = JSON.parse(result.body);
    } catch {
      return null;
    }
    if (!data || data.status !== 'success') return null;

    const exitIp: string | undefined = data.query;
    const leaksRealIp = !!realIp && !!exitIp && exitIp === realIp;
    // "Pure IP" = the exit IP is NOT flagged as a proxy / hosting / datacenter
    // AND it does not leak this server's real IP. These look like clean
    // residential-style IPs to detection services.
    const pure =
      data.proxy === false && data.hosting === false && !leaksRealIp;

    const now = Date.now();
    return {
      id: `${raw.protocol}:${raw.ip}:${raw.port}`,
      ip: raw.ip,
      port: raw.port,
      protocol: raw.protocol as Protocol,
      anonymity: raw.anonymity,
      alive: true,
      latency: result.ms,
      exitIp,
      pure,
      leaksRealIp,
      country: data.country,
      countryCode: data.countryCode,
      city: data.city,
      isp: data.isp,
      org: data.org,
      as: data.as,
      validatedAt: now,
      expiresAt: now + config.proxyTtlMs,
    };
  } catch {
    return null;
  }
}

/**
 * Validate a batch of candidate proxies with a bounded concurrency pool.
 * Returns only the proxies that passed validation.
 */
export async function validateBatch(
  list: RawProxy[],
  onProgress?: (done: number, total: number, alive: number) => void,
): Promise<StoredProxy[]> {
  const concurrency = Math.min(config.validation.concurrency, list.length || 1);
  const results: StoredProxy[] = [];
  let cursor = 0;
  let done = 0;
  let alive = 0;
  const total = list.length;

  async function worker() {
    while (cursor < total) {
      const idx = cursor++;
      const validated = await validateOne(list[idx]);
      done++;
      if (validated) {
        results.push(validated);
        alive++;
      }
      onProgress?.(done, total, alive);
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  return results;
}
