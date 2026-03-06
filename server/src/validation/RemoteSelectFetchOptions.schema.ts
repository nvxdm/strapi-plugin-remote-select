import * as yup from 'yup';

export const RemoteSelectFetchOptionsSchema = yup.object().shape({
  fetch: yup.object().shape({
    url: yup.string().required(),
    method: yup.string().oneOf(['GET', 'POST', 'PUT']).optional(),
    headers: yup.string().optional(),
    body: yup.string().optional(),
  }),
  search: yup.string().optional(),
  mapping: yup.object().shape({
    sourceJsonPath: yup.string().required(),
    valueJsonPath: yup.string().optional(),
    labelJsonPath: yup.string().optional(),
  }),
});

export const PresetFetchOptionsSchema = yup.object().shape({
  preset: yup.string().required(),
  search: yup.string().optional(),
  mapping: yup
    .object()
    .optional()
    .shape({
      sourceJsonPath: yup.string().optional(),
      labelJsonPath: yup.string().optional(),
      valueJsonPath: yup.string().optional(),
    })
    .nullable(),
});
