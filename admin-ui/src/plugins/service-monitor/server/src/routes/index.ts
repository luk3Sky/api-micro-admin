export default [
  {
    method: "GET",
    path: "/health",
    handler: "serviceMonitor.health",
    config: { auth: false },
  },
  {
    method: "POST",
    path: "/refresh/:serviceName",
    handler: "serviceMonitor.refresh",
    config: { auth: false },
  },
  {
    method: "GET",
    path: "/config",
    handler: "serviceMonitor.getConfig",
    config: { auth: false },
  },
  {
    method: "PUT",
    path: "/config/:key",
    handler: "serviceMonitor.updateConfig",
    config: { auth: false },
  },
];
