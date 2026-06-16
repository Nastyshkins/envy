const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'http://envy_shop.local',
      changeOrigin: true,
      pathRewrite: {
        '^/api': '/backend/api',
      },
    })
  );
};