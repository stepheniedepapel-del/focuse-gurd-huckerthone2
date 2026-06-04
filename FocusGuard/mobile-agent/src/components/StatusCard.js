import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function StatusCard({ status, currentApp, connected }) {
  const statusConfig = {
    green: { color: '#4CAF50', icon: '✅', text: 'On Task', bg: '#1b4d1b' },
    red: { color: '#f44336', icon: '❌', text: 'Off Task!', bg: '#4d1b1b' },
    gray: { color: '#9e9e9e', icon: '☕', text: 'Break Time', bg: '#3d3d3d' },
    offline: { color: '#555', icon: '⚫', text: 'Offline', bg: '#2d2d2d' }
  };

  const config = statusConfig[status] || statusConfig.offline;

  return (
    <View style={[styles.card, { backgroundColor: config.bg }]}>
      <View style={styles.header}>
        <Text style={[styles.icon, { color: config.color }]}>{config.icon}</Text>
        <Text style={[styles.statusText, { color: config.color }]}>{config.text}</Text>
      </View>

      <View style={styles.details}>
        <Text style={styles.label}>Current App:</Text>
        <Text style={styles.value}>{currentApp || 'Unknown'}</Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.timestamp}>
          {connected ? '📡 Live monitoring active' : '⚠️ Not connected'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: 20,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#333',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  icon: {
    fontSize: 28,
    marginRight: 10,
  },
  statusText: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  details: {
    marginBottom: 15,
  },
  label: {
    color: '#aaa',
    fontSize: 14,
    marginBottom: 5,
  },
  value: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#444',
    paddingTop: 10,
  },
  timestamp: {
    color: '#888',
    fontSize: 12,
  },
});
