import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { HeartPulse, Droplets, Medal } from "lucide-react";

const stats = [
  {
    title: "Donations Made",
    value: "12",
    icon: HeartPulse,
    description: "Total successful donations",
  },
  {
    title: "Lives Saved",
    value: "36",
    icon: Droplets,
    description: "Estimated impact",
  },
  {
    title: "Reward Points",
    value: "1,200",
    icon: Medal,
    description: "Earned from donations",
  },
];

export function StatCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {stats.map((stat) => (
        <Card key={stat.title} className="bg-card border-t-4 border-primary shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <stat.icon className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{stat.value}</div>
            <p className="text-xs text-muted-foreground">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
