
"use server";

import {
  aiOptimizedDonorAvailability,
  type AiOptimizedDonorAvailabilityInput,
} from "@/ai/flows/ai-optimized-donor-availability";

// This function acts as a server-side handler for the AI flow.
// It constructs mock data and calls the Genkit AI flow.
// Using a server action ensures that sensitive operations and data handling
// remain on the server, enhancing security and performance.
export async function getAIRecommendations(): Promise<{
  success: boolean;
  data?: {
    suggestedAvailabilityPeriods: string[];
    alertSummary?: string;
  };
  error?: string;
}> {
  // In a real application, this data would be fetched from your database
  // based on the logged-in user's session.
  const mockInput: AiOptimizedDonorAvailabilityInput = {
    donorProfile: {
      name: "Jane Doe",
      bloodGroup: "O+",
      generalAvailabilityPreferences: ["evenings", "weekends"],
    },
    historicalSummary: {
      frequentAcceptanceTimes: ["Weekends 10 AM - 4 PM", "Weekdays 7 PM - 9 PM"],
      typicalResponseRadiusKm: 15,
      lastDonationDate: new Date(
        Date.now() - 90 * 24 * 60 * 60 * 1000
      ).toISOString(), // 90 days ago
    },
    currentLocation: {
      latitude: 34.0522,
      longitude: -118.2437, // Los Angeles
    },
    emergencyRequest: {
      hospitalName: "Downtown General Hospital",
      hospitalLocation: {
        latitude: 34.055,
        longitude: -118.25,
      },
      bloodGroupNeeded: "O+",
      urgencyLevel: "Critical",
    },
    distanceToHospitalKm: 3.5,
  };

  try {
    const result = await aiOptimizedDonorAvailability(mockInput);
    return { success: true, data: result };
  } catch (error) {
    console.error("AI recommendation error:", error);
    return {
      success: false,
      error: "An error occurred while fetching AI recommendations.",
    };
  }
}
