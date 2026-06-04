import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function ScheduleView({ schedule }) {
  if (!schedule) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyText}>No active schedule</Text>
        <Text style={styles.emptySubtext}>Free time - monitor relaxed</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📅 Current Schedule</Text>
      <Text style={styles.scheduleName}>{schedule.name}</Text>

      {schedule.blocks?.map((block, index) => (
        <View key={index} style={[styles.block, { borderLeftColor: block.color }]}>
          <Text style={styles.blockName}>{block.blockName}</Text>
          <Text style={styles.blockTime}>{block.startTime} - {block.endTime}</Text>
          {block.isBreak && <Text style={styles.badge}>☕ Break</Text>}
          {block.isLunch && <Text style={styles.badge}>🍽️ Lunch</Text>}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    margin: 20,
    padding: 15,
    backgroundColor: '#16213e',
    borderRadius: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  scheduleName: {
    color: '#aaa',
    marginBottom: 15,
  },
  block: {
    backgroundColor: '#0f3460',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderLeftWidth: 4,
  },
  blockName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  blockTime: {
    color: '#aaa',
    fontSize: 14,
    marginTop: 4,
  },
  badge: {
    color: '#FF9800',
    fontSize: 12,
    marginTop: 5,
  },
  emptyText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },
  emptySubtext: {
    color: '#888',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 5,
  },
});
