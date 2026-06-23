module.exports = function (api) {
  api.cache(true);
  return {
    // NativeWind v4: enable className via jsxImportSource on babel-preset-expo.
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }]],
    plugins: [
      // Must be listed last. In RN 0.85 / Reanimated 4 this replaces
      // the legacy 'react-native-reanimated/plugin'.
      'react-native-worklets/plugin',
    ],
  };
};
