/**
 * Cloudflare Worker: Kilo Code Device Auth
 * Deploy to: https://studio.turboshare.org.uk/ai.auth/
 *
 *   - POST /api/device-auth/codes
 *   - GET  /api/device-auth/codes/:code
 */

const UPSTREAM_BASE = 'https://api.kilo.ai/api/device-auth/codes';
const CODE_PATTERN = /^[A-Za-z0-9_-]{3,64}$/;

function getCorsHeaders(request) {
  const origin = request.headers.get('Origin') || '*';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

function jsonResponse(data, status, corsHeaders) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders
    }
  });
}

export default {
  async fetch(request) {
    const corsHeaders = getCorsHeaders(request);
    const url = new URL(request.url);
    const rawPath = url.pathname.replace(/\/+$/, '') || '/';
    const path = rawPath.replace(/^\/ai\.auth(?=\/|$)/, '') || '/';

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method === 'GET' && path === '/') {
      return jsonResponse({ ok: true, service: 'kilo-device-auth-proxy' }, 200, corsHeaders);
    }

    if (request.method === 'POST' && path === '/api/device-auth/codes') {
      try {
        const upstreamRes = await fetch(UPSTREAM_BASE, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        });
        const body = await upstreamRes.text();
        return new Response(body, {
          status: upstreamRes.status,
          headers: {
            'Content-Type': upstreamRes.headers.get('Content-Type') || 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
            ...corsHeaders
          }
        });
      } catch (err) {
        return jsonResponse({ error: 'Upstream request failed', detail: String(err && err.message || err) }, 502, corsHeaders);
      }
    }

    if (request.method === 'GET' && path.startsWith('/api/device-auth/codes/')) {
      const code = decodeURIComponent(path.slice('/api/device-auth/codes/'.length));
      if (!CODE_PATTERN.test(code)) {
        return jsonResponse({ error: 'Invalid device code format' }, 400, corsHeaders);
      }
      try {
        const upstreamRes = await fetch(`${UPSTREAM_BASE}/${encodeURIComponent(code)}`, {
          method: 'GET',
          headers: {
            'Accept': 'application/json'
          }
        });
        const body = await upstreamRes.text();
        return new Response(body, {
          status: upstreamRes.status,
          headers: {
            'Content-Type': upstreamRes.headers.get('Content-Type') || 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
            ...corsHeaders
          }
        });
      } catch (err) {
        return jsonResponse({ error: 'Upstream poll failed', detail: String(err && err.message || err) }, 502, corsHeaders);
      }
    }

    return jsonResponse({ error: 'Not found' }, 404, corsHeaders);
  }
};
