import { DonationsHistoryTable } from "@/components/dashboard/donations-history-table";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "My Donation History | ARPAN-Bloodconnect",
    description: "View your past donations.",
};

export default function DonationsPage() {
    return (
        <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-2xl font-bold tracking-tight">My Donation History</h2>
            </div>
            <DonationsHistoryTable />
        </div>
    );
}

    