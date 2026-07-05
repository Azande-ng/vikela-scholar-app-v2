import React, { useEffect, useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ActivityIndicator, 
  SafeAreaView, 
  TouchableOpacity, 
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert
} from 'react-native';
import { useRouter } from 'expo-router';

// Target Test IDs
const TRIP_ID = '4bf8826f-52f2-4956-b478-f8ca5811bb0c';
const SCHOLAR_ID = 'cbc63dd6-da42-46d7-9e0d-faf73371eb9a';
const API_BASE_URL = 'http://localhost:5083/api';

export default function ParentApp() {
  const router = useRouter();

  // --- AUTHENTICATION STATE ---
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(true); 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // --- DASHBOARD STATE ---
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

  const [tripHistory] = useState([
    { id: '1', route: 'Afternoon Home Drop-off', date: 'Yesterday', time: '15:42', status: 'Safely Delivered' },
    { id: '2', route: 'Morning School Run', date: 'Yesterday', time: '07:15', status: 'Safely Delivered' },
    { id: '3', route: 'Afternoon Home Drop-off', date: '2 days ago', time: '15:51', status: 'Safely Delivered' },
  ]);

  // --- AUTHENTICATION LOGIC ---
  const handleLogin = () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (email.trim().toLowerCase() === 'parent@vikela.com' && password === 'password123') {
      setIsLoggedIn(true);
    } else {
      Alert.alert('Invalid Credentials', 'Try using:\nEmail: parent@vikela.com\nPassword: password123');
    }
  };

  const handleSignUpSubmit = () => {
    Alert.alert("Registration Complete", "Your account and child's profile have been created successfully.");
    setIsLoginMode(true);
  };

  // --- DASHBOARD LOGIC ---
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

  // Only fetch live data if the parent is logged in
  useEffect(() => {
    if (isLoggedIn) {
      fetchLiveStatus();
    }
  }, [isLoggedIn]);

  // ==========================================
  // VIEW: LOGIN
  // ==========================================
  const renderLogin = () => (
    <View style={styles.formContainer}>
      <Text style={styles.headerTitle}>Welcome back</Text>
      <Text style={styles.subHeader}>Log in to manage your child's transport</Text>

      <TextInput 
        style={styles.input} 
        placeholder="Email Address" 
        placeholderTextColor="#757575"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />
      <TextInput 
        style={styles.input} 
        placeholder="Password" 
        placeholderTextColor="#757575"
        value={password}
        onChangeText={setPassword}
        secureTextEntry 
        autoCapitalize="none"
      />

      <TouchableOpacity style={styles.primaryButton} onPress={handleLogin}>
        <Text style={styles.primaryButtonText}>Continue</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.switchModeButton} onPress={() => setIsLoginMode(false)}>
        <Text style={styles.switchModeText}>New parent? <Text style={styles.switchModeLink}>Register here</Text></Text>
      </TouchableOpacity>
    </View>
  );

  // ==========================================
  // VIEW: SIGN UP
  // ==========================================
  const renderSignUp = () => (
    <View style={styles.formContainer}>
      <Text style={styles.headerTitle}>Parent Registration</Text>
      <Text style={styles.subHeader}>Set up your account and register your child.</Text>

      <Text style={styles.sectionTitle}>Your Details</Text>
      <View style={styles.row}>
        <TextInput style={[styles.input, { flex: 1, marginRight: 8 }]} placeholder="First Name(s)" placeholderTextColor="#757575" />
        <TextInput style={[styles.input, { flex: 1, marginLeft: 8 }]} placeholder="Surname" placeholderTextColor="#757575" />
      </View>
      <TextInput style={styles.input} placeholder="Email Address" placeholderTextColor="#757575" keyboardType="email-address" autoCapitalize="none" />
      <TextInput style={styles.input} placeholder="Phone Number" placeholderTextColor="#757575" keyboardType="phone-pad" />
      <TextInput style={styles.input} placeholder="Home Address" placeholderTextColor="#757575" multiline />

      <View style={styles.divider} />

      <Text style={styles.sectionTitle}>Alternate Emergency Contact</Text>
      <TextInput style={styles.input} placeholder="Full Name" placeholderTextColor="#757575" />
      <View style={styles.row}>
        <TextInput style={[styles.input, { flex: 1, marginRight: 8 }]} placeholder="Phone Number" placeholderTextColor="#757575" keyboardType="phone-pad" />
        <TextInput style={[styles.input, { flex: 1, marginLeft: 8 }]} placeholder="Relationship" placeholderTextColor="#757575" />
      </View>

      <View style={styles.divider} />

      <Text style={styles.sectionTitle}>Child Information</Text>
      <View style={styles.row}>
        <TextInput style={[styles.input, { flex: 1, marginRight: 8 }]} placeholder="First Name" placeholderTextColor="#757575" />
        <TextInput style={[styles.input, { flex: 1, marginLeft: 8 }]} placeholder="Surname" placeholderTextColor="#757575" />
      </View>
      
      <View style={styles.row}>
        <TextInput style={[styles.input, { flex: 1, marginRight: 8 }]} placeholder="Gender" placeholderTextColor="#757575" />
        <TextInput style={[styles.input, { flex: 1, marginLeft: 8 }]} placeholder="Age" placeholderTextColor="#757575" keyboardType="numeric" />
      </View>
      <TextInput style={styles.input} placeholder="School Attending" placeholderTextColor="#757575" />
      <TextInput style={styles.input} placeholder="Grade" placeholderTextColor="#757575" />

      <TouchableOpacity style={styles.primaryButton} onPress={handleSignUpSubmit}>
        <Text style={styles.primaryButtonText}>Submit Registration</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.switchModeButton} onPress={() => setIsLoginMode(true)}>
        <Text style={styles.switchModeText}>Already have an account? <Text style={styles.switchModeLink}>Log in</Text></Text>
      </TouchableOpacity>
    </View>
  );

  // ==========================================
  // VIEW: DASHBOARD
  // ==========================================
  const renderDashboard = () => (
    <View style={styles.dashboardContainer}>
      <View style={styles.headerRow}>
        <Text style={styles.logoText}>Dashboard</Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={() => setIsLoggedIn(false)}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Emergency Shortcut Banner */}
      <TouchableOpacity 
        style={styles.emergencyBanner}
        onPress={() => router.push('/emergency')}
      >
        <Text style={styles.emergencyBannerText}>Emergency Contact Center</Text>
        <Text style={styles.emergencyBannerArrow}>→</Text>
      </TouchableOpacity>

      {/* 👧 SECTION 1: Student Tracking Status */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Student Status</Text>
        <Text style={styles.label}>Child Name</Text>
        <Text style={styles.value}>{scholarName}</Text>
        
        <Text style={styles.label}>Current Status</Text>
        <View style={[
          styles.statusBadge,
          scholarStatus === 'Boarded' ? styles.badgeBoarded : 
          scholarStatus === 'Dropped Off' ? styles.badgeComplete : 
          styles.badgePending
        ]}>
          <Text style={[
            styles.statusText,
            scholarStatus === 'Boarded' ? styles.statusTextLight : 
            styles.statusTextDark
          ]}>
            {scholarStatus === 'Boarded' ? 'EN ROUTE' : 
             scholarStatus === 'Dropped Off' ? 'SAFELY DROPPED OFF' : 
             'PENDING PICKUP'}
          </Text>
        </View>
      </View>

      {/* 🚍 SECTION 2: Trip & Route Status */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Journey Overview</Text>
        <Text style={styles.label}>Route Reference</Text>
        <Text style={styles.value}>Morning School Run #{TRIP_ID.split('-')[0].toUpperCase()}</Text>
        
        <Text style={styles.label}>Fleet Journey State</Text>
        <Text style={styles.valueTextBold}>
          {tripStatus.toUpperCase()}
        </Text>
      </View>

      {/* 🪪 SECTION 3: Conditional Driver Profile Card */}
      {tripStatus === 'pending' ? (
        <View style={[styles.card, styles.lockedCard]}>
          <Text style={styles.cardTitle}>Assigned Driver & Vehicle</Text>
          <Text style={styles.lockedText}>
            Driver profiles and contact details unlock when the active transit route begins.
          </Text>
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Assigned Driver & Vehicle</Text>
          
          <View style={styles.profileRow}>
            <View style={styles.profileColumn}>
              <Text style={styles.label}>Driver Name</Text>
              <Text style={styles.value}>{driverInfo.name}</Text>
            </View>
            <TouchableOpacity 
              style={styles.callButton}
              onPress={() => window.alert(`Dialing driver: ${driverInfo.phone}`)}
            >
              <Text style={styles.callButtonText}>Call</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          <Text style={styles.label}>Assigned Vehicle</Text>
          <Text style={styles.value}>{driverInfo.vehicleColor} {driverInfo.vehicleModel}</Text>

          <Text style={styles.label}>License Plate</Text>
          <View style={styles.plateContainer}>
            <Text style={styles.plateText}>{driverInfo.licensePlate}</Text>
          </View>
        </View>
      )}

      {/* 🕒 SECTION 4: Recent Trip History */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Recent Trip History</Text>
        {tripHistory.map((item) => (
          <View key={item.id} style={styles.historyRow}>
            <View style={styles.historyLeft}>
              <Text style={styles.historyRoute}>{item.route}</Text>
              <Text style={styles.historyMeta}>{item.date} • Arrived at {item.time}</Text>
            </View>
            <View style={styles.historyBadge}>
              <Text style={styles.historyBadgeText}>Completed</Text>
            </View>
          </View>
        ))}
      </View>

      <TouchableOpacity style={styles.primaryButton} onPress={fetchLiveStatus}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.primaryButtonText}>Refresh Live Status</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  // ==========================================
  // MAIN RENDER
  // ==========================================
  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          {!isLoggedIn && (
            <View style={styles.logoContainer}>
              <Text style={styles.logoText}>Vikela Scholar</Text>
            </View>
          )}
          
          {isLoggedIn ? renderDashboard() : (isLoginMode ? renderLogin() : renderSignUp())}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ==========================================
// UBER-STYLE STYLESHEET
// ==========================================
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  scrollContainer: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40 },
  
  // --- AUTH STYLES ---
  logoContainer: { marginTop: 60, marginBottom: 40 },
  logoText: { fontSize: 28, fontWeight: '900', color: '#000000', letterSpacing: -1 },
  formContainer: { flex: 1 },
  headerTitle: { fontSize: 28, fontWeight: '700', color: '#000000', marginBottom: 8 },
  subHeader: { fontSize: 16, color: '#545454', marginBottom: 32, lineHeight: 22 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#000000', marginTop: 10, marginBottom: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  input: { backgroundColor: '#EEEEEE', borderRadius: 8, paddingVertical: 16, paddingHorizontal: 16, fontSize: 16, color: '#000000', marginBottom: 16 },
  divider: { height: 1, backgroundColor: '#E2E2E2', marginVertical: 16 },
  primaryButton: { backgroundColor: '#000000', borderRadius: 8, paddingVertical: 18, alignItems: 'center', marginTop: 24, marginBottom: 16 },
  primaryButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '600' },
  switchModeButton: { alignItems: 'center', paddingVertical: 12 },
  switchModeText: { fontSize: 15, color: '#545454' },
  switchModeLink: { color: '#000000', fontWeight: '600', textDecorationLine: 'underline' },
  
  // --- DASHBOARD STYLES (Minimalist) ---
  dashboardContainer: { flex: 1, paddingTop: 40 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  logoutBtn: { backgroundColor: '#EEEEEE', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  logoutText: { color: '#000000', fontWeight: '600', fontSize: 14 },
  
  emergencyBanner: { backgroundColor: '#FAFAFA', borderWidth: 1, borderColor: '#000000', padding: 16, borderRadius: 8, marginBottom: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  emergencyBannerText: { color: '#000000', fontWeight: '700', fontSize: 15 },
  emergencyBannerArrow: { color: '#000000', fontWeight: 'bold', fontSize: 18 },

  card: { backgroundColor: '#FFFFFF', padding: 20, borderRadius: 8, marginBottom: 16, borderWidth: 1, borderColor: '#E2E2E2' },
  cardTitle: { fontSize: 18, fontWeight: '700', color: '#000000', marginBottom: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#E2E2E2' },
  label: { fontSize: 13, color: '#545454', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  value: { fontSize: 16, color: '#000000', fontWeight: '500', marginBottom: 16 },
  valueTextBold: { fontSize: 16, color: '#000000', fontWeight: '700', marginBottom: 16 },
  
  statusBadge: { alignSelf: 'flex-start', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 4, borderWidth: 1, marginTop: 4 },
  badgePending: { backgroundColor: '#FFFFFF', borderColor: '#000000' },
  badgeBoarded: { backgroundColor: '#000000', borderColor: '#000000' },
  badgeComplete: { backgroundColor: '#EEEEEE', borderColor: '#EEEEEE' },
  statusText: { fontWeight: '700', fontSize: 12, letterSpacing: 0.5 },
  statusTextDark: { color: '#000000' },
  statusTextLight: { color: '#FFFFFF' },

  profileRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  profileColumn: { flex: 1 },
  callButton: { backgroundColor: '#FFFFFF', paddingVertical: 8, paddingHorizontal: 20, borderRadius: 8, borderWidth: 1, borderColor: '#000000' },
  callButtonText: { color: '#000000', fontWeight: '600', fontSize: 14 },
  
  plateContainer: { backgroundColor: '#EEEEEE', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 4, alignSelf: 'flex-start', marginTop: 4 },
  plateText: { fontSize: 14, fontWeight: '700', color: '#000000', letterSpacing: 1 },

  lockedCard: { borderStyle: 'dashed', backgroundColor: '#FAFAFA' },
  lockedText: { fontSize: 14, color: '#545454', lineHeight: 20 },

  historyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#E2E2E2' },
  historyLeft: { flex: 1 },
  historyRoute: { fontSize: 15, fontWeight: '600', color: '#000000' },
  historyMeta: { fontSize: 13, color: '#545454', marginTop: 4 },
  historyBadge: { backgroundColor: '#EEEEEE', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 4 },
  historyBadgeText: { color: '#000000', fontWeight: '600', fontSize: 12 },
});