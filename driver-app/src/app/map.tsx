import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import * as Location from 'expo-location';

export default function DriverMapScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let locationSubscription: Location.LocationSubscription | null = null;

    async function startTracking() {
      // 1. Ask the browser/device for GPS permission
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied. Please allow location tracking in your browser settings.');
        return;
      }

      // 2. Start a continuous loop that watches the driver's position
      locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000, // Update every 5 seconds
          distanceInterval: 5, // Or every 5 meters
        },
        (newLocation) => {
          setLocation(newLocation);
          console.log(`📍 Driver Moved: Lat ${newLocation.coords.latitude}, Lng ${newLocation.coords.longitude}`);
          
          // 🚀 Later, we will put the updateScholarStatus() API call right here!
        }
      );
    }

    startTracking();

    // Cleanup the tracker if the driver closes the screen
    return () => {
      if (locationSubscription) {
        locationSubscription.remove();
      }
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Live Navigation</Text>

      {/* Error State */}
      {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

      {/* Loading State */}
      {!location && !errorMsg && (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Acquiring GPS Signal...</Text>
        </View>
      )}

      {/* Active Map State */}
      {location && (
        <View style={styles.mapContainer}>
          <Text style={styles.coordsText}>
            Tracking Active • Lat: {location.coords.latitude.toFixed(4)}, Lng: {location.coords.longitude.toFixed(4)}
          </Text>
          
          {/* Web-Friendly Map using an iframe */}
          <iframe
            title="Live Driver Map"
            width="100%"
            height="100%"
            style={{ border: 0, borderRadius: 12 }}
            loading="lazy"
            src={`https://maps.google.com/maps?q=${location.coords.latitude},${location.coords.longitude}&t=&z=16&ie=UTF8&iwloc=&output=embed`}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 20, paddingTop: 50 },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: '#333' },
  errorText: { color: 'red', fontSize: 16, textAlign: 'center' },
  loadingBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, fontSize: 16, color: '#666' },
  mapContainer: { flex: 1, backgroundColor: '#fff', borderRadius: 12, elevation: 3, padding: 10 },
  coordsText: { fontSize: 14, color: '#28a745', fontWeight: '600', marginBottom: 10, textAlign: 'center' }
});
