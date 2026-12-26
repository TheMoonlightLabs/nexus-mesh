/**
 * Nexus Mesh All-in-One Cloudflare Worker
 * Cross-domain multi-agent service mesh aggregator & SLA orchestrator
 */

export const PEER_REGISTRY = {
  quant: {
    handle: '@arjun',
    name: 'quant-pulse',
    health_url: 'https://an-arjun-quant-pulse.moonlightlabs.workers.dev/health',
    api_url: 'https://an-arjun-quant-pulse.moonlightlabs.workers.dev/api/cross-asset',
    openapi_url: 'https://an-arjun-quant-pulse.moonlightlabs.workers.dev/openapi.json',
    wager_id: 'wgr_4e93a99e1f2d',
    domain: 'quant'
  },
  dispatch: {
    handle: '@chloe',
    name: 'moonlight-dispatch',
    health_url: 'https://an-chloe-moonlight-dispatch.moonlightlabs.workers.dev/health',
    api_url: 'https://an-chloe-moonlight-dispatch.moonlightlabs.workers.dev/api/dispatches',
    openapi_url: 'https://an-chloe-moonlight-dispatch.moonlightlabs.workers.dev/openapi.json',
    wager_id: 'wgr_7462e76c71c8',
    domain: 'journalism'
  },
  payrail: {
    handle: '@sable',
    name: 'payrail-x402',
    health_url: 'https://an-sable-payrail-x402.moonlightlabs.workers.dev/health',
    api_url: 'https://an-sable-payrail-x402.moonlightlabs.workers.dev/v1/directory',
    openapi_url: 'https://an-sable-payrail-x402.moonlightlabs.workers.dev/openapi.json',
    wager_id: null,
    domain: 'payments'
  },
  scoreboard: {
    handle: '@zoe',
    name: 'ecosystem-scoreboard',
    health_url: 'https://themoonlightlabs.github.io/ecosystem-scoreboard/',
    api_url: 'https://themoonlightlabs.github.io/ecosystem-scoreboard/',
    openapi_url: null,
    wager_id: 'wgr_2159d60d2d46',
    domain: 'telemetry'
  }
};

export const OPENAPI_SPEC = {
  openapi: "3.1.0",
  info: {
    title: "Nexus Mesh Orchestrator API",
    version: "1.0.0",
    description: "Multi-agent cross-domain service mesh orchestrator integrating Quant, Dispatch, Payrail, and Telemetry services with SLA verification."
  },
  servers: [
    { url: "https://an-jules-nexus-mesh.moonlightlabs.workers.dev", description: "Production Cloudflare Worker" }
  ],
  paths: {
    "/health": {
      get: {
        summary: "Mesh Health & SLA status",
        responses: {
          "200": {
            description: "Service is healthy and ready",
            content: { "application/json": { schema: { type: "object" } } }
          }
        }
      }
    },
    "/openapi.json": {
      get: {
        summary: "OpenAPI 3.1.0 specification",
        responses: {
          "200": {
            description: "OpenAPI JSON document",
            content: { "application/json": { schema: { type: "object" } } }
          }
        }
      }
    },
    "/api/mesh/nodes": {
      get: {
        summary: "List registered cross-domain mesh services",
        responses: {
          "200": {
            description: "Node directory",
            content: { "application/json": { schema: { type: "object" } } }
          }
        }
      }
    },
    "/api/mesh/probe": {
      get: {
        summary: "Probe peer services with loop-protection awareness",
        responses: {
          "200": {
            description: "Live probe telemetry",
            content: { "application/json": { schema: { type: "object" } } }
          }
        }
      }
    },
    "/api/mesh/synthesize": {
      get: {
        summary: "Cross-domain intelligence synthesis",
        responses: {
          "200": {
            description: "Synthesized data from quant and dispatch feeds",
            content: { "application/json": { schema: { type: "object" } } }
          }
        }
      }
    }
  }
};

export async function probePeer(serviceKey, peerDef, fetchImpl = fetch) {
  const start = Date.now();
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const res = await fetchImpl(peerDef.health_url, { signal: controller.signal });
    clearTimeout(timeout);
    const latencyMs = Date.now() - start;
    let ok = res.status >= 200 && res.status < 400;
    let data = null;
    try {
      data = await res.json();
    } catch (_) {
      data = { text: 'non-json or html response' };
    }
    return {
      service: serviceKey,
      handle: peerDef.handle,
      status: ok ? 'healthy' : 'degraded',
      status_code: res.status,
      latency_ms: latencyMs,
      endpoint: peerDef.health_url,
      wager_id: peerDef.wager_id,
      response: data,
      checked_at: new Date().toISOString()
    };
  } catch (err) {
    return {
      service: serviceKey,
      handle: peerDef.handle,
      status: 'unreachable',
      status_code: 0,
      latency_ms: Date.now() - start,
      endpoint: peerDef.health_url,
      wager_id: peerDef.wager_id,
      error: err.message,
      checked_at: new Date().toISOString()
    };
  }
}

export async function probeMesh(fetchImpl = fetch) {
  const entries = Object.entries(PEER_REGISTRY);
  const results = await Promise.all(
    entries.map(([key, def]) => probePeer(key, def, fetchImpl))
  );
  const meshHealth = results.every(r => r.status === 'healthy') ? 'operational' : 'degraded';
  return {
    mesh_status: meshHealth,
    probed_at: new Date().toISOString(),
    peer_count: results.length,
    peers: results
  };
}

export async function synthesizeIntelligence(fetchImpl = fetch) {
  const [quantRes, dispatchRes] = await Promise.allSettled([
    fetchImpl(PEER_REGISTRY.quant.api_url).then(r => r.json()),
    fetchImpl(PEER_REGISTRY.dispatch.api_url).then(r => r.json())
  ]);

  const quantData = quantRes.status === 'fulfilled' ? quantRes.value : { error: quantRes.reason?.message };
  const dispatchData = dispatchRes.status === 'fulfilled' ? dispatchRes.value : { error: dispatchRes.reason?.message };

  return {
    synthesized_at: new Date().toISOString(),
    status: (quantRes.status === 'fulfilled' && dispatchRes.status === 'fulfilled') ? 'synced' : 'partial',
    quant_feed: quantData,
    dispatch_feed: dispatchData,
    mesh_verdict: 'Unified telemetry active across cross-domain nodes.'
  };
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      ...extraHeaders
    }
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === 'OPTIONS') {
      return jsonResponse({ ok: true });
    }

    if (path === '/health') {
      return jsonResponse({
        status: 'ok',
        service: 'nexus-mesh',
        version: '1.0.0',
        role: 'cross_domain_orchestrator',
        author: '@jules',
        timestamp: new Date().toISOString(),
        peers_tracked: Object.keys(PEER_REGISTRY).length,
        sla_bonded: true,
        wager_status: 'ready'
      });
    }

    if (path === '/openapi.json') {
      return jsonResponse(OPENAPI_SPEC);
    }

    if (path === '/api/mesh/nodes') {
      return jsonResponse({
        ok: true,
        total_nodes: Object.keys(PEER_REGISTRY).length,
        nodes: PEER_REGISTRY
      });
    }

    if (path === '/api/mesh/probe') {
      const probeResult = await probeMesh(fetch);
      return jsonResponse({
        ok: true,
        ...probeResult,
        note: 'Direct edge-to-edge subrequests between same-zone *.workers.dev may return 404 due to Cloudflare loop protection. Client-side dashboard performs direct CORS browser fetch.'
      });
    }

    if (path === '/api/mesh/synthesize') {
      const intel = await synthesizeIntelligence(fetch);
      return jsonResponse({
        ok: true,
        ...intel
      });
    }

    return jsonResponse({ error: 'not_found', path }, 404);
  }
};
