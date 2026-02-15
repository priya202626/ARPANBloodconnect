
'use client';

import { useState, useEffect, Suspense, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Droplets, Ruler } from 'lucide-react';

// Define types
type Urgency = 'Critical' | 'Urgent' | 'Normal';
interface LiveRequest {
  id: string;
  hospitalName: string;
  city: string;
  state: string;
  bloodGroup: string;
  units: number;
  urgency: Urgency;
  lastUpdated: Date;
  coords: { latitude: number; longitude: number };
  distanceKm?: number;
}

// Mock Data
const allHospitalsData = [
    { name: 'Apollo Hospitals, Greams Road', city: 'Chennai', state: 'Tamil Nadu', coords: { latitude: 13.0623, longitude: 80.2517 } },
    { name: 'AIIMS Delhi', city: 'New Delhi', state: 'Delhi', coords: { latitude: 28.5668, longitude: 77.2117 } },
    { name: 'Fortis Memorial Research Institute', city: 'Gurugram', state: 'Haryana', coords: { latitude: 28.4595, longitude: 77.0266 } },
    { name: 'Manipal Hospital, Old Airport Road', city: 'Bengaluru', state: 'Karnataka', coords: { latitude: 12.9610, longitude: 77.6510 } },
    { name: 'Sri Ramachandra Medical Centre', city: 'Chennai', state: 'Tamil Nadu', coords: { latitude: 13.0185, longitude: 80.1472 } },
    { name: 'SRM Global Hospitals', city: 'Chennai', state: 'Tamil Nadu', coords: { latitude: 12.839, longitude: 80.046 } },
    { name: 'MIOT International', city: 'Chennai', state: 'Tamil Nadu', coords: { latitude: 12.998, longitude: 80.198 } },
    { name: 'Global Hospitals, Chennai', city: 'Chennai', state: 'Tamil Nadu', coords: { latitude: 12.981, longitude: 80.221 } },
    { name: 'KIMS Hospitals, Secunderabad', city: 'Hyderabad', state: 'Telangana', coords: { latitude: 17.433, longitude: 78.498 } },
    { name: 'Narayana Institute of Cardiac Sciences', city: 'Bengaluru', state: 'Karnataka', coords: { latitude: 12.862, longitude: 77.652 } },
    { name: 'Indraprastha Apollo Hospitals', city: 'New Delhi', state: 'Delhi', coords: { latitude: 28.539, longitude: 77.279 } },
    { name: 'Medanta - The Medicity', city: 'Gurugram', state: 'Haryana', coords: { latitude: 28.411, longitude: 77.042 } },
];

const urgencies: Urgency[] = ['Normal', 'Normal', 'Urgent', 'Critical']; // Make Critical and Urgent less frequent
const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];


// Haversine distance function
function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return d;
}

// Function to generate initial data
const generateInitialData = (): Omit<LiveRequest, 'id'>[] => {
    return allHospitalsData.map((hospital) => ({
        ...hospital,
        hospitalName: hospital.name,
        urgency: urgencies[Math.floor(Math.random() * urgencies.length)],
        bloodGroup: bloodGroups[Math.floor(Math.random() * bloodGroups.length)],
        units: Math.floor(Math.random() * 3) + 1,
        lastUpdated: new Date(Date.now() - Math.floor(Math.random() * 60) * 60000),
    }));
};

const TimeAgo = ({ date }: { date: Date }) => {
    const [timeAgo, setTimeAgo] = useState('');

    useEffect(() => {
        const update = () => {
            const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
            if (seconds < 5) { setTimeAgo('just now'); return; }
            if (seconds < 60) { setTimeAgo(`${seconds}s ago`); return; }
            const minutes = Math.floor(seconds / 60);
            setTimeAgo(`${minutes}m ago`);
        }
        update();
        const interval = setInterval(update, 5000);
        return () => clearInterval(interval);
    }, [date]);

    return <span className="font-normal">{timeAgo}</span>
};

function LiveRequestsPageContent() {
    const searchParams = useSearchParams();
    const query = searchParams.get('q');
    
    const [liveRequests, setLiveRequests] = useState<LiveRequest[]>([]);
    const [filteredRequests, setFilteredRequests] = useState<LiveRequest[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [userLocation, setUserLocation] = useState<{latitude: number, longitude: number} | null>(null);

    const beepAudioRef = useRef<HTMLAudioElement>(null);
    const sirenAudioRef = useRef<HTMLAudioElement>(null);

    const playSoundAndVibrate = (urgency: Urgency) => {
        const audioRef = urgency === 'Critical' ? sirenAudioRef : beepAudioRef;
        if(audioRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.play().catch(e => console.log("Audio play failed:", e));
            
            if ('vibrate' in navigator) {
                if (urgency === 'Critical') {
                    navigator.vibrate([500, 200, 500]); // Pattern for critical
                } else {
                    navigator.vibrate(500); // Simple vibration for urgent
                }
            }
            
            // Stop sound after a short duration
            setTimeout(() => {
                if(audioRef.current) {
                    audioRef.current.pause();
                    audioRef.current.currentTime = 0;
                }
            }, 6000);
        }
    };
    
    // Get user location
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setUserLocation({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude
                    });
                },
                (error) => {
                    console.error("Error getting user location:", error);
                    // Handle error or set a default location
                }
            );
        }
    }, []);

    // Initial data load and updates
    useEffect(() => {
        const initialRawData = generateInitialData();
        const dataWithIds = initialRawData.map((req, index) => ({
            ...req,
            id: `REQ${Date.now()}${index}`
        }));
        setLiveRequests(dataWithIds);
        setIsLoading(false);

        const interval = setInterval(() => {
            setLiveRequests(prevRequests => {
                const newRequest = {
                    ...generateInitialData()[Math.floor(Math.random() * allHospitalsData.length)],
                    id: `REQ${Date.now()}`,
                    lastUpdated: new Date()
                };
                // Keep the list from growing indefinitely
                const updated = [newRequest, ...prevRequests].slice(0, 20);
                return updated;
            });
        }, 15000);
        
        // Cleanup function to stop sounds when component unmounts
        return () => {
            clearInterval(interval);
            if (sirenAudioRef.current) sirenAudioRef.current.pause();
            if (beepAudioRef.current) beepAudioRef.current.pause();
        };

    }, []);

    // Filtering and distance calculation
    useEffect(() => {
        if(liveRequests.length > 0 && userLocation) {
            const lowerCaseQuery = query?.toLowerCase() || '';

            const processedRequests = liveRequests.map(req => ({
                ...req,
                distanceKm: getDistanceFromLatLonInKm(userLocation.latitude, userLocation.longitude, req.coords.latitude, req.coords.longitude)
            })).filter(req => 
                req.hospitalName.toLowerCase().includes(lowerCaseQuery)
            ).sort((a,b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
            
            setFilteredRequests(processedRequests);

            // Play sound for highest urgency in view
            const highestUrgencyInView = processedRequests.find(r => r.urgency === 'Critical') 
                ? 'Critical' 
                : processedRequests.find(r => r.urgency === 'Urgent') 
                ? 'Urgent' 
                : null;
            
            if (highestUrgencyInView) {
                 setTimeout(() => playSoundAndVibrate(highestUrgencyInView), 100);
            }
        }
    }, [liveRequests, userLocation, query]);

    const getUrgencyStyles = (urgency: Urgency) => {
        switch (urgency) {
            case 'Critical': return { badge: 'destructive', text: 'text-destructive', border: 'border-destructive' };
            case 'Urgent': return { badge: 'secondary', text: 'text-amber-600', border: 'border-amber-500' };
            case 'Normal': return { badge: 'outline', text: 'text-green-600', border: 'border-green-500' };
            default: return { badge: 'outline', text: '', border: 'border-border' };
        }
    };
    
    return (
        <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 bg-secondary">
            <audio ref={sirenAudioRef} src="/sounds/ambulance-siren.mp3" preload="auto" />
            <audio ref={beepAudioRef} src="/sounds/beep.mp3" preload="auto" />

            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-2xl font-bold tracking-tight">
                    Live Blood Requests {query ? `for "${query}"`: ''}
                </h2>
                <div className="flex items-center gap-2">
                    <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                    </span>
                    <span className="font-semibold text-sm text-primary">LIVE</span>
                 </div>
            </div>
            {isLoading || !userLocation ? (
                 <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="ml-4 text-muted-foreground">{!userLocation ? "Waiting for location..." : "Loading requests..."}</p>
                 </div>
            ) : filteredRequests.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filteredRequests.map(req => {
                        const styles = getUrgencyStyles(req.urgency);
                        return (
                            <Link href={`/requests/${req.id}`} key={req.id} className="block">
                                <Card className={`shadow-sm bg-card border-t-4 h-full transition-shadow hover:shadow-md ${styles.border}`}>
                                    <CardHeader>
                                        <div className="flex justify-between items-start gap-2">
                                            <CardTitle className="text-lg leading-tight">{req.hospitalName}</CardTitle>
                                            <Badge variant={styles.badge} className="flex-shrink-0">{req.urgency}</Badge>
                                        </div>
                                        <CardDescription>{req.city}, {req.state}</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex justify-between items-center text-sm font-semibold">
                                            <div className="flex items-center gap-2">
                                                <Droplets className="h-4 w-4 text-primary" />
                                                <span>{req.bloodGroup}</span>
                                                <span className="text-xs text-muted-foreground">({req.units} units)</span>
                                            </div>
                                             {req.distanceKm !== undefined && (
                                                <div className="flex items-center gap-2">
                                                    <Ruler className="h-4 w-4 text-primary" />
                                                    <span>{req.distanceKm.toFixed(1)} km</span>
                                                </div>
                                             )}
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-4">
                                            Last Updated: <TimeAgo date={req.lastUpdated} />
                                        </p>
                                    </CardContent>
                                </Card>
                            </Link>
                        )
                    })}
                </div>
            ) : (
                <Card className="text-center py-16 text-muted-foreground bg-card">
                    <p>No active blood requests found{query ? ` matching "${query}"` : ''}.</p>
                </Card>
            )}
        </div>
    )
}

export default function LiveRequestsPage() {
    return (
        <Suspense fallback={<div className="flex-1 space-y-6 p-4 md:p-8 pt-6 bg-secondary"><div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div></div>}>
            <LiveRequestsPageContent />
        </Suspense>
    )
}
