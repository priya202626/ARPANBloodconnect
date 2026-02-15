'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { doc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';

import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/sidebar";
import { Header } from "@/components/dashboard/header";
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const pathname = usePathname();

  const userDocRef = useMemoFirebase(() => {
    if (!user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<{profileCompleted: boolean}>(userDocRef);

  useEffect(() => {
    // Wait for auth and profile data to load
    if (isUserLoading || (user && isProfileLoading)) {
      return;
    }

    // If not logged in, redirect to home
    if (!user) {
      router.push("/");
      return;
    }

    // If logged in, but profile is incomplete, redirect to onboarding
    // This check handles users who might try to access dashboard pages directly via URL
    if (userProfile && userProfile.profileCompleted === false) {
      router.push("/onboarding");
    }

  }, [user, userProfile, isUserLoading, isProfileLoading, router, pathname]);

  // Show a loader while checking for auth status or fetching the profile.
  const isLoading = isUserLoading || (user && isProfileLoading);
  if (isLoading || !userProfile) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }
  
  // If the user's profile is incomplete, the useEffect above will redirect them.
  // We can show a loading spinner while the redirect is in flight.
  if (userProfile.profileCompleted === false) {
     return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  // Once authenticated and profile is complete, render the full dashboard UI.
  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-background">
        <AppSidebar />
        <main className="flex flex-col flex-1">
          <Header />
          <div className="flex-1 bg-secondary">{children}</div>
        </main>
      </div>
    </SidebarProvider>
  );
}
