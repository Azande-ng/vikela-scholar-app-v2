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
  Platform 
} from 'react-native';
import { fetchTrips } from '../services/api';
import { useRouter } from 'expo-router';

export default function App() {
  // Initialize the router at the top level (Best Practice)
  const router = useRouter(); 

  // --- AUTHENTICATION STATE ---
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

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

  // --- SCREEN 1: SHOW LOGIN IF NOT LOGGED IN ---
  if (!isLoggedIn) {
    return (
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.container}
      >
        <View style={styles.innerContainer}>
          <Text style={styles.logo}>Vikela Scholar</Text>
          <Text style={styles.subtitle}>Driver Portal</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              placeholder="driver@vikela.com"
              placeholderTextColor="#aaa"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="password123"
              placeholderTextColor="#aaa"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
            />
          </View>

          <TouchableOpacity style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  // --- SCREEN 2: SHOW HOME SCREEN DATA IF LOGGED IN ---
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <View style={styles.dashboardContainer}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Vikela Driver App</Text>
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
          renderItem={({ item }) => {
            return (
              <TouchableOpacity 
                style={styles.tripCard}
                // UPDATED: Dynamically injects the clicked trip ID into the route path parameter
                onPress={() => {
                console.log("➔ Tapped trip card. Passing ID:", item.id);
                router.push({ pathname: '/route', params: { tripId: item.id } });
              }}
              >
                <Text style={styles.routeText}>Route: {item.routeName || 'Unassigned'}</Text>
                <Text style={styles.statusText}>Status: {item.status}</Text>
                <Text style={styles.clickPrompt}>Tap to view scholars →</Text>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}

// --- UNIFIED STYLES ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  innerContainer: { flex: 1, justifyContent: 'center', padding: 24 },
  logo: { fontSize: 32, fontWeight: 'bold', color: '#007bff', textAlign: 'center' },
  subtitle: { fontSize: 18, color: '#666', textAlign: 'center', marginBottom: 40 },
  inputContainer: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: '#f9f9f9', color: '#000' },
  button: { backgroundColor: '#007bff', paddingVertical: 16, borderRadius: 8, marginTop: 10, height: 53, justifyContent: 'center', alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  
  // Dashboard Styles
  dashboardContainer: { flex: 1, padding: 24, backgroundColor: '#fff', paddingTop: 60 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold' },
  logoutBtn: { backgroundColor: '#dc3545', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  logoutText: { color: '#fff', fontWeight: '600' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { color: 'red', fontSize: 16, textAlign: 'center', padding: 20 },
  noTripsText: { textAlign: 'center', color: '#666', marginTop: 20 },
  tripCard: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#ccc', marginBottom: 10, borderRadius: 8, backgroundColor: '#f9f9f9' },
  routeText: { fontSize: 18, fontWeight: '600' },
  statusText: { fontSize: 14, color: '#666', marginTop: 4 },
  clickPrompt: { color: '#007bff', marginTop: 8, fontWeight: '500' }
});