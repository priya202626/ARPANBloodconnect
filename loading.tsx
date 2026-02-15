'use server';
/**
 * @fileOverview This file defines a Genkit flow that provides AI-optimized donor availability suggestions
 * and personalized emergency alert summaries based on donor preferences, historical data, and current location.
 *
 * - aiOptimizedDonorAvailability - The main function to trigger the AI flow.
 * - AiOptimizedDonorAvailabilityInput - The input type for the flow.
 * - AiOptimizedDonorAvailabilityOutput - The output type for the flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// 1. Define Input Schemas
const DonorProfileSchema = z.object({
  name: z.string().describe("The donor's name."),
  bloodGroup: z.string().describe("The donor's blood group (e.g., 'O+', 'AB-')."),
  generalAvailabilityPreferences: z.array(z.string()).describe("General preferences for availability (e.g., 'weekdays', 'evenings', 'anytime')."),
});
export type DonorProfile = z.infer<typeof DonorProfileSchema>;

const DonorHistoricalSummarySchema = z.object({
  frequentAcceptanceTimes: z.array(z.string()).describe("Summary of time periods donor frequently accepts requests (e.g., 'Weekdays 9 AM - 5 PM')."),
  frequentRejectionReasons: z.array(z.string()).optional().describe("Common reasons or patterns for donor rejecting requests."),
  typicalResponseRadiusKm: z.number().optional().describe("Typical radius in kilometers within which the donor usually accepts requests."),
  lastDonationDate: z.string().optional().describe("Date of the donor's last successful donation."),
});
export type DonorHistoricalSummary = z.infer<typeof DonorHistoricalSummarySchema>;

const EmergencyRequestSchema = z.object({
  hospitalName: z.string().describe("Name of the hospital making the request."),
  hospitalLocation: z.object({
    latitude: z.number(),
    longitude: z.number(),
  }).describe("Coordinates of the hospital location."),
  bloodGroupNeeded: z.string().describe("The blood group required."),
  urgencyLevel: z.enum(['Normal', 'Urgent', 'Critical']).describe("The urgency level of the request."),
});
export type EmergencyRequest = z.infer<typeof EmergencyRequestSchema>;

const DonorCurrentLocationSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
}).describe("The donor's current GPS location.");
export type DonorCurrentLocation = z.infer<typeof DonorCurrentLocationSchema>;

const AiOptimizedDonorAvailabilityInputSchema = z.object({
  donorProfile: DonorProfileSchema,
  historicalSummary: DonorHistoricalSummarySchema,
  currentLocation: DonorCurrentLocationSchema,
  emergencyRequest: EmergencyRequestSchema.optional().describe("Optional: Details of an active emergency request."),
  // Pre-calculated distance from donor's current location to the hospital, if an emergency request is present.
  // This can be calculated on the client or server side outside the AI flow for performance.
  distanceToHospitalKm: z.number().optional().describe("Distance in kilometers from donor to hospital, if emergency request is present."),
});
export type AiOptimizedDonorAvailabilityInput = z.infer<typeof AiOptimizedDonorAvailabilityInputSchema>;

// 2. Define Output Schema
const AiOptimizedDonorAvailabilityOutputSchema = z.object({
  suggestedAvailabilityPeriods: z.array(z.string()).describe("A list of suggested optimal 'on-call' periods for the donor, based on their profile and historical data."),
  alertSummary: z.string().optional().describe("A personalized, AI-generated summary of the emergency alert, highlighting critical details and urgency specific to the donor, if an emergency request was provided."),
});
export type AiOptimizedDonorAvailabilityOutput = z.infer<typeof AiOptimizedDonorAvailabilityOutputSchema>;

// 3. Define the Prompt
const donorAvailabilityPrompt = ai.definePrompt({
  name: 'donorAvailabilityPrompt',
  input: {schema: AiOptimizedDonorAvailabilityInputSchema},
  output: {schema: AiOptimizedDonorAvailabilityOutputSchema},
  prompt: `You are an AI assistant for the ARPAN-Bloodconnect app, helping blood donors manage their availability and respond to emergency requests.

Your tasks are:
1.  **Suggest Optimal 'On-Call' Periods**: Based on the donor's profile and historical patterns, recommend the most suitable times for them to be 'on-call'.
2.  **Generate Personalized Alert Summary (if applicable)**: If an emergency blood request is provided, create a highly personalized and concise alert summary, emphasizing urgency and relevance to the specific donor.

---
DONOR PROFILE:
Name: {{{donorProfile.name}}}
Blood Group: {{{donorProfile.bloodGroup}}}
General Availability Preferences: {{#each donorProfile.generalAvailabilityPreferences}}- {{this}}
{{/each}}

HISTORICAL ACTIVITY SUMMARY:
{{#if historicalSummary.frequentAcceptanceTimes}}
Frequent Acceptance Times: {{#each historicalSummary.frequentAcceptanceTimes}}- {{this}}
{{/each}}
{{/if}}
{{#if historicalSummary.frequentRejectionReasons}}
Frequent Rejection Reasons: {{#each historicalSummary.frequentRejectionReasons}}- {{this}}
{{/each}}
{{/if}}
{{#if historicalSummary.typicalResponseRadiusKm}}
Typical Acceptance Radius: {{historicalSummary.typicalResponseRadiusKm}} km
{{/if}}
{{#if historicalSummary.lastDonationDate}}
Last Donation Date: {{historicalSummary.lastDonationDate}}
{{/if}}

CURRENT CONTEXT:
Current Location: Latitude {{{currentLocation.latitude}}}, Longitude {{{currentLocation.longitude}}}

{{#if emergencyRequest}}
EMERGENCY BLOOD REQUEST DETAILS:
Hospital Name: {{{emergencyRequest.hospitalName}}}
Hospital Location: Latitude {{{emergencyRequest.hospitalLocation.latitude}}}, Longitude {{{emergencyRequest.hospitalLocation.longitude}}}
Blood Group Needed: {{{emergencyRequest.bloodGroupNeeded}}}
Urgency Level: {{{emergencyRequest.urgencyLevel}}}
{{#if distanceToHospitalKm}}
Distance to Hospital: {{distanceToHospitalKm}} km
{{/if}}

Considering the above information, generate the suggested availability periods and, if an emergency request is present, a personalized alert summary.
Make the suggested availability periods actionable and clear.
For the alert summary, highlight:
- The urgency level.
- The hospital name and approximate distance from the donor.
- How the request matches the donor's blood group.
- Briefly, any historical pattern relevant to the donor's likely response.

If no emergency request is provided, leave the 'alertSummary' field empty.
Ensure the output strictly adheres to the JSON schema.
`
});

// 4. Implement the Genkit Flow
const aiOptimizedDonorAvailabilityFlow = ai.defineFlow(
  {
    name: 'aiOptimizedDonorAvailabilityFlow',
    inputSchema: AiOptimizedDonorAvailabilityInputSchema,
    outputSchema: AiOptimizedDonorAvailabilityOutputSchema,
  },
  async (input) => {
    const {output} = await donorAvailabilityPrompt(input);
    return output!;
  }
);

// 5. Export the wrapper function and types
export async function aiOptimizedDonorAvailability(input: AiOptimizedDonorAvailabilityInput): Promise<AiOptimizedDonorAvailabilityOutput> {
  return aiOptimizedDonorAvailabilityFlow(input);
}
