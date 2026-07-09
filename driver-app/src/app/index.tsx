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
  SafeAreaView,
  Modal
} from 'react-native';
import { fetchTrips } from '../services/api';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function App() {
  const router = useRouter(); 

  // --- AUTHENTICATION STATE ---
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(true); 
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // --- REGISTRATION FORM STATE ---
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  
  // Gender
  const [gender, setGender] = useState('');
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);
  const genderOptions = ['Male', 'Female', 'Other'];

  // Date of Birth
  const [dob, setDob] = useState(new Date());
  const [dobText, setDobText] = useState(''); // Handles smooth manual typing on Web
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [dobSet, setDobSet] = useState(false);

  // ID vs Passport
  const [idType, setIdType] = useState<'ID' | 'Passport'>('ID');
  const [idNumber, setIdNumber] = useState('');
  const [passportNumber, setPassportNumber] = useState('');

  // Contact Details
  const [signUpEmail, setSignUpEmail] = useState('');
  const [confirmEmail, setConfirmEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Vehicle Details
  const [vehicleMake, setVehicleMake] = useState('');
  const [vehicleColor, setVehicleColor] = useState('');
  const [vehiclePlate, setVehiclePlate] = useState('');

  // Documents
  const [uploadedDocs, setUploadedDocs] = useState({
    id: false,
    registration: false,
    license: false,
  });

  // --- BACKEND TRIPS STATE ---
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load trips from .NET backend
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

  // --- HANDLERS ---
  const handleLogin = () => {
    if (!loginEmail || !loginPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (loginEmail.trim().toLowerCase() === 'driver@vikela.com' && loginPassword === 'password123') {
      setIsLoggedIn(true);
    } else {
      Alert.alert('Invalid Credentials', 'Try using:\nEmail: driver@vikela.com\nPassword: password123');
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios'); 
    if (selectedDate) {
      setDob(selectedDate);
      setDobSet(true);
      // Keep manual text field synchronized if switching modes
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const day = String(selectedDate.getDate()).padStart(2, '0');
      setDobText(`${year}/${month}/${day}`);
    }
  };

  const handleSimulateUpload = (docType: keyof typeof uploadedDocs) => {
    setUploadedDocs(prev => ({ ...prev, [docType]: true }));
  };

  const handleSignUpSubmit = () => {
    // 1. Basic Required Fields
    if (!firstName || !lastName || !gender || !dobSet || !signUpEmail || !signUpPassword) {
      Alert.alert('Incomplete Form', 'Please fill in all required personal details.');
      return;
    }

    // 2. ID / Passport Validation
    if (idType === 'ID' && idNumber.length !== 13) {
      Alert.alert('Invalid ID', 'South African ID number must be exactly 13 characters.');
      return;
    } else if (idType === 'Passport' && passportNumber.length < 5) {
      Alert.alert('Invalid Passport', 'Please enter a valid passport number.');
      return;
    }

    // 3. Email & Password Match Validation
    if (signUpEmail.trim().toLowerCase() !== confirmEmail.trim().toLowerCase()) {
      Alert.alert('Email Mismatch', 'The email addresses you entered do not match.');
      return;
    }
    if (signUpPassword !== confirmPassword) {
      Alert.alert('Password Mismatch', 'The passwords you entered do not match.');
      return;
    }

    // 4. Documents Validation
    if (!uploadedDocs.id || !uploadedDocs.license || !uploadedDocs.registration) {
      Alert.alert('Missing Documents', 'Please upload all required certified documents.');
      return;
    }

    // Success Action
    Alert.alert(
      "Profile Completed", 
      "Your registration has been submitted successfully!",
      [
        { 
          text: "OK", 
          onPress: () => {
            setIsLoginMode(true);
          }
        }
      ]
    );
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
        value={loginEmail}
        onChangeText={setLoginEmail}
        autoCapitalize="none"
      />
      <TextInput 
        style={styles.input} 
        placeholder="Password" 
        placeholderTextColor="#757575"
        value={loginPassword}
        onChangeText={setLoginPassword}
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
      <View style={styles.row}>
        <TextInput style={[styles.input, { flex: 1, marginRight: 8 }]} placeholder="First Name(s)" placeholderTextColor="#757575" value={firstName} onChangeText={setFirstName} />
        <TextInput style={[styles.input, { flex: 1, marginLeft: 8 }]} placeholder="Last Name" placeholderTextColor="#757575" value={lastName} onChangeText={setLastName} />
      </View>
      
      {/* Gender Dropdown */}
      <TouchableOpacity style={styles.dropdownButton} onPress={() => setShowGenderDropdown(true)}>
        <Text style={[styles.dropdownText, !gender && { color: '#757575' }]}>{gender ? gender : 'Select Gender'}</Text>
        <Text style={styles.dropdownIcon}>▼</Text>
      </TouchableOpacity>

      {/* Manual Auto-Formatting Input for Web Browser */}
      {Platform.OS === 'web' ? (
        <TextInput 
          style={styles.input} 
          placeholder="Date of Birth (YYYY/MM/DD)" 
          placeholderTextColor="#757575" 
          keyboardType="numeric"
          maxLength={10}
          value={dobText} 
          onChangeText={(text) => {
            // 1. Strip all non-numeric characters first
            const cleaned = text.replace(/\D/g, '');
            
            // 2. Build the string with slashes
            let formatted = cleaned;
            if (cleaned.length > 6) {
              formatted = `${cleaned.slice(0, 4)}/${cleaned.slice(4, 6)}/${cleaned.slice(6, 8)}`;
            } else if (cleaned.length > 4) {
              formatted = `${cleaned.slice(0, 4)}/${cleaned.slice(4, 6)}`;
            }
            
            setDobText(formatted); // Automatically updates the UI with slashes
            
            // 3. Validate once it hits the required 10 characters
            if (formatted.length === 10) {
              const normalizedDate = formatted.replace(/\//g, '-'); 
              const parsedDate = new Date(normalizedDate);
              if (!isNaN(parsedDate.getTime())) {
                setDob(parsedDate);
                setDobSet(true);
              } else {
                setDobSet(false);
              }
            } else {
              setDobSet(false);
            }
          }} 
        />
      ) : (
        <>
          <TouchableOpacity style={styles.dropdownButton} onPress={() => setShowDatePicker(true)}>
            <Text style={[styles.dropdownText, !dobSet && { color: '#757575' }]}>{dobSet ? dob.toLocaleDateString() : 'Select Date of Birth'}</Text>
            <Text style={styles.dropdownIcon}>📅</Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker value={dob} mode="date" display={Platform.OS === 'ios' ? 'spinner' : 'default'} onChange={onDateChange} maximumDate={new Date()} />
          )}
        </>
      )}

      {/* ID vs Passport Toggle */}
      <View style={styles.toggleContainer}>
        <TouchableOpacity style={[styles.toggleButton, idType === 'ID' && styles.toggleActive]} onPress={() => setIdType('ID')}>
          <Text style={[styles.toggleText, idType === 'ID' && styles.toggleTextActive]}>ID Document</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.toggleButton, idType === 'Passport' && styles.toggleActive]} onPress={() => setIdType('Passport')}>
          <Text style={[styles.toggleText, idType === 'Passport' && styles.toggleTextActive]}>Passport</Text>
        </TouchableOpacity>
      </View>

      {idType === 'ID' ? (
        <TextInput style={styles.input} placeholder="13-Digit ID Number" placeholderTextColor="#757575" keyboardType="numeric" maxLength={13} value={idNumber} onChangeText={setIdNumber} />
      ) : (
        <TextInput style={styles.input} placeholder="Passport Number" placeholderTextColor="#757575" autoCapitalize="characters" value={passportNumber} onChangeText={setPassportNumber} />
      )}

      <View style={styles.divider} />

      {/* --- CONTACT DETAILS --- */}
      <Text style={styles.sectionTitle}>Contact Details</Text>
      <TextInput style={styles.input} placeholder="Phone Number" placeholderTextColor="#757575" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
      <TextInput style={styles.input} placeholder="Email Address" placeholderTextColor="#757575" keyboardType="email-address" autoCapitalize="none" value={signUpEmail} onChangeText={setSignUpEmail} />
      <TextInput style={styles.input} placeholder="Confirm Email Address" placeholderTextColor="#757575" keyboardType="email-address" autoCapitalize="none" value={confirmEmail} onChangeText={setConfirmEmail} />
      
      <TextInput style={styles.input} placeholder="Create Password" placeholderTextColor="#757575" secureTextEntry autoCapitalize="none" value={signUpPassword} onChangeText={setSignUpPassword} />
      <TextInput style={styles.input} placeholder="Confirm Password" placeholderTextColor="#757575" secureTextEntry autoCapitalize="none" value={confirmPassword} onChangeText={setConfirmPassword} />

      <View style={styles.divider} />

      {/* --- VEHICLE INFORMATION --- */}
      <Text style={styles.sectionTitle}>Vehicle Information</Text>
      <TextInput style={styles.input} placeholder="Exact Make & Model (e.g., Toyota Corolla)" placeholderTextColor="#757575" value={vehicleMake} onChangeText={setVehicleMake} />
      <View style={styles.row}>
        <TextInput style={[styles.input, { flex: 1, marginRight: 8 }]} placeholder="Color" placeholderTextColor="#757575" value={vehicleColor} onChangeText={setVehicleColor} />
        <TextInput style={[styles.input, { flex: 1, marginLeft: 8 }]} placeholder="Number Plate" placeholderTextColor="#757575" autoCapitalize="characters" value={vehiclePlate} onChangeText={setVehiclePlate} />
      </View>

      <View style={styles.divider} />

      {/* --- DOCUMENT UPLOADS --- */}
      <Text style={styles.sectionTitle}>Required Documents</Text>
      <Text style={styles.helperText}>Please upload clear, certified copies.</Text>

      <TouchableOpacity style={[styles.uploadButton, uploadedDocs.id && styles.uploadButtonSuccess]} onPress={() => handleSimulateUpload('id')}>
        <Text style={[styles.uploadButtonText, uploadedDocs.id && styles.uploadButtonTextSuccess]}>
          {uploadedDocs.id ? '✓ Certified ID or Passport Uploaded' : '+ Upload Certified ID or Passport'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.uploadButton, uploadedDocs.license && styles.uploadButtonSuccess]} onPress={() => handleSimulateUpload('license')}>
        <Text style={[styles.uploadButtonText, uploadedDocs.license && styles.uploadButtonTextSuccess]}>{uploadedDocs.license ? '✓ Certified License Uploaded' : '+ Upload Certified License'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.uploadButton, uploadedDocs.registration && styles.uploadButtonSuccess]} onPress={() => handleSimulateUpload('registration')}>
        <Text style={[styles.uploadButtonText, uploadedDocs.registration && styles.uploadButtonTextSuccess]}>{uploadedDocs.registration ? '✓ Car Registration Uploaded' : '+ Upload Car Registration Form'}</Text>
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
  
  if (!isLoggedIn) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoText}>Vikela Scholar</Text>
            </View>
            {isLoginMode ? renderLogin() : renderSignUp()}
          </ScrollView>
        </KeyboardAvoidingView>

        {/* Gender Modal overlay */}
        <Modal visible={showGenderDropdown} transparent={true} animationType="fade">
          <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowGenderDropdown(false)}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Select Gender</Text>
              <FlatList
                data={genderOptions}
                keyExtractor={(item) => item}
                renderItem={({ item }) => (
                  <TouchableOpacity style={styles.modalOption} onPress={() => { setGender(item); setShowGenderDropdown(false); }}>
                    <Text style={styles.modalOptionText}>{item}</Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          </TouchableOpacity>
        </Modal>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#000000" />
      </View>
    );
  }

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
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  scrollContainer: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40 },
  logoContainer: { marginTop: 60, marginBottom: 40 },
  logoText: { fontSize: 28, fontWeight: '900', color: '#000000', letterSpacing: -1 },
  formContainer: { flex: 1 },
  headerTitle: { fontSize: 28, fontWeight: '700', color: '#000000', marginBottom: 8 },
  subHeader: { fontSize: 16, color: '#545454', marginBottom: 32, lineHeight: 22 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#000000', marginTop: 10, marginBottom: 16 },
  helperText: { fontSize: 14, color: '#545454', marginBottom: 16, marginTop: -10 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  input: { backgroundColor: '#EEEEEE', borderRadius: 8, paddingVertical: 16, paddingHorizontal: 16, fontSize: 16, color: '#000000', marginBottom: 16 },
  divider: { height: 1, backgroundColor: '#E2E2E2', marginVertical: 16 },
  
  dropdownButton: { backgroundColor: '#EEEEEE', borderRadius: 8, paddingVertical: 16, paddingHorizontal: 16, marginBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dropdownText: { fontSize: 16, color: '#000000' },
  dropdownIcon: { fontSize: 14, color: '#545454' },
  toggleContainer: { flexDirection: 'row', backgroundColor: '#EEEEEE', borderRadius: 8, padding: 4, marginBottom: 16 },
  toggleButton: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 6 },
  toggleActive: { backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  toggleText: { fontSize: 15, fontWeight: '600', color: '#757575' },
  toggleTextActive: { color: '#000000' },

  uploadButton: { backgroundColor: '#F3F3F3', borderWidth: 1, borderColor: '#E2E2E2', borderStyle: 'dashed', borderRadius: 8, paddingVertical: 18, alignItems: 'center', marginBottom: 12 },
  uploadButtonSuccess: { backgroundColor: '#E8F5E9', borderColor: '#4CAF50', borderStyle: 'solid' },
  uploadButtonText: { fontSize: 16, color: '#000000', fontWeight: '500' },
  uploadButtonTextSuccess: { color: '#2E7D32', fontWeight: '600' },
  
  primaryButton: { backgroundColor: '#000000', borderRadius: 8, paddingVertical: 18, alignItems: 'center', marginTop: 24, marginBottom: 16 },
  primaryButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '600' },
  switchModeButton: { alignItems: 'center', paddingVertical: 12 },
  switchModeText: { fontSize: 15, color: '#545454' },
  switchModeLink: { color: '#000000', fontWeight: '600', textDecorationLine: 'underline' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '80%', backgroundColor: '#FFFFFF', borderRadius: 12, padding: 20, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10, elevation: 5 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16, textAlign: 'center' },
  modalOption: { paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#EEEEEE', alignItems: 'center' },
  modalOptionText: { fontSize: 16, color: '#000000' },

  dashboardContainer: { flex: 1, paddingHorizontal: 24, paddingTop: 40 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 },
  logoutBtn: { backgroundColor: '#EEEEEE', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  logoutText: { color: '#000000', fontWeight: '600', fontSize: 14 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF' },
  errorText: { color: '#D32F2F', fontSize: 16, textAlign: 'center', padding: 20 },
  noTripsText: { textAlign: 'center', color: '#545454', marginTop: 40, fontSize: 16 },
  tripCard: { padding: 20, marginBottom: 16, borderRadius: 12, backgroundColor: '#F9F9F9', borderWidth: 1, borderColor: '#E2E2E2' },
  routeText: { fontSize: 20, fontWeight: '700', color: '#000000' },
  statusText: { fontSize: 15, color: '#545454', marginTop: 6 },
  clickPrompt: { color: '#000000', marginTop: 16, fontWeight: '600', fontSize: 14 }
});