'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { AlertTriangle, X, VolumeX, Volume2, MapPin, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { useToast } from '@/hooks/use-toast';

// Expanded interface for requests, including coordinates
interface CriticalRequest {
  id: string;
  hospitalName: string;
  bloodGroup: string;
  location: string;
  distance: string;
  postedAt: string;
  coords: {
    latitude: number;
    longitude: number;
  };
}

// Mock data for potential emergency requests
const mockEmergencyRequests: Omit<CriticalRequest, 'distance' | 'postedAt'>[] = [
  { id: 'CRIT001', hospitalName: 'Apollo Hospitals, Greams Road', bloodGroup: 'O-', location: 'Chennai', coords: { latitude: 13.0623, longitude: 80.2517 } },
  { id: 'CRIT002', hospitalName: 'Fortis Memorial Research Institute', bloodGroup: 'A+', location: 'Gurugram', coords: { latitude: 28.4595, longitude: 77.0266 } },
  { id: 'CRIT003', hospitalName: 'Manipal Hospital, Old Airport Road', bloodGroup: 'B-', location: 'Bengaluru', coords: { latitude: 12.961, longitude: 77.651 } },
  // Let's add one far away from a typical user in India to test the distance logic
  { id: 'CRIT004', hospitalName: 'Mount Sinai Hospital', bloodGroup: 'AB+', location: 'New York', coords: { latitude: 40.7905, longitude: -73.9534 } },
];

const sirenSoundUrl = '/sounds/ambulance-siren.mp3';
const ALERT_RADIUS_KM = 20;
const RECHECK_INTERVAL_MS = 15000;

// Haversine distance calculation
function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2-lat1);
  const dLon = deg2rad(lon2-lon1);
  const a =
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon/2) * Math.sin(dLon/2)
    ;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const d = R * c; // Distance in km
  return d;
}

function deg2rad(deg: number) {
  return deg * (Math.PI/180)
}

export function EmergencyAlertBanner({ testTrigger }: { testTrigger?: number }) {
  const [permissionStatus, setPermissionStatus] = useState<'prompt' | 'granted' | 'denied'>('prompt');
  const [nearbyCriticalRequest, setNearbyCriticalRequest] = useState<CriticalRequest | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isResponding, setIsResponding] = useState(false);
  
  const { toast } = useToast();
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioUnlockedRef = useRef(false);
  const soundPlayedForRequestIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (testTrigger && testTrigger > 0) {
      const testRequest: CriticalRequest = {
        id: `CRIT_TEST_${testTrigger}`,
        hospitalName: "Test Emergency Alert",
        bloodGroup: "Any",
        location: "Your Area",
        distance: "1.5 km away",
        postedAt: "Just now",
        coords: { latitude: 13.0623, longitude: 80.2517 },
      };
      setNearbyCriticalRequest(testRequest);
    }
  }, [testTrigger]);


  // Effect to unlock audio context on first user interaction
  useEffect(() => {
    const unlockAudio = async () => {
      if (audioUnlockedRef.current) return;
      
      const audio = audioRef.current;
      if (audio) {
        try {
          await audio.play();
          audio.pause();
          audio.currentTime = 0;
          audioUnlockedRef.current = true;
          console.log("Audio context unlocked by user interaction.");
        } catch (error) {
          console.log("Audio unlock failed, will retry on next interaction:", error);
        }
      }
    };

    document.addEventListener('click', unlockAudio, { once: true });
    document.addEventListener('touchstart', unlockAudio, { once: true });

    return () => {
      document.removeEventListener('click', unlockAudio);
      document.removeEventListener('touchstart', unlockAudio);
    };
  }, []);

  // Main effect for location checking and alert triggering
  useEffect(() => {
    const checkForEmergencies = () => {
      if (!navigator.geolocation) {
        setPermissionStatus('denied');
        return;
      }
      
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setPermissionStatus('granted');
          const { latitude, longitude } = position.coords;
          
          let foundRequest: (Omit<CriticalRequest, 'distance' | 'postedAt'> & { distanceKm: number }) | null = null;
          
          for (const req of mockEmergencyRequests) {
            const distance = getDistanceFromLatLonInKm(latitude, longitude, req.coords.latitude, req.coords.longitude);
            if (distance <= ALERT_RADIUS_KM) {
              foundRequest = { ...req, distanceKm: distance };
              break;
            }
          }
          
          if (foundRequest) {
            setNearbyCriticalRequest({
                ...foundRequest,
                distance: `${foundRequest.distanceKm.toFixed(1)} km away`,
                postedAt: 'Just now',
            });
          } else {
            // Do not clear existing alert if it's a test alert
            setNearbyCriticalRequest(current => current && current.id.startsWith('CRIT_TEST_') ? current : null);
          }
        },
        () => {
          setPermissionStatus('denied');
          setNearbyCriticalRequest(null);
        }
      );
    };

    checkForEmergencies(); // Initial check
    const intervalId = setInterval(checkForEmergencies, RECHECK_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, []);

  const handleRespondNow = useCallback(() => {
    if (isResponding) return;
    if (!nearbyCriticalRequest) return;

    setIsResponding(true);
    const { latitude: hospitalLat, longitude: hospitalLng } = nearbyCriticalRequest.coords || {};

    if (!hospitalLat || !hospitalLng) {
      toast({
        variant: 'destructive',
        title: 'Hospital location unavailable.',
      });
      setIsResponding(false);
      return;
    }
  
    if (!navigator.geolocation) {
      toast({
        variant: 'destructive',
        title: 'Location permission required to get directions.',
        description: 'Geolocation is not supported by your browser.'
      });
      setIsResponding(false);
      return;
    }
  
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude: userLat, longitude: userLng } = position.coords;
        const mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${hospitalLat},${hospitalLng}&travelmode=driving`;
        window.open(mapsUrl, '_blank');
        setIsResponding(false);
      },
      () => {
        toast({
          variant: 'destructive',
          title: 'Location permission required to get directions.',
        });
        setIsResponding(false);
      }
    );
  }, [isResponding, nearbyCriticalRequest, toast]);

  // Effect to handle audio playback, vibration, and automatic navigation
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const isNewAlert = nearbyCriticalRequest && soundPlayedForRequestIdRef.current !== nearbyCriticalRequest.id;

    if (isNewAlert) {
      soundPlayedForRequestIdRef.current = nearbyCriticalRequest.id; // Mark as processed

      const shouldTriggerAlerts = !isMuted && audioUnlockedRef.current;

      if (shouldTriggerAlerts) {
        // 1. Trigger device vibration immediately.
        if ('vibrate' in navigator) {
            navigator.vibrate([500, 200, 500]);
        }
        
        // 2. Play alarm sound
        audio.currentTime = 0;
        const playPromise = audio.play();
        if (playPromise) {
            playPromise.catch(error => console.log("Siren play prevented by browser:", error));
        }

        const soundTimer = setTimeout(() => {
            if (audio) {
                audio.pause();
                audio.currentTime = 0;
            }
        }, 6000);
        
        // 3. Automatically initiate navigation after a brief delay
        const navigationTimer = setTimeout(() => {
            handleRespondNow();
        }, 1000);

        return () => {
          clearTimeout(soundTimer);
          clearTimeout(navigationTimer);
        }
      }
    } else if (!nearbyCriticalRequest) {
        if (audio) {
            audio.pause();
            audio.currentTime = 0;
        }
    }
  }, [nearbyCriticalRequest, isMuted, handleRespondNow]);


  const handleMuteToggle = () => setIsMuted(prev => !prev);
  const handleClose = () => {
    setNearbyCriticalRequest(null);
    if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
    }
  };

  if (permissionStatus === 'denied' && !nearbyCriticalRequest) {
    return (
        <Alert variant="destructive" className="mb-6 border-amber-500 text-amber-700 dark:text-amber-500 [&>svg]:text-amber-500">
            <MapPin className="h-4 w-4" />
            <AlertTitle>Location Access Required</AlertTitle>
            <AlertDescription>
                Please enable location services in your browser to receive nearby emergency alerts.
            </AlertDescription>
        </Alert>
    )
  }

  if (!nearbyCriticalRequest) {
    return null;
  }

  return (
    <div className="w-full bg-primary text-primary-foreground p-4 rounded-lg shadow-lg animate-pulse mb-6">
       <audio ref={audioRef} src={sirenSoundUrl} preload="auto" />
      <div className="container mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <AlertTriangle className="h-8 w-8" />
          <div className="flex flex-col md:flex-row md:items-center md:gap-6">
             <h3 className="font-bold text-lg">🚨 CRITICAL BLOOD EMERGENCY NEAR YOU</h3>
            <div className="text-sm">
                <span><span className="font-semibold">{nearbyCriticalRequest.hospitalName}</span> ({nearbyCriticalRequest.distance}) requires <span className="font-semibold">{nearbyCriticalRequest.bloodGroup}</span> blood.</span>
                <span className="hidden md:inline"> | </span>
                <span className="block md:inline">Posted: {nearbyCriticalRequest.postedAt}.</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="default" 
            size="sm" 
            className="bg-white text-primary hover:bg-white/90 w-36" 
            onClick={handleRespondNow}
            disabled={isResponding}
          >
             {isResponding ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Opening...
              </>
            ) : "Respond Now"}
          </Button>
          <Button variant="outline" size="icon" className="text-white border-white/50 hover:bg-white/20 hover:text-white" onClick={handleMuteToggle}>
            {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            <span className="sr-only">Mute</span>
          </Button>
           <Button variant="ghost" size="icon" className="hover:bg-white/20" onClick={handleClose}>
            <X className="h-5 w-5" />
            <span className="sr-only">Close</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
