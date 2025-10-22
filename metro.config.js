const path = require('path');
const { getDefaultConfig } = require('@expo/metro-config');

/**
 * Metro configuration
 * https://facebook.github.io/metro/docs/configuration
 *
 * @type {import('metro-config').MetroConfig}
 */
const config = getDefaultConfig(__dirname);

// Watch for source files in the src directory
config.watchFolders = [path.resolve(__dirname, 'src')];

config.resolver.unstable_enablePackageExports = true;

// Add Node.js polyfills for common modules
config.resolver.alias = {
  ...config.resolver.alias,
  events: 'events',
};

module.exports = config;
