const { withAndroidManifest } = require('expo/config-plugins');

/**
 * Ensures AndroidManifest.xml does not require portrait orientation
 * (`android:required="false"`), allowing tablets, foldables, Chromebooks,
 * and Android Desktop / XR devices on Google Play.
 */
module.exports = function withOptionalPortraitFeature(config) {
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;

    if (!Array.isArray(manifest['uses-feature'])) {
      manifest['uses-feature'] = [];
    }

    const featureName = 'android.hardware.screen.portrait';
    const existing = manifest['uses-feature'].find(
      (f) => f && f.$ && f.$['android:name'] === featureName
    );

    if (existing) {
      existing.$['android:required'] = 'false';
    } else {
      manifest['uses-feature'].push({
        $: {
          'android:name': featureName,
          'android:required': 'false',
        },
      });
    }

    // Remove forced screenOrientation from MainActivity if present
    const applications = manifest.application || [];
    for (const app of applications) {
      const activities = app.activity || [];
      for (const activity of activities) {
        if (
          activity &&
          activity.$ &&
          activity.$['android:screenOrientation'] === 'portrait'
        ) {
          delete activity.$['android:screenOrientation'];
        }
      }
    }

    return cfg;
  });
};
