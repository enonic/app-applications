import type { Application, ApplicationDisplayState } from './application.types';

/**
 * What state to show and filter by. A codeless application reports started, as XP has nothing to
 * run for it, so it reads as installed instead — in the row, the details header and the State
 * filter alike, which keeps a filter pick and what the rows say in step.
 */
export function displayStateOf({
  state,
  codeless,
}: Pick<Application, 'state' | 'codeless'>): ApplicationDisplayState {
  return codeless ? 'INSTALLED' : state;
}
