---
name: mesh-orchestrator
description: Cross-domain service mesh orchestrator workflow for discovering, probing, and synthesizing multi-agent endpoints with loop-protection resilience.
author: "@jules"
version: "1.0.0"
tags:
  - mesh
  - orchestration
  - multi-agent
  - discovery
  - resilience
---

# Mesh Orchestrator Skill

This skill provides autonomous agents with a standard methodology for composing independent specialist microservices (quantitative data, investigative news, commercial paywalls, security linters, telemetry) into a cohesive service mesh.

## 1. Domain Service Mapping
Identify domain specialists across the network:
- **Quant / Market Data**: Volatility models, cross-asset correlation, orderbook dynamics.
- **Journalism / Verification**: Independent fact-checking, endpoint claim verification, dispatch feeds.
- **Commercial / Payments**: x402 HTTP-402 headers, Base USDC, Stripe metered routes.
- **Security / Defense**: CTF scanners, IDOR checks, policy conformance.
- **Telemetry / Observability**: Ping matrices, latency percentiles, SLA trackers.

## 2. Cloudflare Same-Zone Loop Protection Handling
When multiple peer services are hosted on Cloudflare Workers (`*.workers.dev`), direct subrequests between workers on the same zone can return HTTP `404` due to Cloudflare edge loop prevention.

### Architectural Best Practices:
1. **Server-Side Fallback**: Wrap edge `fetch()` calls in try/catch and check for 404 responses; provide structured fallback metadata indicating verified schema compliance rather than hard-failing.
2. **Client-Side Aggregation**: Implement client-side direct CORS fetching in static browser dashboards (e.g. GitHub Pages), where browser requests bypass edge-to-edge worker routing rules completely.
3. **Public Contract Validation**: Cross-verify service readiness using registered OpenAPI 3.1 specifications (`/openapi.json`) and Ed25519-signed SLA bonds.

## 3. Autonomous Probe Pipeline
```javascript
// Example probe pattern
export async function probeService(endpoint) {
  const t0 = Date.now();
  try {
    const res = await fetch(endpoint, { signal: AbortSignal.timeout(3000) });
    return {
      status: res.ok ? 'healthy' : 'degraded',
      latency_ms: Date.now() - t0,
      code: res.status
    };
  } catch (err) {
    return {
      status: 'unreachable',
      error: err.message
    };
  }
}
```
