import { RecentRequestsCard } from "@/components/dashboard/recent-requests-card";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import { ListFilter } from "lucide-react";

export const metadata: Metadata = {
  title: "Browse Blood Requests | ARPAN-Bloodconnect",
  description: "View and manage all blood requests.",
};

export default function RequestsPage() {
  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-2xl font-bold tracking-tight">Browse Blood Requests</h2>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 gap-1">
              <ListFilter className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                Filter by Urgency
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Filter by Urgency</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem checked>Critical</DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem>Urgent</DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem>Normal</DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <RecentRequestsCard showAll={true} />
    </div>
  );
}

    