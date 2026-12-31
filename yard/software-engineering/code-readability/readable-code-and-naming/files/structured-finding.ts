export interface StructuredFinding {
  readonly file: string;
  readonly line: number;
  readonly rule: string;
  readonly message: string;
}

export type ValidationOutcome<ValidatedValue> =
  | {
      readonly isValid: true;
      readonly validatedValue: ValidatedValue;
      readonly findings: readonly [];
    }
  | {
      readonly isValid: false;
      readonly findings: readonly StructuredFinding[];
    };

export function createPassingOutcome<ValidatedValue>(
  validatedValue: ValidatedValue,
): ValidationOutcome<ValidatedValue> {
  return {
    isValid: true,
    validatedValue,
    findings: [],
  };
}

export function createFailingOutcome<ValidatedValue>(
  findings: readonly StructuredFinding[],
): ValidationOutcome<ValidatedValue> {
  if (findings.length === 0) {
    throw new Error(
      "createFailingOutcome requires at least one StructuredFinding.",
    );
  }
  return {
    isValid: false,
    findings,
  };
}
