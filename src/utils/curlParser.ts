import { ReverseEngineeredEndpoint } from '../types';

const ALLOWED_METHODS = ['GET', 'POST', 'PUT'] as const;
const SENSITIVE_HEADER_KEYS = new Set([
  'cookie',
  'set-cookie',
  'authorization',
  'apikey',
  'x-api-key',
  'x-auth-token',
]);

export function validateHttpUrl(rawUrl: string): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function normalizeHttpMethod(method?: string): 'GET' | 'POST' | 'PUT' {
  const upper = (method || 'POST').toUpperCase();
  if ((ALLOWED_METHODS as readonly string[]).includes(upper)) {
    return upper as 'GET' | 'POST' | 'PUT';
  }
  return 'POST';
}

export function isSensitiveHeader(headerName: string): boolean {
  return SENSITIVE_HEADER_KEYS.has(headerName.trim().toLowerCase());
}

export function splitEndpointHeaders(headers: Record<string, string>): {
  publicHeaders: Record<string, string>;
  sensitiveHeaders: Record<string, string>;
} {
  const publicHeaders: Record<string, string> = {};
  const sensitiveHeaders: Record<string, string> = {};

  for (const [key, value] of Object.entries(headers || {})) {
    if (isSensitiveHeader(key)) {
      sensitiveHeaders[key] = value;
    } else {
      publicHeaders[key] = value;
    }
  }

  return { publicHeaders, sensitiveHeaders };
}

export function maskSecretValue(value: string): string {
  if (!value) return '';
  if (value.length <= 8) return '••••••••';
  return `${value.slice(0, 4)}••••••${value.slice(-4)}`;
}

export function parseCurlCommand(curlStr: string): {
  endpoint: Partial<ReverseEngineeredEndpoint> | null;
  error?: string;
} {
  if (!curlStr || typeof curlStr !== 'string') {
    return { endpoint: null, error: 'Paste a cURL command or HTTPS endpoint URL first.' };
  }

  try {
    const trimmed = curlStr.trim();
    if (!trimmed) {
      return { endpoint: null, error: 'Input is empty.' };
    }

    if (!trimmed.startsWith('curl')) {
      const validDirectUrl = validateHttpUrl(trimmed);
      if (validDirectUrl) {
        return {
          endpoint: {
            url: validDirectUrl,
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            sourceType: 'manual',
          },
        };
      }
      return {
        endpoint: null,
        error: 'Command must start with "curl" or be a valid http(s):// URL.',
      };
    }

    // Extract URL
    let urlMatch = trimmed.match(/curl\s+(?:--location\s+)?(?:'|")?([^'"\s]+)(?:'|")?/);
    if (!urlMatch || urlMatch[1].startsWith('-')) {
      urlMatch = trimmed.match(/--location\s+(?:'|")?([^'"\s]+)(?:'|")?/);
    }
    if (!urlMatch) {
      urlMatch = trimmed.match(/(https?:\/\/[^'"\s]+)/i);
    }

    const rawUrl = urlMatch ? urlMatch[1] : '';
    const safeUrl = validateHttpUrl(rawUrl);
    if (!safeUrl) {
      return {
        endpoint: null,
        error: 'Invalid or unsupported URL scheme. Only http:// and https:// endpoints are allowed.',
      };
    }

    // Extract Method
    let method: 'POST' | 'GET' | 'PUT' = 'POST';
    const methodMatch = trimmed.match(/-X\s+([A-Z]+)/i) || trimmed.match(/--request\s+([A-Z]+)/i);
    if (methodMatch) {
      method = normalizeHttpMethod(methodMatch[1]);
    }

    // Extract Headers
    const headers: Record<string, string> = {};
    const headerRegex = /(?:-H|--header)\s+(['"])([\s\S]*?)\1/g;
    let match: RegExpExecArray | null;
    let cookieString = '';

    while ((match = headerRegex.exec(trimmed)) !== null) {
      const headerLine = match[2];
      const colonIdx = headerLine.indexOf(':');
      if (colonIdx > 0) {
        const key = headerLine.substring(0, colonIdx).trim();
        const val = headerLine.substring(colonIdx + 1).trim();

        if (key.toLowerCase() === 'cookie') {
          cookieString = val;
        } else {
          headers[key] = val;
        }
      }
    }

    // Extract Data / Body
    let bodyTemplate = '';
    const dataMatch = trimmed.match(/(?:-d|--data|--data-raw)\s+(['"])([\s\S]*?)\1/);
    if (dataMatch) {
      bodyTemplate = dataMatch[2];
    }

    return {
      endpoint: {
        url: safeUrl,
        method,
        headers,
        cookieString,
        bodyTemplate,
        sourceType: 'curl_paste',
      },
    };
  } catch {
    return {
      endpoint: null,
      error: 'Could not parse cURL command. Verify quotes and formatting.',
    };
  }
}

function buildSanitizedHeadersForExport(endpoint: ReverseEngineeredEndpoint): Record<string, string> {
  const sanitized: Record<string, string> = {};
  for (const [k, v] of Object.entries(endpoint.headers || {})) {
    sanitized[k] = isSensitiveHeader(k) ? `<YOUR_${k.toUpperCase().replace(/[^A-Z0-9]/g, '_')}>` : v;
  }
  return sanitized;
}

export function generateTypeScriptApiClient(endpoint: ReverseEngineeredEndpoint): string {
  const safeUrl = validateHttpUrl(endpoint.url) || 'https://sports.mitwpu.edu.in/api/v1/sports/slots/reserve';
  const safeMethod = normalizeHttpMethod(endpoint.method);
  const headersObj = JSON.stringify(buildSanitizedHeadersForExport(endpoint), null, 2);

  return `/**
 * Mit wpu sports sniper 3000 - TypeScript Reservation Client
 * Target: ${safeUrl}
 * Note: Supply sensitive headers/cookies via runtime environment variables.
 */

export interface CourtsideReservePayload {
  facility_id?: string;
  court_id?: string;
  slot_time?: string;
  date: string;
  [key: string]: unknown;
}

export class CourtsideApiClient {
  private baseUrl: string = ${JSON.stringify(safeUrl)};
  private headers: HeadersInit = ${headersObj};

  async reserveSlotBurst(
    payload: CourtsideReservePayload,
    concurrency: number = 3,
    sessionCookie?: string
  ): Promise<{ success: boolean; latencyMs: number; data?: unknown }> {
    const tStart = performance.now();
    const requestHeaders: Record<string, string> = {
      ...(this.headers as Record<string, string>),
      ...(sessionCookie ? { Cookie: sessionCookie } : {}),
    };

    const requests = Array.from({ length: concurrency }, (_, idx) =>
      fetch(this.baseUrl, {
        method: ${JSON.stringify(safeMethod)},
        headers: requestHeaders,
        body: JSON.stringify({ ...payload, burst_index: idx, client_ts: Date.now() }),
      }).then((r) => r.json())
    );

    try {
      const results = await Promise.allSettled(requests);
      const latencyMs = Math.round(performance.now() - tStart);
      const winner = results.find((r) => r.status === 'fulfilled');

      return {
        success: !!winner,
        latencyMs,
        data: winner && winner.status === 'fulfilled' ? winner.value : undefined,
      };
    } catch {
      return { success: false, latencyMs: Math.round(performance.now() - tStart) };
    }
  }
}
`;
}

export function generatePythonAsyncClient(endpoint: ReverseEngineeredEndpoint): string {
  const safeUrl = validateHttpUrl(endpoint.url) || 'https://sports.mitwpu.edu.in/api/v1/sports/slots/reserve';
  const safeMethod = normalizeHttpMethod(endpoint.method).toLowerCase();
  const headersJson = JSON.stringify(buildSanitizedHeadersForExport(endpoint), null, 4);

  return `"""
Mit wpu sports sniper 3000 - Async Python Reservation Client
Supply your session cookie via the MITWPU_COOKIE environment variable.
"""
import asyncio
import os
import time
import aiohttp

TARGET_URL = ${JSON.stringify(safeUrl)}
HEADERS = ${headersJson}

if os.environ.get("MITWPU_COOKIE"):
    HEADERS["Cookie"] = os.environ["MITWPU_COOKIE"]

async def fire_single_reserve(session, burst_id, payload):
    t0 = time.perf_counter()
    try:
        async with session.${safeMethod}(TARGET_URL, json=payload, headers=HEADERS, timeout=3.0) as resp:
            data = await resp.json()
            latency_ms = round((time.perf_counter() - t0) * 1000)
            print(f"[BURST {burst_id}] Status {resp.status} in {latency_ms}ms: {data}")
            return {"status": resp.status, "data": data, "latency_ms": latency_ms}
    except Exception as e:
        print(f"[BURST {burst_id}] Failed: {e}")
        return None

async def execute_sniper_drop(payload, burst_count=3):
    print(f"[*] Dispatching {burst_count}x async burst to {TARGET_URL}...")
    async with aiohttp.ClientSession() as session:
        tasks = [fire_single_reserve(session, i, payload) for i in range(burst_count)]
        return await asyncio.gather(*tasks)

if __name__ == "__main__":
    test_payload = {
        "sport": "badminton",
        "court": "badm_c1",
        "date": "2026-10-31",
        "time": "17:00-18:00",
    }
    asyncio.run(execute_sniper_drop(test_payload, burst_count=3))
`;
}
