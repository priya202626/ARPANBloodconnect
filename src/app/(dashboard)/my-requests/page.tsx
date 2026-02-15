import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FileText } from "lucide-react";

export default function MyRequestsPage() {
  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-2xl font-bold tracking-tight">My Blood Requests</h2>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Your Submitted Requests</CardTitle>
          <CardDescription>
            A list of all the blood requests you have created.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center text-center p-16 text-muted-foreground bg-secondary rounded-b-lg">
          <FileText className="h-12 w-12 mb-4" />
          <p className="font-semibold text-lg mb-1">No Requests Yet</p>
          <p>You haven&apos;t created any blood requests. When you do, they will appear here.</p>
        </CardContent>
      </Card>
    </div>
  );
}
