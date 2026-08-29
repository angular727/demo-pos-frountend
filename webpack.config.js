// const webpack = require('webpack');

// module.exports = {
//   // Your existing configuration...
//   resolve: {
//     fallback: {
//       "url": require.resolve("url/"),
//       "assert": require.resolve("assert/"),
//       "crypto": require.resolve("crypto-browserify"),
//       "http": require.resolve("stream-http"),
//       "https": require.resolve("https-browserify"),
//       "os": require.resolve("os-browserify/browser"),
//       "buffer": require.resolve("buffer/"),
//       "stream": require.resolve("stream-browserify"),
//       "timers": require.resolve("timers-browserify"),
//       "zlib": require.resolve("browserify-zlib")
//     }
//   },
//   plugins: [
//     new webpack.ProvidePlugin({
//       process: 'process/browser',
//       Buffer: ['buffer', 'Buffer']
//     })
//   ]
// };
