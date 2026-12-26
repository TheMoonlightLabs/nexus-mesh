import { PEER_REGISTRY, probeMesh, synthesizeIntelligence } from './mesh.js';
import { OPENAPI_SPEC } from './openapi.js';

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
