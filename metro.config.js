const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
// Die Web-Oberfläche (index.html) und die Lebensmittel-Datenbanken (.mdb = JSON) als Dateien mitliefern
config.resolver.assetExts.push('html', 'mdb');
module.exports = config;
