import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "../ui/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const mockRequests = [
   {
    id: "REQ002",
    hospital: "St. Jude's Clinic",
    bloodGroup: "O-",
    urgency: "Critical",
    status: "Pending",
    distance: "2.1 km",
    eta: "5 min",
  },
  {
    id: "REQ001",
    hospital: "City General Hospital",
    bloodGroup: "A+",
    urgency: "Urgent",
    status: "Pending",
    distance: "5.2 km",
    eta: "12 min",
  },
    {
    id: "REQ004",
    hospital: "Hopewell Children's",
    bloodGroup: "AB+",
    urgency: "Urgent",
    status: "Pending",
    distance: "7.8 km",
    eta: "18 min",
  },
  {
    id: "REQ003",
    hospital: "County Medical Center",
    bloodGroup: "B+",
    urgency: "Normal",
    status: "Fulfilled",
    distance: "10.5 km",
    eta: "25 min",
  },
   {
    id: "REQ005",
    hospital: "Downtown Emergency",
    bloodGroup: "O+",
    urgency: "Normal",
    status: "Pending",
    distance: "3.5 km",
    eta: "8 min",
  },
  {
    id: "REQ006",
    hospital: "Mountain View Hospital",
    bloodGroup: "A-",
    urgency: "Normal",
    status: "Fulfilled",
    distance: "15.0 km",
    eta: "30 min",
  },
];

interface RecentRequestsCardProps {
    showAll?: boolean;
}

export function RecentRequestsCard({ showAll = false }: RecentRequestsCardProps) {
  const urgencyVariant = (urgency: string): "destructive" | "secondary" | "outline" => {
    switch (urgency) {
      case "Critical":
        return "destructive";
      case "Urgent":
        return "secondary";
      default:
        return "outline";
    }
  };

  const requestsToShow = showAll ? mockRequests : mockRequests.slice(0, 3);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center">
        <div className="grid gap-2">
          <CardTitle>Recent Emergency Requests</CardTitle>
          <CardDescription>
            {showAll ? "All active blood requests from nearby hospitals." : "Top 3 active blood requests from nearby hospitals."}
          </CardDescription>
        </div>
        {!showAll && (
            <Button asChild size="sm" className="ml-auto gap-1">
            <Link href="/requests">
                View All
                <ArrowRight className="h-4 w-4" />
            </Link>
            </Button>
        )}
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Hospital</TableHead>
              <TableHead>Distance / ETA</TableHead>
              <TableHead className="text-center">Blood Group</TableHead>
              <TableHead className="text-center">Urgency</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requestsToShow.map((req) => (
              <TableRow key={req.id}>
                <TableCell>
                  <div className="font-medium">{req.hospital}</div>
                </TableCell>
                <TableCell>
                  <div className="font-semibold">{req.distance}</div>
                  <div className="text-xs text-muted-foreground">{req.eta}</div>
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant="outline" className="font-mono">
                    {req.bloodGroup}
                  </Badge>
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant={urgencyVariant(req.urgency)}>
                    {req.urgency}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                    <Button variant="outline" size="sm" asChild>
                        <Link href={`/requests/${req.id}`}>View</Link>
                    </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
