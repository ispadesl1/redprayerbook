import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";

/** The approved twelve-step welcome. Open `/onboarding/1` through `/onboarding/12`. Add `?still=1` for a settled frame. */
export default function Onboarding() {
  return <OnboardingFlow />;
}
