"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { doc, updateDoc } from "firebase/firestore";
import { Loader2, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";

const onboardingSchema = z.object({
  name: z.string().min(2, "Full name must be at least 2 characters."),
  age: z.coerce.number()
    .min(18, "You must be at least 18 to donate.")
    .max(60, "You must be 60 or younger to donate."),
  phoneNumber: z.string().min(10, "Please enter a valid 10-digit phone number.").max(15, "Phone number is too long."),
  weight: z.coerce.number().min(50, "Minimum weight to donate is 50 kg."),
  bloodGroup: z.string().min(1, "Please select your blood group."),
  city: z.string().min(2, "Please enter a city name."),
  latitude: z.number({required_error: "Location is required. Please use the auto-detect button."}),
  longitude: z.number({required_error: "Location is required. Please use the auto-detect button."}),
});

export function OnboardingForm() {
  const { toast } = useToast();
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);

  const userDocRef = useMemoFirebase(() => {
    if (!user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);
  
  const { data: userProfile, isLoading: isProfileLoading } = useDoc(userDocRef);

  const form = useForm<z.infer<typeof onboardingSchema>>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
        name: "",
        phoneNumber: "",
        bloodGroup: "",
        city: "",
    },
  });

  useEffect(() => {
    if (userProfile) {
        // Pre-fill form with existing data if available
        form.reset({
            name: userProfile.name || "",
            age: userProfile.age || undefined,
            phoneNumber: userProfile.phoneNumber || "",
            weight: userProfile.weight || undefined,
            bloodGroup: userProfile.bloodGroup || "",
            city: userProfile.address || "", // Assuming address field stores city for now
            latitude: userProfile.currentLatitude || undefined,
            longitude: userProfile.currentLongitude || undefined,
        });

        // If profile is somehow already complete, redirect to dashboard
        if (userProfile.profileCompleted) {
            router.replace('/dashboard');
        }
    }
  }, [userProfile, form, router]);

  const handleGpsDetect = () => {
    if (!navigator.geolocation) {
      toast({ variant: "destructive", title: "Geolocation is not supported by your browser." });
      return;
    }
    
    setIsFetchingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        form.setValue('latitude', position.coords.latitude, { shouldValidate: true });
        form.setValue('longitude', position.coords.longitude, { shouldValidate: true });
        toast({ title: "✅ Location detected successfully!" });
        setIsFetchingLocation(false);
      },
      () => {
        toast({ variant: "destructive", title: "Unable to retrieve your location.", description: "Please enable location permissions for this site." });
        setIsFetchingLocation(false);
      },
      { enableHighAccuracy: true }
    );
  };

  async function onSubmit(values: z.infer<typeof onboardingSchema>) {
    if (!userDocRef) {
        toast({ variant: 'destructive', title: 'You must be logged in.'});
        return;
    }

    setIsSubmitting(true);
    
    try {
        const dataToUpdate = {
            name: values.name,
            age: values.age,
            phoneNumber: values.phoneNumber,
            weight: values.weight,
            bloodGroup: values.bloodGroup,
            address: values.city, // Storing city in address field
            currentLatitude: values.latitude,
            currentLongitude: values.longitude,
            profileCompleted: true,
            updatedAt: new Date(),
        };
        
        await updateDoc(userDocRef, dataToUpdate);

        toast({
            title: "Profile Complete!",
            description: "You are all set. Welcome aboard!",
        });

        router.push("/dashboard");

    } catch (error) {
        console.error("Onboarding error:", error);
        toast({
            variant: "destructive",
            title: "Update Failed",
            description: "Could not save your profile. Please try again.",
        });
        setIsSubmitting(false);
    }
  }
  
  const isLoading = isUserLoading || isProfileLoading;
  if (isLoading) {
    return (
        <div className="flex h-64 w-full items-center justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <Card>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6 pt-6">
            <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
            />
             <div className="grid grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="age"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Age</FormLabel>
                        <FormControl><Input type="number" {...field} onChange={e => field.onChange(+e.target.value)} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="weight"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Weight (kg)</FormLabel>
                        <FormControl><Input type="number" placeholder="e.g. 55" {...field} onChange={e => field.onChange(+e.target.value)} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                />
            </div>
             <FormField
                control={form.control}
                name="phoneNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl><Input type="tel" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
            />
            <div className="grid grid-cols-2 gap-4">
                 <FormField
                    control={form.control}
                    name="bloodGroup"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Blood Group</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger></FormControl>
                        <SelectContent>
                            <SelectItem value="A+">A+</SelectItem>
                            <SelectItem value="A-">A-</SelectItem>
                            <SelectItem value="B+">B+</SelectItem>
                            <SelectItem value="B-">B-</SelectItem>
                            <SelectItem value="AB+">AB+</SelectItem>
                            <SelectItem value="AB-">AB-</SelectItem>
                            <SelectItem value="O+">O+</SelectItem>
                            <SelectItem value="O-">O-</SelectItem>
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            </div>
            
            <div>
                <FormLabel>Current Location</FormLabel>
                <div className="flex items-center gap-2 mt-2">
                    <Button type="button" variant="outline" onClick={handleGpsDetect} disabled={isFetchingLocation}>
                        {isFetchingLocation ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <MapPin className="mr-2 h-4 w-4" />}
                        Auto-Detect Location
                    </Button>
                    {form.watch('latitude') && form.watch('longitude') && (
                        <span className="text-sm text-green-600 font-medium">✓ Location captured</span>
                    )}
                </div>
                 <FormField control={form.control} name="latitude" render={({ field }) => <FormItem><FormControl><Input type="hidden" {...field} /></FormControl><FormMessage /></FormItem>} />
                 <FormField control={form.control} name="longitude" render={({ field }) => <FormItem><FormControl><Input type="hidden" {...field} /></FormControl><FormMessage /></FormItem>} />
            </div>

          </CardContent>
          <CardFooter>
             <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Continue to Dashboard
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
