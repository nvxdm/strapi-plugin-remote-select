import { FlexibleSelectConfig } from './FlexibleSelectConfig';

export interface RemoteSelectPreset extends Pick<FlexibleSelectConfig, 'mapping'> {
  fetch: Omit<FlexibleSelectConfig['fetch'], 'headers'> & {
    headers?: Record<string, string | number>;
  };
}

export interface RemoteSelectPluginOptions {
  variables: Record<string, string | number | any>;
  presets?: Record<string, RemoteSelectPreset>;
}
