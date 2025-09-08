import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Device } from 'react-native-ble-plx';

interface DeviceListProps {
  devices: Device[];
  selectedDevices: string[];
  onToggleSelection: (deviceId: string) => void;
  isScanning: boolean;
  onStartScan: () => void;
  onStopScan: () => void;
}

const DeviceList: React.FC<DeviceListProps> = ({
  devices,
  selectedDevices,
  onToggleSelection,
  isScanning,
  onStartScan,
  onStopScan,
}) => {
  const renderDevice = ({ item }: { item: Device }) => {
    const isSelected = selectedDevices.includes(item.id);
    
    return (
      <TouchableOpacity
        style={[styles.deviceItem, isSelected && styles.selectedDevice]}
        onPress={() => onToggleSelection(item.id)}
      >
        <View style={styles.deviceInfo}>
          <Text style={styles.deviceName}>{item.name || 'BJ_LED_M'}</Text>
          <Text style={styles.deviceId}>{item.id}</Text>
        </View>
        <View style={[styles.statusDot, isSelected && styles.selectedDot]} />
        <Text style={[styles.actionText, isSelected && styles.selectedText]}>
          {isSelected ? 'Selected' : 'Select'}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>LED Controllers</Text>
        <TouchableOpacity
          style={[styles.scanButton, isScanning && styles.scanningButton]}
          onPress={isScanning ? onStopScan : onStartScan}
        >
          {isScanning ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <Text style={styles.scanButtonText}>
              {devices.length === 0 ? 'Scan' : 'Rescan'}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {devices.length === 0 && !isScanning ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🔍</Text>
          <Text style={styles.emptyText}>No LED Controllers Found</Text>
          <Text style={styles.emptySubtext}>Make sure your BJ_LED_M devices are nearby and powered on, then tap Scan to search for them.</Text>
          <Text style={styles.emptyNote}>💡 Tip: LED controllers should appear as "BJ_LED_M" in the scan results</Text>
        </View>
      ) : devices.length === 0 && isScanning ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📡</Text>
          <Text style={styles.emptyText}>Scanning for Devices...</Text>
          <Text style={styles.emptySubtext}>Looking for nearby LED controllers</Text>
        </View>
      ) : (
        <FlatList
          data={devices}
          keyExtractor={(item) => item.id}
          renderItem={renderDevice}
          contentContainerStyle={styles.listContent}
        />
      )}

      {selectedDevices.length > 0 && (
        <View style={styles.statusBar}>
          <Text style={styles.statusText}>
            {selectedDevices.length} device{selectedDevices.length !== 1 ? 's' : ''} selected
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#1A1A2E',
    marginHorizontal: 20,
    marginTop: 10,
    borderRadius: 15,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scanButton: {
    backgroundColor: '#667eea',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 25,
    minWidth: 90,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  scanningButton: {
    backgroundColor: '#F59E0B',
  },
  scanButtonText: {
    color: 'white',
    fontWeight: '700',
  },
  listContent: {
    paddingVertical: 15,
  },
  deviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 18,
    backgroundColor: '#1A1A2E',
    marginHorizontal: 20,
    marginVertical: 6,
    borderRadius: 15,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  selectedDevice: {
    backgroundColor: '#2D1B69',
    borderWidth: 2,
    borderColor: '#667eea',
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  deviceId: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
    fontFamily: 'monospace',
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#6B7280',
    marginRight: 12,
  },
  selectedDot: {
    backgroundColor: '#10B981',
  },
  actionText: {
    color: '#667eea',
    fontWeight: '700',
    fontSize: 16,
  },
  selectedText: {
    color: '#10B981',
    fontWeight: '800',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 24,
    color: '#FFFFFF',
    marginBottom: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 16,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  emptyNote: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 20,
  },
  statusBar: {
    backgroundColor: '#1A1A2E',
    paddingVertical: 15,
    paddingHorizontal: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 15,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  statusText: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '600',
  },
});

export default DeviceList;