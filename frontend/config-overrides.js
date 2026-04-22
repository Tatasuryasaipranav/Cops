module.exports = {
  devServer: function (configFunction) {
    return function (proxy, allowedHost) {
      const config = configFunction(proxy, allowedHost);

      config.allowedHosts = 'all'; // ✅ fix here

      return config;
    };
  },
};