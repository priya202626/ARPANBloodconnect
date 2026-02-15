'use client';

import { useState, useEffect } from 'react';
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
import { Badge } from "@/components/ui/badge";

interface HospitalRequest {
    hospitalName: string;
    bloodGroup: string;
    units: number;
    urgency: 'Critical' | 'Urgent' | 'Normal';
    lastUpdated: Date;
}

const initialRequests: HospitalRequest[] = [
    { hospitalName: 'Apollo Hospitals, Chennai', bloodGroup: 'A+', units: 2, urgency: 'Urgent', lastUpdated: new Date() },
    { hospitalName: 'Sri Ramachandra Medical Centre', bloodGroup: 'O-', units: 1, urgency: 'Critical', lastUpdated: new Date(Date.now() - 60000 * 2) },
    { hospitalName: 'MIOT International', bloodGroup: 'B+', units: 3, urgency: 'Normal', lastUpdated: new Date(Date.now() - 60000 * 5) },
    { hospitalName: 'Global Hospitals, Chennai', bloodGroup: 'AB+', units: 1, urgency: 'Normal', lastUpdated: new Date(Date.now() - 60000 * 10) },
];

const allHospitals = [
    'Apollo Hospitals, Chennai',
    'Sri Ramachandra Medical Centre',
    'SRM Global Hospitals',
    'MIOT International',
    'Global Hospitals, Chennai',
    'Fortis Malar Hospital',
    'Kauvery Hospital'
];
const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const urgencies: ('Critical' | 'Urgent' | 'Normal')[] = ['Normal', 'Urgent', 'Critical'];

function createNewRequest(): HospitalRequest {
    return {
        hospitalName: allHospitals[Math.floor(Math.random() * allHospitals.length)],
        bloodGroup: bloodGroups[Math.floor(Math.random() * bloodGroups.length)],
        units: Math.floor(Math.random() * 3) + 1,
        urgency: urgencies[Math.floor(Math.random() * urgencies.length)],
        lastUpdated: new Date(),
    }
}

const TimeAgo = ({ date }: { date: Date }) => {
    const [timeAgo, setTimeAgo] = useState('');

    useEffect(() => {
        const update = () => {
            const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
            if (seconds < 5) {
                setTimeAgo('just now');
                return;
            }
            if (seconds < 60) {
                setTimeAgo(`${seconds}s ago`);
                return;
            }
            const minutes = Math.floor(seconds / 60);
            setTimeAgo(`${minutes}m ago`);
        }
        update();
        const interval = setInterval(update, 5000);
        return () => clearInterval(interval);
    }, [date]);

    return <span>{timeAgo}</span>
}


export function LiveHospitalFeed() {
  const [requests, setRequests] = useState<HospitalRequest[]>(initialRequests);

  useEffect(() => {
    const interval = setInterval(() => {
        setRequests(prev => {
            const newRequests = [...prev.slice(0, 4)];
            return [createNewRequest(), ...newRequests];
        });
    }, 10000); // Update every 10 seconds

    return () => clearInterval(interval);
  }, []);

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

  return (
    <Card className="bg-card shadow-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Live Hospital Blood Requirements</CardTitle>
            <CardDescription>Real-time feed of blood needs from connected hospitals.</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
            </span>
            <span className="font-semibold text-sm text-primary">LIVE</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
         <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Hospital</TableHead>
              <TableHead className="text-center">Blood Group</TableHead>
              <TableHead className="text-center">Units</TableHead>
              <TableHead className="text-center">Urgency</TableHead>
              <TableHead className="text-right">Last Updated</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests.map((req, index) => (
              <TableRow key={index} className={req.urgency === 'Critical' ? 'bg-red-50 dark:bg-red-900/10' : ''}>
                <TableCell className="font-medium">{req.hospitalName}</TableCell>
                <TableCell className="text-center">
                    <Badge variant="outline" className="font-mono text-base">{req.bloodGroup}</Badge>
                </TableCell>
                <TableCell className="text-center font-semibold text-primary">{req.units}</TableCell>
                <TableCell className="text-center">
                  <Badge variant={urgencyVariant(req.urgency)}>
                    {req.urgency}
                  </Badge>
                </TableCell>
                 <TableCell className="text-right text-muted-foreground">
                    <TimeAgo date={req.lastUpdated} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
