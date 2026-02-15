"use client";

import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { RequestBloodForm } from "@/components/dashboard/request-blood-form";

export function RequestBloodSheet() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button>Request Blood</Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Create a Blood Request</SheetTitle>
          <SheetDescription>
            Fill out the form below. Your request will be sent to nearby, eligible donors.
          </SheetDescription>
        </SheetHeader>
        <div className="py-6">
          <RequestBloodForm />
        </div>
      </SheetContent>
    </Sheet>
  );
}
