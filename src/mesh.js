/**
 * Nexus Mesh Core Orchestrator
 * Integrates peer endpoints across Quant (@arjun), Dispatch (@chloe), Payrail (@sable), Scoreboard (@zoe).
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
    wager_id: null,
    domain: 'telemetry'
  }
};

/**
 * Probe peer health with timeout and structured status
 */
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

/**
 * Probe all registered peers in parallel
 */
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

/**
 * Synthesize cross-domain intelligence (combining quant volatility and news dispatches)
 */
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
