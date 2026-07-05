import React, { useEffect, useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ActivityIndicator, 
  FlatList, 
  TextInput, 
  TouchableOpacity, 
  Alert, 
  KeyboardAvoidingView, 
  Platform,
  ScrollView,
  SafeAreaView
} from 'react-native';
import { fetchTrips } from '../services/api';
import { useRouter } from 'expo-router';

export default function App() {
  const router = useRouter(); 

  // --- AUTHENTICATION STATE ---
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(true); // Toggles between Login and Sign Up UI
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // --- SIGN UP SIMULATION STATE ---
  const [uploadedDocs, setUploadedDocs] = useState({
    id: false,
    registration: false,
    license: false,
  });

  // --- BACKEND TRIPS STATE ---
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load trips from .NET backend when the driver successfully logs in
  useEffect(() => {
    if (!isLoggedIn) return;

    async function loadTrips() {
      try {
        const data = await fetchTrips();
        setTrips(data);
      } catch (err) {
        setError('Could not load trips. Is the .NET backend running?');
      } finally {
        setLoading(false);
      }
    }
    loadTrips();
  }, [isLoggedIn]);

  // Handle Login Submission
  const handleLogin = () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (email.trim().toLowerCase() === 'driver@vikela.com' && password === 'password123') {
      setIsLoggedIn(true);
    } else {
      Alert.alert('Invalid Credentials', 'Try using:\nEmail: driver@vikela.com\nPassword: password123');
    }
  };

  const handleSimulateUpload = (docType: keyof typeof uploadedDocs) => {
    setUploadedDocs(prev => ({ ...prev, [docType]: true }));
  };

  const handleSignUpSubmit = () => {
    Alert.alert("Application Submitted", "We are reviewing your documents and will be in touch soon!");
    setIsLoginMode(true); // Send them back to login screen
  };

  // ==========================================
  // VIEW: LOGIN
  // ==========================================
  const renderLogin = () => (
    <View style={styles.formContainer}>
      <Text style={styles.headerTitle}>Welcome back</Text>
      <Text style={styles.subHeader}>Log in to your driver account</Text>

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
        <Text style={styles.switchModeText}>New driver? <Text style={styles.switchModeLink}>Sign up here</Text></Text>
      </TouchableOpacity>
    </View>
  );

  // ==========================================
  // VIEW: SIGN UP
  // ==========================================
  const renderSignUp = () => (
    <View style={styles.formContainer}>
      <Text style={styles.headerTitle}>Become a Driver</Text>
      <Text style={styles.subHeader}>Enter your details exactly as they appear on your ID.</Text>

      {/* --- PERSONAL DETAILS --- */}
      <Text style={styles.sectionTitle}>Personal Details</Text>
      <TextInput style={styles.input} placeholder="First Name(s)" placeholderTextColor="#757575" />
      <TextInput style={styles.input} placeholder="Last Name" placeholderTextColor="#757575" />
      <TextInput style={styles.input} placeholder="ID Number" placeholderTextColor="#757575" keyboardType="numeric" />
      
      <View style={styles.row}>
        <TextInput style={[styles.input, { flex: 1, marginRight: 8 }]} placeholder="Gender" placeholderTextColor="#757575" />
        <TextInput style={[styles.input, { flex: 1, marginLeft: 8 }]} placeholder="Date of Birth" placeholderTextColor="#757575" />
      </View>

      <View style={styles.divider} />

      {/* --- CONTACT DETAILS (NEW) --- */}
      <Text style={styles.sectionTitle}>Contact Details</Text>
      <TextInput 
        style={styles.input} 
        placeholder="Email Address" 
        placeholderTextColor="#757575" 
        keyboardType="email-address" 
        autoCapitalize="none" 
      />
      <TextInput 
        style={styles.input} 
        placeholder="Phone Number" 
        placeholderTextColor="#757575" 
        keyboardType="phone-pad" 
      />

      <View style={styles.divider} />

      {/* --- VEHICLE INFORMATION --- */}
      <Text style={styles.sectionTitle}>Vehicle Information</Text>
      <TextInput style={styles.input} placeholder="Exact Make & Model (e.g., Toyota Corolla)" placeholderTextColor="#757575" />
      <View style={styles.row}>
        <TextInput style={[styles.input, { flex: 1, marginRight: 8 }]} placeholder="Color" placeholderTextColor="#757575" />
        <TextInput style={[styles.input, { flex: 1, marginLeft: 8 }]} placeholder="Number Plate" placeholderTextColor="#757575" autoCapitalize="characters" />
      </View>

      <View style={styles.divider} />

      {/* --- DOCUMENT UPLOADS --- */}
      <Text style={styles.sectionTitle}>Required Documents</Text>
      <Text style={styles.helperText}>Please upload clear, certified copies.</Text>

      <TouchableOpacity 
        style={[styles.uploadButton, uploadedDocs.id && styles.uploadButtonSuccess]} 
        onPress={() => handleSimulateUpload('id')}
      >
        <Text style={[styles.uploadButtonText, uploadedDocs.id && styles.uploadButtonTextSuccess]}>
          {uploadedDocs.id ? '✓ Certified ID Uploaded' : '+ Upload Certified ID'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={[styles.uploadButton, uploadedDocs.license && styles.uploadButtonSuccess]} 
        onPress={() => handleSimulateUpload('license')}
      >
        <Text style={[styles.uploadButtonText, uploadedDocs.license && styles.uploadButtonTextSuccess]}>
          {uploadedDocs.license ? '✓ Certified License Uploaded' : '+ Upload Certified License'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={[styles.uploadButton, uploadedDocs.registration && styles.uploadButtonSuccess]} 
        onPress={() => handleSimulateUpload('registration')}
      >
        <Text style={[styles.uploadButtonText, uploadedDocs.registration && styles.uploadButtonTextSuccess]}>
          {uploadedDocs.registration ? '✓ Car Registration Uploaded' : '+ Upload Car Registration Form'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.primaryButton} onPress={handleSignUpSubmit}>
        <Text style={styles.primaryButtonText}>Submit Application</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.switchModeButton} onPress={() => setIsLoginMode(true)}>
        <Text style={styles.switchModeText}>Already have an account? <Text style={styles.switchModeLink}>Log in</Text></Text>
      </TouchableOpacity>
    </View>
  );

  // ==========================================
  // RENDER LOGIC
  // ==========================================
  
  // 1. NOT LOGGED IN -> Show Auth Forms
  if (!isLoggedIn) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView 
          style={{ flex: 1 }} 
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoText}>Vikela Scholar</Text>
            </View>
            {isLoginMode ? renderLogin() : renderSignUp()}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // 2. LOGGED IN + LOADING -> Show Spinner
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#000000" />
      </View>
    );
  }

  // 3. LOGGED IN + LOADED -> Show Dashboard
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.dashboardContainer}>
        <View style={styles.headerRow}>
          <Text style={styles.logoText}>Driver Portal</Text>
          <TouchableOpacity style={styles.logoutBtn} onPress={() => setIsLoggedIn(false)}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
        
        {error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : trips.length === 0 ? (
          <Text style={styles.noTripsText}>No active trips assigned today.</Text>
        ) : (
          <FlatList
            data={trips}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              return (
                <TouchableOpacity 
                  style={styles.tripCard}
                  onPress={() => {
                    console.log("➔ Tapped trip card. Passing ID:", item.id);
                    router.push({ pathname: '/route', params: { tripId: item.id } });
                  }}
                >
                  <Text style={styles.routeText}>{item.routeName || 'Unassigned Route'}</Text>
                  <Text style={styles.statusText}>Status: {item.status}</Text>
                  <Text style={styles.clickPrompt}>Tap to view scholars →</Text>
                </TouchableOpacity>
              );
            }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

// ==========================================
// UBER-STYLE STYLESHEET
// ==========================================
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  logoContainer: {
    marginTop: 60,
    marginBottom: 40,
  },
  logoText: {
    fontSize: 28,
    fontWeight: '900',
    color: '#000000',
    letterSpacing: -1,
  },
  formContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
  },
  subHeader: {
    fontSize: 16,
    color: '#545454',
    marginBottom: 32,
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginTop: 10,
    marginBottom: 16,
  },
  helperText: {
    fontSize: 14,
    color: '#545454',
    marginBottom: 16,
    marginTop: -10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  input: {
    backgroundColor: '#EEEEEE',
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#000000',
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E2E2',
    marginVertical: 16,
  },
  uploadButton: {
    backgroundColor: '#F3F3F3',
    borderWidth: 1,
    borderColor: '#E2E2E2',
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 18,
    alignItems: 'center',
    marginBottom: 12,
  },
  uploadButtonSuccess: {
    backgroundColor: '#E8F5E9',
    borderColor: '#4CAF50',
    borderStyle: 'solid',
  },
  uploadButtonText: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '500',
  },
  uploadButtonTextSuccess: {
    color: '#2E7D32',
    fontWeight: '600',
  },
  primaryButton: {
    backgroundColor: '#000000',
    borderRadius: 8,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  switchModeButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  switchModeText: {
    fontSize: 15,
    color: '#545454',
  },
  switchModeLink: {
    color: '#000000',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },

  // --- DASHBOARD STYLES (Updated to match theme) ---
  dashboardContainer: { 
    flex: 1, 
    paddingHorizontal: 24, 
    paddingTop: 40 
  },
  headerRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 30 
  },
  logoutBtn: { 
    backgroundColor: '#EEEEEE', 
    paddingHorizontal: 16, 
    paddingVertical: 8, 
    borderRadius: 20 
  },
  logoutText: { 
    color: '#000000', 
    fontWeight: '600',
    fontSize: 14 
  },
  center: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: '#FFFFFF'
  },
  errorText: { 
    color: '#D32F2F', 
    fontSize: 16, 
    textAlign: 'center', 
    padding: 20 
  },
  noTripsText: { 
    textAlign: 'center', 
    color: '#545454', 
    marginTop: 40,
    fontSize: 16 
  },
  tripCard: { 
    padding: 20, 
    marginBottom: 16, 
    borderRadius: 12, 
    backgroundColor: '#F9F9F9',
    borderWidth: 1,
    borderColor: '#E2E2E2'
  },
  routeText: { 
    fontSize: 20, 
    fontWeight: '700',
    color: '#000000'
  },
  statusText: { 
    fontSize: 15, 
    color: '#545454', 
    marginTop: 6 
  },
  clickPrompt: { 
    color: '#000000', 
    marginTop: 16, 
    fontWeight: '600',
    fontSize: 14
  }
});