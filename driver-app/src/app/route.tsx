import React, { useEffect, useState, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ActivityIndicator, 
  FlatList, 
  TouchableOpacity,
  Alert,
  Platform
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Location from 'expo-location'; 
// UPDATED: Imported updateLiveLocation
import { fetchTrips, fetchScholarsForTrip, updateScholarStatus, updateTripStatus, updateLiveLocation } from '../services/api'; 

export default function RouteScreen() {
  const router = useRouter();
  const { tripId } = useLocalSearchParams(); 

  // --- DATA STATES ---
  const [loading, setLoading] = useState(false);
  const [scholars, setScholars] = useState<any[]>([]);
  const [tripStatus, setTripStatus] = useState<string>('pending'); 

  // --- LIVE MAP STATES ---
  const [showMap, setShowMap] = useState(false);
  const [liveLocation, setLiveLocation] = useState<Location.LocationObject | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);
  
  // We use a ref to hold the tracking subscription so we can cancel it later
  const locationSubRef = useRef<Location.LocationSubscription | null>(null);

  // Load Initial Data
  useEffect(() => {
    if (!tripId) return;

    async function loadTripAndScholars() {
      try {
        setLoading(true);
        const data = await fetchScholarsForTrip(tripId as string);
        const formattedScholars = data.map((row: any) => ({
          id: row.learners.id,
          name: `${row.learners.first_name} ${row.learners.last_name}`,
          status: row.status
        }));
        setScholars(formattedScholars);

        const allTrips = await fetchTrips();
        const currentTrip = allTrips.find((t: any) => t.id === tripId);
        if (currentTrip && currentTrip.status) {
          setTripStatus(currentTrip.status);
        }
      } catch (err) {
        console.error("Error loading live data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadTripAndScholars();

    // Cleanup GPS tracking if the component unmounts
    return () => {
      if (locationSubRef.current) {
        locationSubRef.current.remove();
      }
    };
  }, [tripId]);

  // --- MAP TRACKING LOGIC ---
  const startLiveTracking = async () => {
    setMapError(null);
    setShowMap(true); // Switch to map view immediately for quick feedback

    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setMapError('Location permission denied. Please allow it in your browser/device settings.');
      return;
    }

    // Start continuous tracking
    locationSubRef.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 5000,
        distanceInterval: 5,
      },
      (newLocation) => {
        setLiveLocation(newLocation);
        
        // UPDATED: Silently broadcast the driver's location to the backend!
        if (tripId) {
          updateLiveLocation(
            tripId as string, 
            newLocation.coords.latitude, 
            newLocation.coords.longitude
          );
        }
      }
    );
  };

  const stopLiveTracking = () => {
    if (locationSubRef.current) {
      locationSubRef.current.remove();
      locationSubRef.current = null;
    }
    setShowMap(false); // Switch back to scholar list
  };

  // --- ACTIONS ---
  const handleStartTrip = async () => {
    try {
      const activeStatus = 'active'; 
      await updateTripStatus(tripId as string, activeStatus);
      setTripStatus(activeStatus);
      
      if (Platform.OS === 'web') {
        window.alert("Trip started successfully! Roster features are now unlocked.");
      } else {
        Alert.alert("Trip Started", "The journey is now active. You can begin checking in scholars.");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Could not update trip status. Check your backend server.");
    }
  };

  const handleStatusChange = async (learnerId: string, newStatus: string) => {
    try {
      let currentLatitude: number | undefined = undefined;
      let currentLongitude: number | undefined = undefined;

      if (Platform.OS !== 'web') {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          let location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          currentLatitude = location.coords.latitude;
          currentLongitude = location.coords.longitude;
        }
      }

      await updateScholarStatus(tripId as string, learnerId, newStatus, currentLatitude, currentLongitude);
      
      setScholars(prevScholars => 
        prevScholars.map(scholar => 
          scholar.id === learnerId ? { ...scholar, status: newStatus } : scholar
        )
      );

      // MAGIC TRIGGER: If the status changes to Boarded, start the live map tracking!
      if (newStatus === 'Boarded') {
        startLiveTracking();
      }

    } catch (error) {
      Alert.alert("Error", "Could not update status. Check your backend.");
    }
  };

  const handleEndTrip = async () => {
    const goHome = () => {
      if (router.canGoBack()) router.back();
      else router.replace('/'); 
    };

    if (Platform.OS === 'web') {
      const confirmWeb = window.confirm("Are you sure you want to end this trip? This will mark the journey as complete.");
      if (confirmWeb) {
        try {
          await updateTripStatus(tripId as string, 'completed');
          window.alert("Trip completed successfully!");
          goHome(); 
        } catch (error) {
          window.alert("Error: Could not complete the trip.");
        }
      }
      return; 
    }

    Alert.alert(
      "Complete Trip",
      "Are you sure you want to end this trip?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Yes, End Trip", 
          style: "destructive",
          onPress: async () => {
            try {
              await updateTripStatus(tripId as string, 'completed');
              Alert.alert("Success", "Trip completed successfully!", [{ text: "OK", onPress: goHome }]);
            } catch (error) {
              Alert.alert("Error", "Could not complete the trip. Please try again.");
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  // ==========================================
  // VIEW 1: THE LIVE MAP (ACTIVE TRACKING)
  // ==========================================
  if (showMap) {
    return (
      <View style={styles.container}>
        <View style={styles.mapHeaderRow}>
          <Text style={styles.title}>Live Navigation</Text>
          <TouchableOpacity style={styles.backToListBtn} onPress={stopLiveTracking}>
            <Text style={styles.backToListText}>View Manifest</Text>
          </TouchableOpacity>
        </View>

        {mapError && <Text style={{ color: 'red', marginBottom: 10 }}>{mapError}</Text>}

        {!liveLocation && !mapError ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#007bff" />
            <Text style={{ marginTop: 10, color: '#666' }}>Acquiring GPS Signal...</Text>
          </View>
        ) : liveLocation ? (
          <View style={styles.mapContainer}>
             <Text style={styles.coordsText}>
              Lat: {liveLocation.coords.latitude.toFixed(4)} | Lng: {liveLocation.coords.longitude.toFixed(4)}
            </Text>
            {/* Embedded Web Map */}
            {Platform.OS === 'web' ? (
              <iframe
                title="Driver Live Map"
                width="100%"
                height="100%"
                style={{ border: 0, borderRadius: 12 }}
                loading="lazy"
                src={`https://maps.google.com/maps?q=${liveLocation.coords.latitude},${liveLocation.coords.longitude}&hl=en&z=16&output=embed`}
              />
            ) : (
              <View style={styles.center}>
                <Text>Native Mobile Map component will render here.</Text>
              </View>
            )}
          </View>
        ) : null}
      </View>
    );
  }

  // ==========================================
  // VIEW 2: THE SCHOLAR MANIFEST
  // ==========================================
  return (
    <View style={styles.container}>
      <TouchableOpacity 
        onPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace('/');
        }} 
        style={styles.backButton}
      >
        <Text style={styles.backText}>← Back to Dashboard</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Scholars List</Text>
      <Text style={styles.subtitle}>Assigned to Trip ID: #{tripId}</Text>

      <View style={[styles.statusBanner, tripStatus === 'active' ? styles.bannerActive : styles.bannerPending]}>
        <Text style={styles.statusBannerText}>
          🚍 Trip Status: <Text style={{ fontWeight: 'bold', textTransform: 'uppercase' }}>{tripStatus}</Text>
        </Text>
      </View>

      {scholars.length === 0 ? (
        <Text style={styles.noDataText}>No scholars assigned to this manifest.</Text>
      ) : (
        <FlatList
          data={scholars}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => (
            <View style={styles.scholarCard}>
              <View style={styles.infoColumn}>
                <Text style={styles.scholarName}>{item.name}</Text>
                <Text style={[
                  styles.scholarStatus, 
                  item.status === 'Dropped Off' ? styles.statusCompleted :
                  item.status === 'Boarded' ? styles.statusBoarded :
                  item.status === 'Absent' ? styles.statusAbsent : styles.statusPending
                ]}>
                  Status: {item.status}
                </Text>
              </View>
              
              {tripStatus !== 'active' ? (
                <View style={styles.lockedBadge}>
                  <Text style={styles.lockedText}>Locked</Text>
                </View>
              ) : item.status === 'Boarded' ? (
                <View style={styles.actionRow}>
                   {/* Ability to jump back to map if already boarded */}
                   <TouchableOpacity style={styles.mapIconBtn} onPress={startLiveTracking}>
                    <Text style={{ fontSize: 20 }}>🧭</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.dropoffButton} onPress={() => handleStatusChange(item.id, 'Dropped Off')}>
                    <Text style={styles.dropoffButtonText}>Drop Off</Text>
                  </TouchableOpacity>
                </View>
              ) : item.status === 'Dropped Off' ? (
                <View style={styles.completedBadge}>
                  <Text style={styles.completedText}>✓ Dropped Off</Text>
                </View>
              ) : item.status === 'Absent' ? (
                <View style={styles.absentBadge}>
                  <Text style={styles.absentText}>✕ Absent</Text>
                </View>
              ) : (
                <View style={styles.actionRow}>
                  <TouchableOpacity style={styles.pickupButton} onPress={() => handleStatusChange(item.id, 'Boarded')}>
                    <Text style={styles.pickupButtonText}>Pick Up</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.absentButton} onPress={() => handleStatusChange(item.id, 'Absent')}>
                    <Text style={styles.absentButtonText}>Absent</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        />
      )}

      {tripStatus !== 'active' ? (
        <TouchableOpacity style={styles.startTripButton} onPress={handleStartTrip}>
          <Text style={styles.startTripButtonText}>Start Journey</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.endTripButton} onPress={handleEndTrip}>
          <Text style={styles.endTripButtonText}>Complete Trip</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// --- UNIFIED STYLES ---
const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#fff', paddingTop: 60 },
  backButton: { marginBottom: 20, paddingVertical: 5 },
  backText: { color: '#007bff', fontWeight: '600', fontSize: 16 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#333' },
  subtitle: { fontSize: 13, color: '#666', marginBottom: 16, marginTop: 4 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  noDataText: { textAlign: 'center', color: '#999', marginTop: 40, fontSize: 16 },
  statusBanner: { padding: 12, borderRadius: 8, marginBottom: 20, alignItems: 'center' },
  bannerPending: { backgroundColor: '#fff3cd', borderWidth: 1, borderColor: '#ffeeba' },
  bannerActive: { backgroundColor: '#d4edda', borderWidth: 1, borderColor: '#c3e6cb' },
  statusBannerText: { fontSize: 14, color: '#444', fontWeight: '500' },
  scholarCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: '#f9f9f9', borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#eee' },
  infoColumn: { flex: 1, marginRight: 10 },
  scholarName: { fontSize: 18, fontWeight: '600', color: '#333' },
  scholarStatus: { fontSize: 14, marginTop: 4, fontWeight: '600' },
  statusPending: { color: '#e67e22' },
  statusBoarded: { color: '#f39c12' }, 
  statusCompleted: { color: '#2ecc71' },
  statusAbsent: { color: '#7f8c8d' }, 
  actionRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  pickupButton: { backgroundColor: '#007bff', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 8 },
  pickupButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  absentButton: { backgroundColor: '#fff', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 8, borderWidth: 1, borderColor: '#e74c3c' },
  absentButtonText: { color: '#e74c3c', fontWeight: 'bold', fontSize: 14 },
  dropoffButton: { backgroundColor: '#f39c12', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
  dropoffButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  completedBadge: { backgroundColor: '#e8f5e9', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 },
  completedText: { color: '#2e7d32', fontWeight: 'bold', fontSize: 13 },
  absentBadge: { backgroundColor: '#eaeded', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 },
  absentText: { color: '#7f8c8d', fontWeight: 'bold', fontSize: 13 },
  lockedBadge: { backgroundColor: '#f8f9fa', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8, borderWidth: 1, borderColor: '#e2e8f0' },
  lockedText: { color: '#94a3b8', fontWeight: '600', fontSize: 13 },
  startTripButton: { backgroundColor: '#2e7d32', paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginTop: 20, marginBottom: 10 },
  startTripButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 18, letterSpacing: 0.5 },
  endTripButton: { backgroundColor: '#d32f2f', paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginTop: 20, marginBottom: 10 },
  endTripButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 18, letterSpacing: 0.5 },
  
  // New Map Styles
  mapHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  backToListBtn: { backgroundColor: '#e0e0e0', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  backToListText: { fontWeight: 'bold', color: '#333' },
  mapContainer: { flex: 1, backgroundColor: '#fff', borderRadius: 12, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, overflow: 'hidden' },
  coordsText: { fontSize: 14, color: '#28a745', fontWeight: 'bold', textAlign: 'center', marginVertical: 10 },
  mapIconBtn: { padding: 5, marginRight: 5 }
});