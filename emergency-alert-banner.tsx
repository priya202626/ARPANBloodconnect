import { RequestBloodForm } from "@/components/dashboard/request-blood-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Request Blood | ARPAN-Bloodconnect",
    description: "Create a new blood request for a patient in need.",
};

export default function RequestBloodPage() {
    return (
        <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-2xl font-bold tracking-tight">Create a Blood Request</h2>
            </div>
            <div className="max-w-4xl mx-auto">
              <RequestBloodForm />
            </div>
        </div>
    );
}
