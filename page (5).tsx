'use client';

import { useState } from "react";
import { StatCards } from "@/components/dashboard/stat-cards";
import { EmergencyAlertBanner } from "@/components/dashboard/emergency-alert-banner";
import { LiveHospitalFeed } from "@/components/dashboard/live-hospital-feed";
import { Button } from "@/components/ui/button";
import { Siren } from "lucide-react";
import { RequestBloodSheet } from "@/components/dashboard/request-blood-sheet";


export default function DashboardPage() {
  const [testAlertTrigger, setTestAlertTrigger] = useState(0);

  const handleTestAlert = () => {
    // Incrementing the number re-triggers the useEffect in the banner component
    setTestAlertTrigger(count => count + 1);
  };
  
  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 bg-background">
      <EmergencyAlertBanner testTrigger={testAlertTrigger} />
      
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-2xl font-bold tracking-tight">Dashboard Overview</h2>
        <div className="flex items-center gap-2">
          <RequestBloodSheet />
          <Button onClick={handleTestAlert} variant="outline" size="sm">
              <Siren className="mr-2 h-4 w-4" />
              Test Alert
          </Button>
        </div>
      </div>

      <StatCards />

      <div className="mt-6">
        <LiveHospitalFeed />
      </div>
    </div>
  );
}
