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

const mockDonations = [
  {
    id: "DON001",
    date: "2024-05-15",
    hospital: "City General Hospital",
    bloodGroup: "A+",
    status: "Completed",
    points: 100,
  },
  {
    id: "DON002",
    date: "2024-02-10",
    hospital: "County Medical Center",
    bloodGroup: "O-",
    status: "Completed",
    points: 150,
  },
  {
    id: "DON003",
    date: "2023-11-20",
    hospital: "St. Jude's Clinic",
    bloodGroup: "B+",
    status: "Completed",
    points: 100,
  },
  {
    id: "DON004",
    date: "2023-08-01",
    hospital: "Hopewell Children's",
    bloodGroup: "A+",
    status: "Completed",
    points: 100,
  },
   {
    id: "DON005",
    date: "2023-05-22",
    hospital: "City General Hospital",
    bloodGroup: "AB+",
    status: "Canceled",
    points: 0,
  },
];

export function DonationsHistoryTable() {
    const statusVariant = (status: string): "default" | "secondary" | "destructive" => {
        switch (status) {
            case "Completed":
                return "default";
            case "Canceled":
                return "destructive";
            default:
                return "secondary";
        }
    }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Past Donations</CardTitle>
        <CardDescription>
          A record of all your blood donation activities.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Hospital</TableHead>
              <TableHead className="text-center">Blood Group</TableHead>
              <TableHead className="text-center">Points Awarded</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockDonations.map((donation) => (
              <TableRow key={donation.id}>
                <TableCell className="font-medium">{donation.date}</TableCell>
                <TableCell>{donation.hospital}</TableCell>
                <TableCell className="text-center">
                  <Badge variant="outline" className="font-mono">
                    {donation.bloodGroup}
                  </Badge>
                </TableCell>
                <TableCell className="text-center font-semibold text-primary">{donation.points}</TableCell>
                <TableCell className="text-right">
                    <Badge variant={statusVariant(donation.status)}>
                        {donation.status}
                    </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
