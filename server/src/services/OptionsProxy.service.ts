import { Core } from '@strapi/strapi';
import { query } from 'jsonpath';
import { render } from 'micromustache';
import type { FlexibleSelectMappingConfig } from '../../../types/FlexibleSelectConfig';
import type {
  RemoteSelectFetchOptions,
  RemoteSelectFetchOptionsCustom,
  RemoteSelectFetchOptionsPreset,
} from '../../../types/RemoteSelectFetchOptions';
import type {
  RemoteSelectPluginOptions,
  RemoteSelectPreset,
} from '../../../types/RemoteSelectPluginOptions';
import type { SearchableRemoteSelectValue } from '../../../types/SearchableRemoteSelectValue';

const PLUGIN_CONFIG_KEY = 'plugin::remote-select';

export const OptionsProxyService = ({ strapi }: { strapi: Core.Strapi }) => {
  /** Reads the plugin configuration from Strapi config, providing safe defaults. */
  function getPluginConfig(): RemoteSelectPluginOptions {
    return (
      strapi.config.get<RemoteSelectPluginOptions>(PLUGIN_CONFIG_KEY) ?? {
        variables: {},
        presets: {},
      }
    );
  }

  /** Type guard: checks whether the given config references a named preset. */
  function isPresetConfig(
    config: RemoteSelectFetchOptions
  ): config is RemoteSelectFetchOptionsPreset {
    return 'preset' in config && typeof config.preset === 'string' && !!config.preset;
  }

  /** Substitutes `{{ variableName }}` placeholders in a string using micromustache with the given scope (defaults to plugin config variables). */
  function replaceVariables(str: string, scope: Record<string, string | number> = {}): string {
    scope = { ...scope, ...(getPluginConfig().variables ?? {}) };
    if (!str || typeof str !== 'string') return str;
    return render(str, scope);
  }

  /** Parses raw multi-line header text into a key-value record. Duplicate keys are merged with ", ". */
  function parseStringHeaders(headers?: string): Record<string, string> {
    if (!headers) return {};

    const result: Record<string, string> = {};
    const lines = replaceVariables(headers).trim().split('\n');

    for (const row of lines) {
      const colonIndex = row.indexOf(':');
      if (colonIndex === -1) continue;

      const key = row.slice(0, colonIndex).trim().toLowerCase();
      const value = row.slice(colonIndex + 1).trim();

      result[key] = result[key] !== undefined ? `${result[key]}, ${value}` : value;
    }

    return result;
  }

  /** Looks up a named preset and returns its raw fetch/mapping config. Throws if not found. */
  function resolvePreset(presetName: string): RemoteSelectFetchOptionsCustom {
    const { presets = {} } = getPluginConfig();
    const preset: RemoteSelectPreset | undefined = presets[presetName];

    if (!preset) {
      throw new Error(`Preset "${presetName}" not found`);
    }

    return {
      ...preset,
      fetch: {
        ...preset.fetch,
        headers: Object.entries(preset.fetch.headers ?? {})
          .map(([key, value]) => `${key}: ${value}`)
          .join('\n'),
      },
    };
  }

  /** Extracts a label from a single option. Supports micromustache templates (e.g. "{{ name }} - {{ code }}") or a JSON path. */
  function getOptionLabel(rawOption: any, pathOrTemplate: string): string {
    if (pathOrTemplate.includes('{{') && pathOrTemplate.includes('}}')) {
      return render(pathOrTemplate, rawOption);
    }
    return getOptionValue(rawOption, pathOrTemplate);
  }

  /** Extracts a single value from an option object using a JSON path expression. Always returns a string. */
  function getOptionValue(rawOption: any, jsonPath: string): string {
    const value = query(rawOption, jsonPath || '$', 1)?.[0];
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return value.toString();
    return JSON.stringify(value);
  }

  /** Maps a raw API response into deduplicated label/value option pairs using the mapping config. */
  function parseOptions(
    response: any,
    mappingConfig: FlexibleSelectMappingConfig
  ): SearchableRemoteSelectValue[] {
    const options = query(response, mappingConfig.sourceJsonPath || '$');

    const seen = new Map<string, SearchableRemoteSelectValue>();

    for (const option of options) {
      if (option === undefined || option === null) continue;

      const entry: SearchableRemoteSelectValue =
        typeof option !== 'object'
          ? { value: String(option), label: String(option) }
          : {
              value: getOptionValue(option, mappingConfig.valueJsonPath),
              label: getOptionLabel(option, mappingConfig.labelJsonPath),
            };

      if (!seen.has(entry.value)) {
        seen.set(entry.value, entry);
      }
    }

    return Array.from(seen.values());
  }

  return {
    /** Returns all available preset names from the plugin configuration. */
    getPresetNames(): string[] {
      return Object.keys(getPluginConfig().presets ?? {});
    },

    /** Fetches options from a remote API. Resolves presets, applies variable/search substitutions, and parses the response. */
    async getOptionsByConfig(config: RemoteSelectFetchOptions) {
      const resolved: RemoteSelectFetchOptionsCustom = isPresetConfig(config)
        ? resolvePreset(config.preset)
        : config;

      const scope: Record<string, string | number> = {};

      if (config.search !== undefined) {
        scope.q = config.search;
      }

      const url = replaceVariables(resolved.fetch.url, scope);
      const body = resolved.fetch.body ? replaceVariables(resolved.fetch.body, scope) : undefined;

      const fetchInit: RequestInit = {
        method: resolved.fetch.method,
        headers: parseStringHeaders(resolved.fetch.headers),
      };

      if (resolved.fetch.method !== 'GET' && body) {
        fetchInit.body = body;
      }

      const res = await fetch(url, fetchInit);
      const response = await res.json();

      return parseOptions(response, resolved.mapping);
    },
  };
};

export default OptionsProxyService;
