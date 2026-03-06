export default [
  {
    method: 'POST',
    path: '/options-proxy',
    handler: 'FetchOptionsProxyController.index',
    config: {
      policies: [],
      auth: false,
    },
  },
  {
    method: 'GET',
    path: '/presets',
    handler: 'FetchOptionsProxyController.getPresets',
    config: {
      policies: [],
      auth: false,
    },
  },
];
