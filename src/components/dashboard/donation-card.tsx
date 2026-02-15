'use client';

import { useState, useEffect } from 'react';
import { differenceInDays, addDays } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Heart, AlertCircle, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

interface UserProfile {
    age: number | null;
    weight: number | null; // in kg
    lastDonationDate: Date | null;
}

interface DonationCardProps {
    user: UserProfile;
    onSuccessfulDonation: (newDonationDate: Date) => void;
}

const DONATION_INTERVAL_DAYS = 90;
const MIN_AGE = 18;
const MAX_AGE = 60;
const MIN_WEIGHT_KG = 50;

export function DonationCard({ user, onSuccessfulDonation }: DonationCardProps) {
    const [healthDeclaration, setHealthDeclaration] = useState(false);
    const [eligibility, setEligibility] = useState({
        isEligible: false,
        reasons: [] as string[],
        daysToWait: 0,
    });
    const { toast } = useToast();

    useEffect(() => {
        const reasons: string[] = [];
        const today = new Date();

        // Age check
        if (!user.age || user.age < MIN_AGE || user.age > MAX_AGE) {
            reasons.push(`Age must be between ${MIN_AGE} and ${MAX_AGE}.`);
        }

        // Weight check
        if (!user.weight || user.weight < MIN_WEIGHT_KG) {
            reasons.push(`Minimum weight must be ${MIN_WEIGHT_KG} kg.`);
        }

        // Donation interval check
        let daysToWait = 0;
        if (user.lastDonationDate) {
            const lastDonation = new Date(user.lastDonationDate);
            const daysSinceLastDonation = differenceInDays(today, lastDonation);

            if (daysSinceLastDonation < DONATION_INTERVAL_DAYS) {
                daysToWait = DONATION_INTERVAL_DAYS - daysSinceLastDonation;
                reasons.push(`You can donate again in ${daysToWait} day(s).`);
            }
        }

        setEligibility({
            isEligible: reasons.length === 0,
            reasons,
            daysToWait,
        });
    }, [user]);

    const handleDonateNow = () => {
        if (!eligibility.isEligible || !healthDeclaration) {
            toast({
                variant: 'destructive',
                title: 'Donation Blocked',
                description: 'Please ensure you meet all eligibility criteria and have checked the health declaration.',
            });
            return;
        }

        // Simulate donation process
        const newDonationDate = new Date();
        onSuccessfulDonation(newDonationDate);
        
        toast({
            title: '✅ Donation Confirmed!',
            description: 'Thank you for your life-saving contribution. Your donation record has been updated.',
        });
        
        setHealthDeclaration(false); // Reset checkbox
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Confirm Your Donation</CardTitle>
                <CardDescription>Please review your eligibility and confirm the health declaration before proceeding.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className='p-4 rounded-lg bg-secondary'>
                    <h4 className='font-semibold mb-2'>Eligibility Check</h4>
                     {eligibility.isEligible ? (
                        <div className='flex items-center gap-2 text-green-600 font-medium'>
                            <ShieldCheck className="h-5 w-5" />
                            <span>You are eligible to donate!</span>
                        </div>
                    ) : (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                                <p className='font-semibold mb-2'>You are not eligible to donate due to the following reason(s):</p>
                                <ul className="list-disc list-inside space-y-1 text-xs">
                                    {eligibility.reasons.map((reason, index) => (
                                        <li key={index}>{reason}</li>
                                    ))}
                                </ul>
                            </AlertDescription>
                        </Alert>
                    )}
                </div>

                <Separator />
                
                <div className="space-y-3">
                     <Label className="font-semibold">Health Declaration</Label>
                    <div className="flex items-start space-x-3 rounded-lg border p-4">
                        <Checkbox 
                            id="health-declaration" 
                            checked={healthDeclaration}
                            onCheckedChange={(checked) => setHealthDeclaration(checked as boolean)}
                            disabled={!eligibility.isEligible}
                        />
                        <Label htmlFor="health-declaration" className="text-sm font-normal leading-relaxed peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                            I confirm I am feeling well, am not currently sick, pregnant, or taking any medication that would prevent me from donating blood.
                        </Label>
                    </div>
                </div>

            </CardContent>
            <CardFooter>
                 <Button
                    onClick={handleDonateNow}
                    disabled={!eligibility.isEligible || !healthDeclaration}
                    className="w-full"
                    size="lg"
                >
                    <Heart className="mr-2 h-4 w-4" />
                    Confirm & Donate Now
                </Button>
            </CardFooter>
        </Card>
    );
}
