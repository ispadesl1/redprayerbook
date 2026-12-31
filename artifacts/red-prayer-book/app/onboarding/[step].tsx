import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";

/** The approved twelve-step welcome. Open `/onboarding/1` through `/onboarding/12`. In development, `?still=1` holds the motion. */
export default function Onboarding() {
  return <OnboardingFlow />;
}
