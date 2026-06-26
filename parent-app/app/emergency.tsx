import React from 'react';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, ScrollView, Linking } from 'react-native';
import { useRouter } from 'expo-router';

export default function EmergencyScreen() {
  const router = useRouter();

  const handleCall = (phoneNumber: string) => {
    // In a real mobile app, this opens the phone's native dialer
    if (typeof window !== 'undefined') {
      window.alert(`Initiating emergency call to: ${phoneNumber}`);
    } else {
      Linking.openURL(`tel:${phoneNumber}`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* Back Button */}
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>← Back to Dashboard</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.headerTitle}>🚨 Emergency Center</Text>
          <Text style={styles.headerSubtitle}>Instant support and safety hotlines for Vikela parents</Text>
        </View>

        {/* Support Card 1: Fleet Support */}
        <View style={[styles.card, styles.priorityCard]}>
          <Text style={styles.cardTitle}>Vikela Control Room</Text>
          <Text style={styles.cardDescription}>
            Contact our live dispatch tracking office directly for fleet updates, route deviations, or vehicle questions.
          </Text>
          <TouchableOpacity style={styles.callButton} onPress={() => handleCall('+27115550199')}>
            <Text style={styles.callButtonText}>📞 Call Dispatch Desk</Text>
          </TouchableOpacity>
        </View>

        {/* Support Card 2: School Admin */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>School Administration</Text>
          <Text style={styles.cardDescription}>
            Reach out to the learner's registered campus administration office regarding school hours or attendance changes.
          </Text>
          <TouchableOpacity style={[styles.callButton, styles.secondaryCall]} onPress={() => handleCall('+27125550123')}>
            <Text style={[styles.callButtonText, styles.secondaryCallText]}>📞 Call School Office</Text>
          </TouchableOpacity>
        </View>

        {/* Support Card 3: Public Emergency services */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>National Emergency Services</Text>
          <Text style={styles.cardDescription}>
            Direct access lines for medical emergencies or the South African Police Service (SAPS).
          </Text>
          
          <TouchableOpacity style={styles.emergencyRow} onPress={() => handleCall('10111')}>
            <Text style={styles.emergencyRowText}>SAPS Flying Squad</Text>
            <Text style={styles.emergencyNumber}>10111</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.emergencyRow} onPress={() => handleCall('112')}>
            <Text style={styles.emergencyRowText}>Emergency Service Line</Text>
            <Text style={styles.emergencyNumber}>112</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff5f5' },
  scrollContainer: { padding: 20 },
  backButton: { alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 12, backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 20 },
  backButtonText: { color: '#4a5568', fontWeight: '600', fontSize: 14 },
  header: { marginBottom: 24 },
  headerTitle: { fontSize: 26, fontWeight: 'bold', color: '#9b1c1c' },
  headerSubtitle: { fontSize: 15, color: '#7f8c8d', marginTop: 6, lineHeight: 22 },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 16, marginBottom: 16, borderWidth: 1, borderColor: '#fee2e2', shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 6, elevation: 1 },
  priorityCard: { borderWidth: 1.5, borderColor: '#f87171', backgroundColor: '#fffbfa' },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#1e293b', marginBottom: 8 },
  cardDescription: { fontSize: 14, color: '#64748b', lineHeight: 20, marginBottom: 16 },
  callButton: { backgroundColor: '#e11d48', padding: 14, borderRadius: 10, alignItems: 'center' },
  callButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  secondaryCall: { backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#cbd5e1' },
  secondaryCallText: { color: '#475569' },
  emergencyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  emergencyRowText: { fontSize: 15, color: '#334155', fontWeight: '500' },
  emergencyNumber: { fontSize: 15, color: '#e11d48', fontWeight: 'bold' }
});