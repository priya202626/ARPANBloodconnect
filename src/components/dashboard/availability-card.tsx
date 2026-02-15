"use client";

import { useState } from "react";
import {
  Card,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Bot } from "lucide-react";
import { cn } from "@/lib/utils";

export function AvailabilityCard() {
  const [isAvailable, setIsAvailable] = useState(false);

  const handleAvailabilityChange = (checked: boolean) => {
    setIsAvailable(checked);
  };

  return (
    <Card className="shadow-sm">
      <div className="p-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="flex items-start gap-4">
            <Bot className="h-8 w-8 text-primary mt-1 flex-shrink-0" />
            <div className="space-y-1">
              <CardTitle className="text-lg">AI-Optimized Availability</CardTitle>
              <CardDescription>
                Manage your availability to receive donation alerts.
              </CardDescription>
            </div>
          </div>
          <Switch
            id="availability-mode"
            checked={isAvailable}
            onCheckedChange={handleAvailabilityChange}
            aria-label="Toggle donation availability"
            className="flex-shrink-0 self-start md:self-center"
          />
        </div>
        <div className="mt-4 pt-4 border-t">
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "h-3 w-3 rounded-full",
                isAvailable ? "bg-green-500" : "bg-red-500"
              )}
              key={isAvailable ? 'on' : 'off'} 
            />
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2 text-sm">
              <p className="font-semibold">
                Status: {isAvailable ? "Available for Donation" : "Unavailable"}
              </p>
              <p className="text-muted-foreground">
                {isAvailable
                  ? "You are now available to receive donation alerts."
                  : "You are currently unavailable for donations."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
