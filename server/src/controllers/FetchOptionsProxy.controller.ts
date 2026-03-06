import type { Core } from '@strapi/strapi';
import { errors } from '@strapi/utils';
import { RemoteSelectFetchOptions } from '../../../types/RemoteSelectFetchOptions';
import { OptionsProxyService } from '../services/OptionsProxy.service';
import {
  PresetFetchOptionsSchema,
  RemoteSelectFetchOptionsSchema,
} from '../validation/RemoteSelectFetchOptions.schema';

const { ValidationError } = errors;
export default ({ strapi }: { strapi: Core.Strapi }) => ({
  async index(ctx: any): Promise<void> {
    try {
      const isPreset = ctx.request.body && typeof ctx.request.body.preset === 'string';

      const schema = isPreset ? PresetFetchOptionsSchema : RemoteSelectFetchOptionsSchema;

      const flexibleSelectConfig = (await schema.validate(ctx.request.body, {
        strict: true,
        stripUnknown: true,
        abortEarly: false,
      })) as any as RemoteSelectFetchOptions;

      ctx.body = await (
        strapi.plugin('remote-select').service('OptionsProxyService') as ReturnType<
          typeof OptionsProxyService
        >
      ).getOptionsByConfig(flexibleSelectConfig);
    } catch (error) {
      if (error.name === 'ValidationError')
        throw new ValidationError('Validation error', error.errors);
      throw error;
    }
  },

  async getPresets(ctx: any): Promise<void> {
    const service = strapi.plugin('remote-select').service('OptionsProxyService') as ReturnType<
      typeof OptionsProxyService
    >;
    ctx.body = service.getPresetNames();
  },
});
