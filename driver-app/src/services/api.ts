// src/services/api.ts
const API_URL = 'http://localhost:5083/api/trips'; 

export const fetchTrips = async () => {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('Network response was not ok');
    return await response.json();
  } catch (error) {
    console.error("Error fetching trips:", error);
    throw error;
  }
};

// Fetch scholars for a specific trip
export const fetchScholarsForTrip = async (tripId: string) => {
  try {
    const response = await fetch(`${API_URL}/${tripId}/scholars`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error fetching scholars:', error);
    return [];
  }
};

// UPDATED: Added optional latitude and longitude parameters to pass down tracking data to your backend!
export async function updateScholarStatus(
  tripId: string, 
  learnerId: string, 
  status: string,
  latitude?: number,
  longitude?: number
) {
  try {
    // 🔍 DIAGNOSTIC LOGS: This will print in your Expo terminal showing the new coordinate objects
    console.log("🚀 SENDING PATCH TO BACKEND:");
    console.log("👉 URL:", `${API_URL}/${tripId}/scholars/${learnerId}/status`);
    console.log("👉 BODY:", JSON.stringify({ status: status, latitude: latitude, longitude: longitude }));

    const response = await fetch(`${API_URL}/${tripId}/scholars/${learnerId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        status: status, 
        latitude: latitude, 
        longitude: longitude 
      }),
    });

    if (!response.ok) {
      throw new Error(`Server responded with status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error in updateScholarStatus api call:", error);
    throw error;
  }
}

// Add this to the bottom of src/services/api.ts
export async function updateTripStatus(tripId: string, status: string) {
  try {
    console.log("🚀 SENDING TRIP UPDATE TO BACKEND:");
    console.log("👉 URL:", `${API_URL}/${tripId}/status`);
    console.log("👉 BODY:", JSON.stringify({ status: status }));

    const response = await fetch(`${API_URL}/${tripId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status: status }),
    });

    if (!response.ok) {
      throw new Error(`Server responded with status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error in updateTripStatus api call:", error);
    throw error;
  }
}

// Send continuous live GPS updates to the backend
export const updateLiveLocation = async (tripId: string, latitude: number, longitude: number) => {
  try {
    await fetch(`${API_URL}/trips/${tripId}/location`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        latitude: latitude,
        longitude: longitude
      }),
    });
  } catch (error) {
    console.error("Failed to sync live location with backend", error);
  }
};
