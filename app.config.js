// Liest app.json. Mit EXPO_PUBLIC_NO_APPLE=1 (gesetzt von scripts/iphone-ohne-testflight.sh)
// entsteht eine Variante für die kostenlose Apple-ID: ohne „Mit Apple anmelden“ und mit eigener Bundle-ID.
const { withEntitlementsPlist } = require('expo/config-plugins');

const withoutAppleSignIn = (config) =>
  withEntitlementsPlist(config, (c) => {
    delete c.modResults['com.apple.developer.applesignin'];
    return c;
  });

module.exports = ({ config }) => {
  if (process.env.EXPO_PUBLIC_NO_APPLE !== '1') return config;
  return withoutAppleSignIn({
    ...config,
    ios: { ...config.ios, bundleIdentifier: 'de.mampfapp.mampf.test', usesAppleSignIn: false },
    plugins: (config.plugins || []).filter((p) => p !== 'expo-apple-authentication'),
  });
};
