"use client";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "../ui/button";
import { ListFilter, LocateFixed } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export function MapCard() {
  const mapImage = PlaceHolderImages.find(p => p.id === "map-dashboard");
  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>Live Donor Map</CardTitle>
            <CardDescription>Nearby donors within a 10km radius.</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon">
              <LocateFixed className="h-4 w-4" />
              <span className="sr-only">Center on me</span>
            </Button>
             <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <ListFilter className="h-4 w-4" />
                    <span className="sr-only">Filter</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Filter by Blood Group</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuCheckboxItem checked>A+</DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem>B+</DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem checked>O+</DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem>AB+</DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem>O-</DropdownMenuCheckboxItem>
                </DropdownMenuContent>
              </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-0 relative rounded-b-lg overflow-hidden">
        {mapImage && (
            <Image 
                src={mapImage.imageUrl}
                alt={mapImage.description}
                fill
                className="object-cover"
                data-ai-hint={mapImage.imageHint}
            />
        )}
      </CardContent>
      <CardFooter className="p-2 border-t bg-background/80 backdrop-blur-sm">
        <div className="flex items-center justify-around w-full text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span>Available</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-primary"></div>
            <span>You</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span>Hospitals</span>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
