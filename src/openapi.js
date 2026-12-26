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
