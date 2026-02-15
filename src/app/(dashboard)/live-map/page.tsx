import { MapCard } from "@/components/dashboard/map-card";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Live Map | ARPAN-Bloodconnect",
    description: "Live map of donors and emergency requests.",
};

export default function LiveMapPage() {
    return (
        <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 flex flex-col">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-2xl font-bold tracking-tight">Live Map</h2>
            </div>
            <div className="flex-1">
                <MapCard />
            </div>
        </div>
    );
}
