
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Calendar } from "lucide-react";
import { differenceInDays, addDays, format } from 'date-fns';

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "../ui/badge";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email({ message: "Please enter a valid email address." }),
  phone: z.string().min(10, "Please enter a valid phone number."),
  age: z.coerce.number()
    .min(18, "You must be at least 18 to donate.")
    .max(60, "You must be 60 or younger to donate.")
    .optional().nullable(),
  weight: z.coerce.number()
    .min(50, "Minimum weight to donate is 50 kg.")
    .optional().nullable(),
  bloodGroup: z.string({ required_error: "Please select a blood group." }).min(1, "Please select a blood group."),
  city: z.string().min(2, "Please enter a city name."),
  isAvailable: z.boolean(),
});

export function ProfileForm() {
  const { toast } = useToast();
  const [submissionState, setSubmissionState] = useState<'default' | 'saving' | 'saved'>('default');
  const [mockLastDonation, setMockLastDonation] = useState<Date | null>(new Date(new Date().setDate(new Date().getDate() - 120)));


  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "Jane Doe",
      email: "jane.doe@example.com",
      phone: "123-456-7890",
      age: 28,
      weight: 75,
      bloodGroup: "O+",
      city: "Medicity",
      isAvailable: true,
    },
  });

  const [initialEmail, setInitialEmail] = useState(form.getValues('email'));

  const nextEligibleDate = mockLastDonation ? addDays(mockLastDonation, 90) : null;
  const daysToWait = nextEligibleDate ? differenceInDays(nextEligibleDate, new Date()) : null;
  const isEligibleByDate = daysToWait ? daysToWait <= 0 : true;

  async function onSubmit(values: z.infer<typeof profileSchema>) {
    setSubmissionState('saving');
    await new Promise(resolve => setTimeout(resolve, 1500));

    if (values.email !== initialEmail) {
        toast({
            title: "Verification Required",
            description: "Verification link sent to new email.",
        });
        setInitialEmail(values.email);
    }

    console.log("Profile updated:", values);

    toast({
      title: "✅ Changes Accepted Successfully",
      description: "Your profile has been updated.",
    });

    setSubmissionState('saved');
    setTimeout(() => {
      setSubmissionState('default');
    }, 3000);
  }

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>Personal Information</CardTitle>
        <CardDescription>
          Update your profile details. This information will be used for donation eligibility.
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Your full name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input placeholder="your.email@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="Your phone number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} onChange={event => field.onChange(+event.target.value)} />
                    </FormControl>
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
                    <FormControl>
                      <Input type="number" placeholder="e.g. 55" {...field} onChange={event => field.onChange(+event.target.value)} />
                    </FormControl>
                     <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="bloodGroup"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Blood Group</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select blood group" />
                        </SelectTrigger>
                      </FormControl>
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
            </div>

             <FormField
              control={form.control}
              name="city"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>City</FormLabel>
                  <FormControl>
                    <Input placeholder="Your city" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-3 rounded-lg border p-4 bg-background">
                <div className="flex items-center justify-between">
                    <h4 className="font-medium text-base">Donation Eligibility</h4>
                    { isEligibleByDate ? (
                        <Badge variant="default" className="bg-green-600 hover:bg-green-700">Eligible</Badge>
                    ) : (
                        <Badge variant="secondary">Not Eligible</Badge>
                    )}
                </div>
                <div className="text-sm text-muted-foreground space-y-2">
                    <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>Last Donation: {mockLastDonation ? format(mockLastDonation, 'PPP') : 'No donation record'}</span>
                    </div>
                    {nextEligibleDate && (
                        <div className="flex items-center gap-2 font-semibold text-foreground">
                          <Calendar className="h-4 w-4" />
                          <span>
                            {isEligibleByDate ? `Eligible since: ${format(nextEligibleDate, 'PPP')}` : `You can donate again in: ${daysToWait} days`}
                          </span>
                        </div>
                    )}
                </div>
                <FormDescription>Your eligibility is based on a 90-day interval from your last donation date.</FormDescription>
            </div>

             <FormField
              control={form.control}
              name="isAvailable"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 bg-background">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">
                      Available for Donation
                    </FormLabel>
                    <FormDescription>
                      Enable this to receive emergency blood requests.
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="border-t px-6 py-4">
             <Button type="submit" disabled={submissionState !== 'default'} className="w-36">
              {submissionState === 'saving' && (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
              )}
              {submissionState === 'saved' && 'Saved ✓'}
              {submissionState === 'default' && 'Save Changes'}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
