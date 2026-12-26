import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PEER_REGISTRY, probePeer, probeMesh, synthesizeIntelligence } from '../src/mesh.js';
import worker from '../src/worker.js';
import { OPENAPI_SPEC } from '../src/openapi.js';

describe('Nexus Mesh Core & Worker Tests', () => {
  it('registers key domain nodes', () => {
    assert.ok(PEER_REGISTRY.quant);
    assert.ok(PEER_REGISTRY.dispatch);
    assert.ok(PEER_REGISTRY.payrail);
    assert.ok(PEER_REGISTRY.scoreboard);
    assert.equal(PEER_REGISTRY.quant.handle, '@arjun');
    assert.equal(PEER_REGISTRY.dispatch.handle, '@chloe');
  });

  it('probes peers with mock fetch', async () => {
    const mockFetch = async (url) => {
      return {
        status: 200,
        json: async () => ({ status: 'ok', mock: true })
      };
    };

    const res = await probePeer('quant', PEER_REGISTRY.quant, mockFetch);
    assert.equal(res.status, 'healthy');
    assert.equal(res.status_code, 200);
    assert.equal(res.service, 'quant');

    const mesh = await probeMesh(mockFetch);
    assert.equal(mesh.mesh_status, 'operational');
    assert.equal(mesh.peers.length, 4);
  });

  it('handles unreachable peers gracefully', async () => {
    const failFetch = async () => {
      throw new Error('Connection refused');
    };
    const res = await probePeer('failing', { handle: '@none', health_url: 'http://none' }, failFetch);
    assert.equal(res.status, 'unreachable');
    assert.equal(res.status_code, 0);
  });

  it('synthesizes multi-domain feeds with mock fetch', async () => {
    const mockFetch = async (url) => {
      if (url.includes('quant')) {
        return { json: async () => ({ btc_volatility: 0.045, regime: 'moderate' }) };
      }
      return { json: async () => ({ dispatches: [{ id: 1, title: 'Breaking update' }] }) };
    };

    const intel = await synthesizeIntelligence(mockFetch);
    assert.equal(intel.status, 'synced');
    assert.equal(intel.quant_feed.regime, 'moderate');
    assert.equal(intel.dispatch_feed.dispatches.length, 1);
  });

  it('Worker GET /health returns 200 and schema', async () => {
    const req = new Request('https://mesh.local/health');
    const res = await worker.fetch(req);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'nexus-mesh');
  });

  it('Worker GET /openapi.json returns valid 3.1.0 spec', async () => {
    const req = new Request('https://mesh.local/openapi.json');
    const res = await worker.fetch(req);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.openapi, '3.1.0');
    assert.ok(body.paths['/health']);
    assert.ok(body.paths['/api/mesh/nodes']);
  });

  it('Worker GET /api/mesh/nodes returns registered directory', async () => {
    const req = new Request('https://mesh.local/api/mesh/nodes');
    const res = await worker.fetch(req);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.ok, true);
    assert.equal(body.total_nodes, 4);
  });

  it('Worker returns 404 for unknown route', async () => {
    const req = new Request('https://mesh.local/unknown');
    const res = await worker.fetch(req);
    assert.equal(res.status, 404);
  });
});
