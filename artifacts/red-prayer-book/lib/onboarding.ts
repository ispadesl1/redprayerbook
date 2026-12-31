/**
 * Steps 6 and 9–12 describe accounts and donations, which the app does not have yet.
 * On, so this review can walk the whole approved flow. Off, those steps are skipped and
 * the progress bar counts only the steps that remain.
 */
export const SHOW_UNFINISHED_ONBOARDING = true;

export const ONBOARDING_STEPS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

const UNFINISHED: readonly OnboardingStep[] = [6, 9, 10, 11, 12];

export function activeOnboardingSteps(): OnboardingStep[] {
  if (SHOW_UNFINISHED_ONBOARDING) return [...ONBOARDING_STEPS];
  return ONBOARDING_STEPS.filter((step) => !UNFINISHED.includes(step));
}

export function stepIndex(step: OnboardingStep): number {
  return activeOnboardingSteps().indexOf(step);
}

/** A requested step, or the next one that is actually in the flow. */
export function resolveStep(step: number): OnboardingStep {
  const steps = activeOnboardingSteps();
  if (steps.includes(step as OnboardingStep)) return step as OnboardingStep;
  return steps.find((item) => item >= step) ?? steps[steps.length - 1];
}

export function nextStep(step: OnboardingStep): OnboardingStep | "done" {
  const steps = activeOnboardingSteps();
  return steps[steps.indexOf(step) + 1] ?? "done";
}

export function prevStep(step: OnboardingStep): OnboardingStep | null {
  const steps = activeOnboardingSteps();
  const index = steps.indexOf(step);
  return index > 0 ? steps[index - 1] : null;
}

/**
 * Header Skip, as in the approved flow. Steps 1–5 jump to the account step.
 * When that step is hidden, the jump lands on the name. Later skips leave the flow.
 */
export function skipTarget(step: OnboardingStep): OnboardingStep | "done" {
  if (step <= 5) return resolveStep(6);
  if (step === 6) return resolveStep(7);
  return "done";
}
