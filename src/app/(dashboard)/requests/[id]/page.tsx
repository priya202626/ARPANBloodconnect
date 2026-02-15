'use client';
import { useState, useEffect, useRef } from 'react';
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DonationCard } from '@/components/dashboard/donation-card';
import { Clock, MapPin, Droplets, AlertTriangle, User, Navigation, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

// This would typically come from route params and data fetching
const mockRequest = {
    id: "REQ002",
    hospital: "St. Jude's Clinic",
    bloodGroup: "O-",
    urgency: "Critical",
    status: "Pending",
    distance: "2.1 km",
    eta: "5 min",
    location: "Downtown Core",
    posted: "15 minutes ago",
    coords: {
        latitude: 34.0522,
        longitude: -118.2437,
    }
};

// Mock user data for donation eligibility check
const initialUser = {
    age: 28,
    weight: 75, // in kg
    lastDonationDate: new Date(new Date().setDate(new Date().getDate() - 120)), // Eligible by more than 90 days
};


export default function RequestDetailsPage({ params }: { params: { id: string } }) {
    // We'll use state to manage the user's last donation date to simulate an update post-donation
    const [user, setUser] = useState(initialUser);
    const [isNavigating, setIsNavigating] = useState(false);
    const audioRef = useRef<HTMLAudioElement>(null);


    /**
     * This effect runs once when the component mounts. If the request's urgency is
     * 'Critical', it triggers a simultaneous vibration and alarm sound to alert the user.
     * It checks for API support to avoid errors on unsupported devices (like desktops).
     */
    useEffect(() => {
        if (mockRequest.urgency === 'Critical') {
            const audio = audioRef.current;
            if (audio) {
                // Play the alarm sound
                audio.play().catch(e => console.log("Siren sound blocked by browser."));
                
                // Vibrate the device with a pattern (if supported)
                if ('vibrate' in navigator) {
                    // Pattern: 500ms vibration, 200ms pause, 500ms vibration
                    navigator.vibrate([500, 200, 500]);
                }

                // Stop the sound after 6 seconds to avoid it playing indefinitely
                const soundTimer = setTimeout(() => {
                    if (audio) {
                        audio.pause();
                        audio.currentTime = 0;
                    }
                }, 6000);

                return () => clearTimeout(soundTimer);
            }
        }
    }, []);


    const handleSuccessfulDonation = (newDonationDate: Date) => {
        setUser(prevUser => ({
            ...prevUser,
            lastDonationDate: newDonationDate,
        }));
    };

    /**
     * This function opens Google Maps with driving directions to the hospital.
     * It constructs the appropriate URL for both mobile and desktop devices.
     */
    const handleGetDirections = () => {
        setIsNavigating(true);
        const { latitude, longitude } = mockRequest.coords;

        const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`;
        const mobileMapsUrl = `comgooglemaps://?daddr=${latitude},${longitude}&directionsmode=driving`;
        const appleMapsUrl = `http://maps.apple.com/?daddr=${latitude},${longitude}&dirflg=d`;

        if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
            // Try opening Google Maps first, then fall back to Apple Maps
            window.location.href = mobileMapsUrl;
            // Note: True fallback isn't simple, as we can't detect if the app is installed.
            // A more robust solution might involve a landing page or user choice.
        } else if (/Android/.test(navigator.userAgent)) {
            window.location.href = `google.navigation:q=${latitude},${longitude}`;
        }
        else {
            window.open(mapsUrl, "_blank");
        }

        setTimeout(() => setIsNavigating(false), 2000);
    };
    
    const urgencyVariant = (urgency: string): "destructive" | "secondary" | "outline" => {
        switch (urgency) {
          case "Critical": return "destructive";
          case "Urgent": return "secondary";
          default: return "outline";
        }
    };

    return (
        <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
            <audio ref={audioRef} src="/sounds/ambulance-siren.mp3" preload="auto" />
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-2xl font-bold tracking-tight">Blood Request Details</h2>
                 <Button onClick={handleGetDirections} disabled={isNavigating}>
                    {isNavigating ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <Navigation className="mr-2 h-4 w-4" />
                    )}
                    Get Directions
                </Button>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <div className="flex justify-between items-start">
                                <CardTitle className="text-2xl">{mockRequest.hospital}</CardTitle>
                                <Badge variant={urgencyVariant(mockRequest.urgency)} className="text-base">
                                    <AlertTriangle className="mr-2 h-4 w-4" />
                                    {mockRequest.urgency}
                                </Badge>
                            </div>
                            <CardDescription>This is an active request for blood donation.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-4 text-sm">
                            <div className="flex items-center gap-2">
                                <Droplets className="h-5 w-5 text-primary" />
                                <div>
                                    <p className="text-muted-foreground">Blood Group</p>
                                    <p className="font-bold text-lg">{mockRequest.bloodGroup}</p>
                                </div>
                            </div>
                             <div className="flex items-center gap-2">
                                <MapPin className="h-5 w-5 text-primary" />
                                <div>
                                    <p className="text-muted-foreground">Location</p>
                                    <p className="font-semibold">{mockRequest.location}</p>
                                </div>
                            </div>
                             <div className="flex items-center gap-2">
                                <User className="h-5 w-5 text-primary" />
                                <div>
                                    <p className="text-muted-foreground">Distance / ETA</p>
                                    <p className="font-semibold">{mockRequest.distance} / {mockRequest.eta}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock className="h-5 w-5 text-primary" />
                                <div>
                                    <p className="text-muted-foreground">Posted</p>
                                    <p className="font-semibold">{mockRequest.posted}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="lg:col-span-1">
                    <DonationCard user={user} onSuccessfulDonation={handleSuccessfulDonation} />
                </div>
            </div>
        </div>
    );
}
