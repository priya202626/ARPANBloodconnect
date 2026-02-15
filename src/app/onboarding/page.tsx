import { OnboardingForm } from "@/components/onboarding/onboarding-form";
import { AppLogo } from "@/components/icons";

export default function OnboardingPage() {
  return (
    <div className="min-h-screen bg-secondary flex flex-col items-center justify-center p-4">
       <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[450px]">
            <div className="flex flex-col space-y-2 text-center">
                 <div className="flex justify-center items-center gap-2 mb-4">
                    <AppLogo className="size-8 text-primary" />
                    <h1 className="text-3xl font-bold font-headline">
                        ARPAN-Bloodconnect
                    </h1>
                </div>
                <h2 className="text-2xl font-bold tracking-tight">
                    Complete Your Donor Profile
                </h2>
                <p className="text-balance text-muted-foreground">
                    Please provide a few more details to get started. This is required to match you with blood requests.
                </p>
            </div>
            <OnboardingForm />
       </div>
    </div>
  );
}
