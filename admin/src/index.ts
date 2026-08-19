import { StrapiApp } from '@strapi/strapi/admin';
import { Initializer } from './components/Initializer';
import { registerRemoteSelect } from './components/RemoteSelect/registerRemoteSelect';
import { registerSearchableRemoteSelect } from './components/SearchableRemoteSelect/registerSearchableRemoteSelect';
import { PLUGIN_ID } from './pluginId';
import { fetchPresetNames } from './utils/fetchPresetNames';
import { getTranslation } from './utils/getTranslation';

export default {
  register(app: StrapiApp) {
    app.registerPlugin({
      id: PLUGIN_ID,
      initializer: Initializer,
      isReady: false,
      name: PLUGIN_ID,
    });

    const presetNames = fetchPresetNames();
    registerRemoteSelect(app, presetNames);
    registerSearchableRemoteSelect(app, presetNames);
  },

  async registerTrads(app: any) {
    const { locales } = app;

    const importedTranslations = await Promise.all(
      (locales as string[]).map((locale) => {
        return import(`./translations/${locale}.json`)
          .then(({ default: data }) => {
            return {
              data: Object.fromEntries(
                Object.entries(data as Record<string, string>).map(([key, value]) => [
                  getTranslation(key),
                  value,
                ])
              ),
              locale,
            };
          })
          .catch(() => {
            return {
              data: {},
              locale,
            };
          });
      })
    );

    return importedTranslations;
  },
};
