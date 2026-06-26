import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ActivityIndicator, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';

const API_BASE_URL = 'http://localhost:5083/api';

export default function OperationsDashboard() {
  const [loading, setLoading] = useState(true);
  const [trips, setTrips] = useState<any[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<any>(null);
  const [selectedManifest, setSelectedManifest] = useState<any[]>([]);
  const [loadingManifest, setLoadingManifest] = useState(false);

  // Fetch all fleet trips for the global dashboard view
  const fetchFleetData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/trips`);
      const data = await res.json();
      setTrips(data);
      
      // If a trip was already selected, refresh its details too
      if (selectedTrip) {
        const updatedTrip = data.find((t: any) => t.id === selectedTrip.id);
        if (updatedTrip) setSelectedTrip(updatedTrip);
      }
    } catch (error) {
      console.error("Error fetching operations data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch the active scholar tracking manifest for a selected vehicle trip
  const fetchTripManifest = async (trip: any) => {
    try {
      setSelectedTrip(trip);
      setLoadingManifest(true);
      const res = await fetch(`${API_BASE_URL}/trips/${trip.id}/scholars`);
      const data = await res.json();
      setSelectedManifest(data);
    } catch (error) {
      console.error("Error fetching trip manifest:", error);
    } finally {
      setLoadingManifest(false);
    }
  };

  useEffect(() => {
    fetchFleetData();
  }, []);

  // Compute live overview statistics from our backend array state
  const totalTrips = trips.length;
  const activeTrips = trips.filter(t => t.status === 'active').length;
  const pendingTrips = trips.filter(t => t.status === 'pending').length;
  const completedTrips = trips.filter(t => t.status === 'completed').length;

  return (
    <SafeAreaView style={styles.container}>
      {/* 🖥️ TOP CONTROL PANEL BAR */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.logoText}>🛡️ VIKELA FLEET OPERATIONS</Text>
          <Text style={styles.subLogoText}>Central Control Room & Audit Management Desk</Text>
        </View>
        <TouchableOpacity style={styles.refreshButton} onPress={fetchFleetData}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.refreshText}>↻ Refresh Fleet View</Text>}
        </TouchableOpacity>
      </View>

      {/* 📊 LIVE METRICS ROW */}
      <View style={styles.statsRow}>
        <View style={[styles.statBox, { borderLeftColor: '#34495e' }]}>
          <Text style={styles.statValue}>{totalTrips}</Text>
          <Text style={styles.statLabel}>Total Tracked Routes</Text>
        </View>
        <View style={[styles.statBox, { borderLeftColor: '#2ecc71' }]}>
          <Text style={[styles.statValue, { color: '#2ecc71' }]}>{activeTrips}</Text>
          <Text style={styles.statLabel}>Active Transit Journeys</Text>
        </View>
        <View style={[styles.statBox, { borderLeftColor: '#f39c12' }]}>
          <Text style={[styles.statValue, { color: '#f39c12' }]}>{pendingTrips}</Text>
          <Text style={styles.statLabel}>Pending Dispatch</Text>
        </View>
        <View style={[styles.statBox, { borderLeftColor: '#95a5a6' }]}>
          <Text style={[styles.statValue, { color: '#7f8c8d' }]}>{completedTrips}</Text>
          <Text style={styles.statLabel}>Completed Shifts</Text>
        </View>
      </View>

      {/* 🏢 MAIN DESKTOP SPLIT GRID WORKSPACE */}
      <View style={styles.workspace}>
        
        {/* LEFT COLUMN: Global Fleet List Table */}
        <View style={styles.leftColumn}>
          <Text style={styles.columnTitle}>🚍 Real-Time Fleet Registry</Text>
          <ScrollView showsVerticalScrollIndicator={false}>
            {trips.length === 0 ? (
              <Text style={styles.emptyText}>No tracked transit streams found in the core database.</Text>
            ) : (
              trips.map((trip) => (
                <TouchableOpacity 
                  key={trip.id} 
                  style={[
                    styles.tripTableRow, 
                    selectedTrip?.id === trip.id && styles.selectedRow
                  ]}
                  onPress={() => fetchTripManifest(trip)}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.tripRouteName}>Morning Commute Run</Text>
                    <Text style={styles.tripIdText}>UUID: #{trip.id.substring(0, 8).toUpperCase()}</Text>
                  </View>
                  <View style={[
                    styles.statusBadge,
                    trip.status === 'active' ? styles.badgeActive : 
                    trip.status === 'completed' ? styles.badgeComplete : styles.badgePending
                  ]}>
                    <Text style={styles.statusText}>{trip.status.toUpperCase()}</Text>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </View>

        {/* RIGHT COLUMN: Live Selected Trip Manifest & Telemetry */}
        <View style={styles.rightColumn}>
          <Text style={styles.columnTitle}>🪪 Live Manifest Inspection Monitor</Text>
          
          {!selectedTrip ? (
            <View style={styles.placeholderContainer}>
              <Text style={styles.placeholderText}>Select a live vehicle trip from the fleet registry table to monitor specific driver logs, vehicle metrics, and scholar manifests.</Text>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Trip Identity Card */}
              <View style={styles.monitorCard}>
                <Text style={styles.monitorCardTitle}>Route Metadata Reference</Text>
                <Text style={styles.metaLabel}>System Identity Key:</Text>
                <Text style={styles.metaValue}>{selectedTrip.id}</Text>
                <Text style={styles.metaLabel}>Current Operational Status:</Text>
                <Text style={[styles.metaValue, { fontWeight: 'bold', color: selectedTrip.status === 'active' ? '#2ecc71' : '#f39c12' }]}>
                  • {selectedTrip.status.toUpperCase()}
                </Text>
              </View>

              {/* Scholar Manifest Tracking */}
              <Text style={styles.sectionSubtitle}>🎒 Registered Scholar Passenger Manifest</Text>
              
              {loadingManifest ? (
                <ActivityIndicator size="large" color="#2c3e50" style={{ marginTop: 20 }} />
              ) : selectedManifest.length === 0 ? (
                <Text style={styles.emptyText}>No scholars assigned to this transit route manifest.</Text>
              ) : (
                selectedManifest.map((manifestItem: any) => (
                  <View key={manifestItem.id} style={styles.scholarCard}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.scholarName}>
                        👤 {manifestItem.learners?.first_name} {manifestItem.learners?.last_name}
                      </Text>
                      <Text style={styles.scholarIdText}>Scholar Database Key: {manifestItem.learners?.id.substring(0,8).toUpperCase()}</Text>
                    </View>
                    <View style={[
                      styles.manifestStatusBadge,
                      manifestItem.status === 'Boarded' ? styles.manifestBadgeBoarded :
                      manifestItem.status === 'Dropped Off' ? styles.manifestBadgeDropped : styles.manifestBadgePending
                    ]}>
                      <Text style={styles.manifestStatusText}>{manifestItem.status}</Text>
                    </View>
                  </View>
                ))
              )}
            </ScrollView>
          )}
        </View>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  topBar: { height: 80, backgroundColor: '#1e293b', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, borderBottomWidth: 4, borderBottomColor: '#3b82f6' },
  logoText: { fontSize: 20, fontWeight: '900', color: '#fff', letterSpacing: 1 },
  subLogoText: { fontSize: 13, color: '#94a3b8', marginTop: 2 },
  refreshButton: { backgroundColor: '#3b82f6', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  refreshText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  
  // Metrics Layout
  statsRow: { flexDirection: 'row', padding: 24, gap: 16 },
  statBox: { flex: 1, backgroundColor: '#fff', padding: 20, borderRadius: 12, borderLeftWidth: 6, shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 6, elevation: 2 },
  statValue: { fontSize: 28, fontWeight: 'bold', color: '#1e293b' },
  statLabel: { fontSize: 13, color: '#64748b', marginTop: 4, fontWeight: '500' },
  
  // Main Desk Columns
  workspace: { flex: 1, flexDirection: 'row', paddingHorizontal: 24, paddingBottom: 24, gap: 24 },
  leftColumn: { flex: 1.2, backgroundColor: '#fff', borderRadius: 16, padding: 20, shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 8, elevation: 2 },
  rightColumn: { flex: 1.8, backgroundColor: '#fff', borderRadius: 16, padding: 20, shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 8, elevation: 2 },
  columnTitle: { fontSize: 17, fontWeight: 'bold', color: '#0f172a', marginBottom: 16, borderBottomWidth: 1, borderBottomColor: '#f1f5f9', paddingBottom: 12 },
  
  // Trip Table Rows
  tripTableRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#f1f5f9', borderRadius: 8, marginBottom: 8 },
  selectedRow: { backgroundColor: '#f0fdf4', borderWidth: 1, borderColor: '#bbf7d0' },
  tripRouteName: { fontSize: 15, fontWeight: '600', color: '#334155' },
  tripIdText: { fontSize: 12, color: '#64748b', marginTop: 2, fontFamily: 'monospace' },
  
  // Badges
  statusBadge: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20 },
  badgePending: { backgroundColor: '#fef3c7' },
  badgeActive: { backgroundColor: '#dcfce7' },
  badgeComplete: { backgroundColor: '#f1f5f9' },
  statusText: { fontSize: 11, fontWeight: 'bold', color: '#475569' },
  
  // Monitors & Placeholders
  placeholderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  placeholderText: { fontSize: 14, color: '#94a3b8', textAlign: 'center', lineHeight: 22, fontStyle: 'italic' },
  monitorCard: { backgroundColor: '#f8fafc', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 20 },
  monitorCardTitle: { fontSize: 14, fontWeight: 'bold', color: '#475569', marginBottom: 12, textTransform: 'uppercase' },
  metaLabel: { fontSize: 12, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 2 },
  metaValue: { fontSize: 14, color: '#334155', fontWeight: '500', marginBottom: 12 },
  
  // Scholar Card list inside monitor
  sectionSubtitle: { fontSize: 15, fontWeight: 'bold', color: '#334155', marginBottom: 12 },
  scholarCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: '#f1f5f9', borderRadius: 10, marginBottom: 8, shadowColor: '#000', shadowOpacity: 0.01, shadowRadius: 4 },
  scholarName: { fontSize: 14, fontWeight: '600', color: '#1e293b' },
  scholarIdText: { fontSize: 11, color: '#94a3b8', marginTop: 2 },
  
  manifestStatusBadge: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 6 },
  manifestBadgePending: { backgroundColor: '#f1f5f9' },
  manifestBadgeBoarded: { backgroundColor: '#e0f2fe' },
  manifestBadgeDropped: { backgroundColor: '#dcfce7' },
  manifestStatusText: { fontSize: 12, fontWeight: 'bold', color: '#1e293b' },
  emptyText: { fontSize: 14, color: '#94a3b8', textAlign: 'center', marginTop: 20 }
});