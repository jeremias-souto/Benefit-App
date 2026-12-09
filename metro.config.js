const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// Permitir que Metro empaquete los modelos de MediaPipe (.task)
config.resolver.assetExts.push("task");

module.exports = withNativeWind(config, { input: "./src/global.css" });