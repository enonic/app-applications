import { AppError } from '@enonic/ui-utils';

/**
 * Core refused to install over an application, or to uninstall one, because the request removes
 * what exists as nodes only: the descriptor and schema of a codeless application, or the schema of
 * an application modified through the Schema library after it was installed. The same request with
 * `force` goes through — so this is a question for the operator, not a failure to report.
 */
export class ForceRequiredError extends AppError {
  override readonly name = 'ForceRequiredError';
}
