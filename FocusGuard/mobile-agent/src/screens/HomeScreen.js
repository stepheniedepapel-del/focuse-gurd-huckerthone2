import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import StatusCard from '../components/StatusCard';
import WarningModal from '../components/WarningModal';
import ScheduleView from '../components/ScheduleView';
import MonitorService from '../services/monitorService';

export default function HomeScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { connected, status, warning } = useSocket();
  const [currentApp, setCurrentApp] = useState('Unknown');
  const [schedule, setSchedule] = useState(null);

  useEffect(() => {
    // Start monitoring
    const monitor = new MonitorService();

    const interval = setInterval(async () => {
      const app = await monitor.getCurrentApp();
      setCurrentApp(app);
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    logout();
    navigation.replace('Login');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.connectionBadge}>
          <View style={[styles.dot, { backgroundColor: connected ? '#4CAF50' : '#f44336' }]} />
          <Text style={styles.connectionText}>
            {connected ? 'Connected' : 'Disconnected'}
          </Text>
        </View>
        <Text style={styles.userName}>{user?.name || 'User'}</Text>
        <Text style={styles.deviceInfo}>Mobile Agent</Text>
      </View>

      <StatusCard 
        status={status} 
        currentApp={currentApp}
        connected={connected}
      />

      {warning && (
        <WarningModal 
          message={warning.message}
          onDismiss={() => {}}
        />
      )}

      <ScheduleView schedule={schedule} />

      <View style={styles.actions}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate('Settings')}
        >
          <Text style={styles.actionText}>⚙️ Settings</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionButton, styles.logoutButton]}
          onPress={handleLogout}
        >
          <Text style={[styles.actionText, styles.logoutText]}>🚪 Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  header: {
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#16213e',
  },
  connectionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16213e',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  connectionText: {
    color: '#fff',
    fontSize: 12,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  deviceInfo: {
    color: '#aaa',
    marginTop: 5,
  },
  actions: {
    padding: 20,
    gap: 10,
  },
  actionButton: {
    backgroundColor: '#16213e',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionText: {
    color: '#fff',
    fontSize: 16,
  },
  logoutButton: {
    backgroundColor: '#e94560',
  },
  logoutText: {
    fontWeight: 'bold',
  },
});
