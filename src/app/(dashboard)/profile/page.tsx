import { ProfileForm } from "@/components/dashboard/profile-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Profile | ARPAN-Bloodconnect",
    description: "Manage your profile settings.",
};

export default function ProfilePage() {
    return (
        <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-2xl font-bold tracking-tight">My Profile</h2>
            </div>
            <div className="max-w-2xl">
              <ProfileForm />
            </div>
        </div>
    );
}
