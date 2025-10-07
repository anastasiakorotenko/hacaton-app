const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Добавляем поддержку .bin и .json файлов из assets
config.resolver.assetExts.push("bin", "json");

module.exports = config;
