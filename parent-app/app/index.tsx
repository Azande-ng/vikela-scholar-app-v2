import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ActivityIndicator, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';

// Target Test IDs
const TRIP_ID = '4bf8826f-52f2-4956-b478-f8ca5811bb0c';
const SCHOLAR_ID = 'cbc63dd6-da42-46d7-9e0d-faf73371eb9a';
const API_BASE_URL = 'http://localhost:5083/api';

export default function ParentDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [tripStatus, setTripStatus] = useState('pending');
  const [scholarStatus, setScholarStatus] = useState('pending');
  const [scholarName, setScholarName] = useState('Loading name...');
  
  const [driverInfo, setDriverInfo] = useState({
    name: 'Thabo Mokoena',
    phone: '+27 82 123 4567',
    vehicleModel: 'Toyota Quantum (15-Seater)',
    vehicleColor: 'White',
    licensePlate: 'GP 88 XY • ZN'
  });

  // 🕒 NEW: Mocked Trip History Data for Parent Audit Logs
  const [tripHistory] = useState([
    { id: '1', route: 'Afternoon Home Drop-off', date: 'Yesterday', time: '15:42', status: 'Safely Delivered' },
    { id: '2', route: 'Morning School Run', date: 'Yesterday', time: '07:15', status: 'Safely Delivered' },
    { id: '3', route: 'Afternoon Home Drop-off', date: '2 days ago', time: '15:51', status: 'Safely Delivered' },
  ]);

  const fetchLiveStatus = async () => {
    try {
      setLoading(true);
      
      // 1. Fetch overall trip status
      const tripRes = await fetch(`${API_BASE_URL}/trips`);
      const trips = await tripRes.json();
      const currentTrip = trips.find((t: any) => t.id === TRIP_ID);
      if (currentTrip) {
        setTripStatus(currentTrip.status);
      }

      // 2. Fetch specific scholar's status and name
      const scholarsRes = await fetch(`${API_BASE_URL}/trips/${TRIP_ID}/scholars`);
      const scholars = await scholarsRes.json();
      const currentScholar = scholars.find((s: any) => s.learners.id === SCHOLAR_ID);
      
      if (currentScholar) {
        setScholarStatus(currentScholar.status);
        if (currentScholar.learners) {
          setScholarName(`${currentScholar.learners.first_name} ${currentScholar.learners.last_name}`);
        }
      }

    } catch (error) {
      console.error("Error fetching live data:", error);
      setScholarName("Error loading name");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveStatus();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* Emergency Shortcut Banner */}
        <TouchableOpacity 
          style={styles.emergencyBanner}
          onPress={() => router.push('/emergency')}
        >
          <Text style={styles.emergencyBannerText}>🚨 Need Help? Emergency Contact Center</Text>
          <Text style={styles.emergencyBannerArrow}>➔</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.headerTitle}>Vikela Parent</Text>
          <Text style={styles.headerSubtitle}>Live Tracking Dashboard</Text>
        </View>

        {/* 👧 SECTION 1: Student Tracking Status */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>👧 Student Status</Text>
          <Text style={styles.label}>Child Name:</Text>
          <Text style={styles.value}>{scholarName}</Text>
          
          <Text style={styles.label}>Current Status:</Text>
          <View style={[
            styles.statusBadge,
            scholarStatus === 'Boarded' ? styles.badgeBoarded : 
            scholarStatus === 'Dropped Off' ? styles.badgeComplete : 
            styles.badgePending
          ]}>
            <Text style={styles.statusText}>
              {scholarStatus === 'Boarded' ? '🚌 EN ROUTE' : 
               scholarStatus === 'Dropped Off' ? '✅ SAFELY DROPPED OFF' : 
               '⏳ PENDING PICKUP'}
            </Text>
          </View>
        </View>

        {/* 🚍 SECTION 2: Trip & Route Status */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🚍 Journey Overview</Text>
          <Text style={styles.label}>Route Reference:</Text>
          <Text style={styles.value}>Morning School Run #{TRIP_ID.split('-')[0].toUpperCase()}</Text>
          
          <Text style={styles.label}>Fleet Journey State:</Text>
          <Text style={[
            styles.value, 
            { textTransform: 'uppercase', fontWeight: 'bold', color: tripStatus === 'active' ? '#2ecc71' : '#f39c12' }
          ]}>
            • {tripStatus}
          </Text>
        </View>

        {/* 🪪 SECTION 3: Conditional Driver Profile Card */}
        {tripStatus === 'pending' ? (
          <View style={[styles.card, styles.lockedCard]}>
            <Text style={styles.cardTitle}>🪪 Assigned Driver & Vehicle</Text>
            <Text style={styles.lockedText}>
              ⏳ Driver profiles and contact details will unlock here as soon as the driver begins the active transit route.
            </Text>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>🪪 Assigned Driver & Vehicle</Text>
            
            <View style={styles.profileRow}>
              <View style={styles.profileColumn}>
                <Text style={styles.label}>Driver Name:</Text>
                <Text style={styles.value}>{driverInfo.name}</Text>
              </View>
              <TouchableOpacity 
                style={styles.callButton}
                onPress={() => window.alert(`Dialing driver: ${driverInfo.phone}`)}
              >
                <Text style={styles.callButtonText}>📞 Call</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.divider} />

            <Text style={styles.label}>Assigned Vehicle:</Text>
            <Text style={styles.value}>{driverInfo.vehicleColor} {driverInfo.vehicleModel}</Text>

            <Text style={styles.label}>License Plate / Registration:</Text>
            <View style={styles.plateContainer}>
              <Text style={styles.plateText}>{driverInfo.licensePlate}</Text>
            </View>
          </View>
        )}

        {/* 🕒 NEW: SECTION 4: Recent Trip History */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🕒 Recent Trip History</Text>
          {tripHistory.map((item) => (
            <View key={item.id} style={styles.historyRow}>
              <View style={styles.historyLeft}>
                <Text style={styles.historyRoute}>{item.route}</Text>
                <Text style={styles.historyMeta}>{item.date} • Arrived at {item.time}</Text>
              </View>
              <View style={styles.historyBadge}>
                <Text style={styles.historyBadgeText}>✓ Done</Text>
              </View>
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.refreshButton} onPress={fetchLiveStatus}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.refreshText}>↻ Refresh Live Status</Text>
          )}
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f4f9' },
  scrollContainer: { padding: 20, paddingBottom: 40 },
  header: { marginBottom: 24, alignItems: 'center', marginTop: 10 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#2c3e50', letterSpacing: 0.5 },
  headerSubtitle: { fontSize: 15, color: '#7f8c8d', marginTop: 4 },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  cardTitle: { fontSize: 17, fontWeight: 'bold', color: '#34495e', marginBottom: 14, borderBottomWidth: 1, borderBottomColor: '#f1f2f6', paddingBottom: 8 },
  label: { fontSize: 13, color: '#95a5a6', marginBottom: 2, textTransform: 'uppercase', letterSpacing: 0.3 },
  value: { fontSize: 16, color: '#2c3e50', fontWeight: '600', marginBottom: 14 },
  statusBadge: { alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, marginTop: 4 },
  badgePending: { backgroundColor: '#e67e22' },
  badgeBoarded: { backgroundColor: '#2980b9' },
  badgeComplete: { backgroundColor: '#27ae60' },
  statusText: { color: '#fff', fontWeight: 'bold', fontSize: 12, letterSpacing: 0.5 },
  
  emergencyBanner: { backgroundColor: '#fff5f5', borderWidth: 1, borderColor: '#fca5a5', padding: 14, borderRadius: 12, marginBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  emergencyBannerText: { color: '#b91c1c', fontWeight: 'bold', fontSize: 14 },
  emergencyBannerArrow: { color: '#b91c1c', fontWeight: 'bold' },

  profileRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  profileColumn: { flex: 1 },
  callButton: { backgroundColor: '#ebf3ff', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8, borderWidth: 1, borderColor: '#3498db' },
  callButtonText: { color: '#3498db', fontWeight: 'bold', fontSize: 14 },
  divider: { height: 1, backgroundColor: '#f1f2f6', marginVertical: 12 },
  plateContainer: { backgroundColor: '#f8f9fa', borderWidth: 1.5, borderColor: '#bdc3c7', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6, alignSelf: 'flex-start', marginTop: 2 },
  plateText: { fontSize: 15, fontWeight: 'bold', color: '#2c3e50', letterSpacing: 1 },

  lockedCard: { backgroundColor: '#fafafa', borderStyle: 'dashed', borderWidth: 2, borderColor: '#cbd5e1', boxShadow: 'none', elevation: 0 },
  lockedText: { fontSize: 14, color: '#64748b', lineHeight: 20, fontStyle: 'italic' },

  // History Log Specific Styles
  historyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f8fafc' },
  historyLeft: { flex: 1 },
  historyRoute: { fontSize: 15, fontWeight: '600', color: '#334155' },
  historyMeta: { fontSize: 13, color: '#64748b', marginTop: 2 },
  historyBadge: { backgroundColor: '#f1fddf', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 6, borderWidth: 1, borderColor: '#dcfce7' },
  historyBadgeText: { color: '#15803d', fontWeight: 'bold', fontSize: 12 },

  refreshButton: { backgroundColor: '#2c3e50', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 10, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10 },
  refreshText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});