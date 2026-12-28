import { validateDemoRequest, type DemoRequestErrors, type DemoRequestField, type DemoRequestValues } from './demoRequest';

export type ContactTouchedFields = Partial<Record<DemoRequestField, true>>;

/** Before submission, expose only errors for fields the visitor has interacted with. */
export function getVisibleContactErrors(
  values: DemoRequestValues,
  touched: ContactTouchedFields,
  submissionAttempted: boolean,
  kind: 'demo' | 'contact' = 'demo',
): DemoRequestErrors {
  const errors = validateDemoRequest(values, kind);
  if (submissionAttempted) return errors;

  const visible: DemoRequestErrors = {};
  for (const field of Object.keys(errors) as DemoRequestField[]) {
    if (touched[field]) visible[field] = errors[field];
  }
  return visible;
}
