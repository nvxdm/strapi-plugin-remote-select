import { FlexibleSelectConfig } from './FlexibleSelectConfig';

export type RemoteSelectFetchOptionsCustom = Pick<FlexibleSelectConfig, 'fetch' | 'mapping'> & {
  search?: string;
};

export interface RemoteSelectFetchOptionsPreset {
  preset: string;
  search?: string;
}

export type RemoteSelectFetchOptions =
  | RemoteSelectFetchOptionsCustom
  | RemoteSelectFetchOptionsPreset;
