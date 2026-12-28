// Apple Health und Homescreen-Widget. App und Widget teilen sich einen Schlüsselbund-Eintrag statt einer App-Gruppe,
// weil Apple App-Gruppen bei der kostenlosen Apple-ID nicht zuteilt. Läuft bei jedem „expo prebuild“, weil der Ordner ios/ dabei neu entsteht.
const { withEntitlementsPlist, withInfoPlist, withXcodeProject } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

const NAME = 'MampfWidget';

module.exports = (config) => {
  const id = config.ios.bundleIdentifier;
  // Die eigene Gruppe der App steht zuerst, damit expo-secure-store (Anmeldung) weiter dort speichert.
  const shared = `$(AppIdentifierPrefix)${id}.shared`;
  const version = config.version || '1.0.0';
  const build = config.ios.buildNumber || '1';

  config = withEntitlementsPlist(config, (c) => {
    c.modResults['keychain-access-groups'] = [`$(AppIdentifierPrefix)${id}`, shared];
    c.modResults['com.apple.developer.healthkit'] = true;
    return c;
  });
  config = withInfoPlist(config, (c) => {
    c.modResults.MampfShared = shared;
    return c;
  });
  return withXcodeProject(config, (c) => {
    const p = c.modResults;
    const dir = path.join(c.modRequest.platformProjectRoot, NAME);
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(path.join(__dirname, 'widget', NAME + '.swift'), path.join(dir, NAME + '.swift'));
    const plist = (body) =>
      `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict>${body}</dict></plist>\n`;
    const str = (k, v) => `<key>${k}</key><string>${v}</string>`;
    fs.writeFileSync(
      path.join(dir, 'Info.plist'),
      plist(
        str('CFBundleDisplayName', 'Mampf') + str('CFBundleExecutable', '$(EXECUTABLE_NAME)') + str('CFBundleIdentifier', '$(PRODUCT_BUNDLE_IDENTIFIER)') +
          str('CFBundleInfoDictionaryVersion', '6.0') + str('CFBundleName', '$(PRODUCT_NAME)') + str('CFBundlePackageType', '$(PRODUCT_BUNDLE_PACKAGE_TYPE)') +
          str('CFBundleShortVersionString', version) + str('CFBundleVersion', build) + str('MampfShared', shared) +
          `<key>NSExtension</key><dict>${str('NSExtensionPointIdentifier', 'com.apple.widgetkit-extension')}</dict>`,
      ),
    );
    fs.writeFileSync(path.join(dir, NAME + '.entitlements'), plist(`<key>keychain-access-groups</key><array><string>${shared}</string></array>`));

    if (p.pbxTargetByName(NAME)) return c;
    // Ohne diese Abschnitte legt die xcode-Bibliothek keine Abhängigkeit zwischen App und Widget an.
    p.hash.project.objects.PBXTargetDependency ||= {};
    p.hash.project.objects.PBXContainerItemProxy ||= {};
    const g = p.addPbxGroup([NAME + '.swift', 'Info.plist', NAME + '.entitlements'], NAME, NAME);
    p.addToPbxGroup(g.uuid, p.getFirstProject().firstProject.mainGroup);
    const target = p.addTarget(NAME, 'app_extension', NAME, `${id}.widget`);
    p.addBuildPhase([NAME + '.swift'], 'PBXSourcesBuildPhase', 'Sources', target.uuid);
    p.addBuildPhase([], 'PBXFrameworksBuildPhase', 'Frameworks', target.uuid);
    p.addBuildPhase([], 'PBXResourcesBuildPhase', 'Resources', target.uuid);
    const configs = p.pbxXCBuildConfigurationSection();
    for (const k in configs) {
      const s = configs[k].buildSettings;
      if (!s) continue;
      if (s.PRODUCT_NAME !== `"${NAME}"`) continue;
      Object.assign(s, {
        INFOPLIST_FILE: `${NAME}/Info.plist`,
        CODE_SIGN_ENTITLEMENTS: `${NAME}/${NAME}.entitlements`,
        CODE_SIGN_STYLE: 'Automatic',
        PRODUCT_BUNDLE_IDENTIFIER: `"${id}.widget"`,
        IPHONEOS_DEPLOYMENT_TARGET: '17.0',
        SWIFT_VERSION: '5.0',
        TARGETED_DEVICE_FAMILY: '"1"',
        GENERATE_INFOPLIST_FILE: 'NO',
        SKIP_INSTALL: 'YES',
        MARKETING_VERSION: version,
        CURRENT_PROJECT_VERSION: build,
        ...(config.ios.appleTeamId ? { DEVELOPMENT_TEAM: config.ios.appleTeamId } : {}),
      });
    }
    return c;
  });
};
