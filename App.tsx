import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from 'react-native';
import { Device } from 'react-native-ble-plx';
import BLEService from './src/services/BLEService';
import DeviceList from './src/components/DeviceList';
import LTBLColorPicker from './src/components/ColorPicker';
import MicMode from './src/components/MicMode';

function App(): React.JSX.Element {
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDevices, setSelectedDevices] = useState<string[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [currentTab, setCurrentTab] = useState<'devices' | 'control' | 'mic'>('devices');

  useEffect(() => {
    return () => {
      BLEService.destroy();
    };
  }, []);

  const startScan = async () => {
    try {
      setIsScanning(true);
      setDevices([]);
      
      await BLEService.startScan((device) => {
        setDevices((prevDevices) => {
          const existingDevice = prevDevices.find(d => d.id === device.id);
          if (!existingDevice) {
            return [...prevDevices, device];
          }
          return prevDevices;
        });
      });

      setTimeout(() => {
        stopScan();
      }, 10000);
    } catch (error) {
      console.error('Failed to start scanning:', error);
      setIsScanning(false);
    }
  };

  const stopScan = () => {
    BLEService.stopScan();
    setIsScanning(false);
  };

  const toggleDeviceSelection = (deviceId: string) => {
    setSelectedDevices(prev => 
      prev.includes(deviceId) 
        ? prev.filter(id => id !== deviceId)
        : [...prev, deviceId]
    );
  };

  const handleColorChange = async (r: number, g: number, b: number, brightness: number) => {
    if (selectedDevices.length === 0) {
      return;
    }

    try {
      await BLEService.sendBurstCommandToMultiple(selectedDevices, r, g, b, brightness);
    } catch (error) {
      console.error('Failed to send command:', error);
    }
  };


  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F0F23" />
      
      <View style={styles.header}>
        <Text style={styles.title}>LTBL</Text>
        <Text style={styles.subtitle}>
          {selectedDevices.length} device(s) selected
        </Text>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, currentTab === 'devices' && styles.activeTab]}
          onPress={() => setCurrentTab('devices')}
        >
          <Text style={[styles.tabText, currentTab === 'devices' && styles.activeTabText]}>
            Devices
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, currentTab === 'control' && styles.activeTab]}
          onPress={() => setCurrentTab('control')}
        >
          <Text style={[styles.tabText, currentTab === 'control' && styles.activeTabText]}>
            Control
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, currentTab === 'mic' && styles.activeTab]}
          onPress={() => setCurrentTab('mic')}
        >
          <Text style={[styles.tabText, currentTab === 'mic' && styles.activeTabText]}>
            🎤 Mic
          </Text>
        </TouchableOpacity>
      </View>

      {currentTab === 'devices' ? (
        <DeviceList
          devices={devices}
          selectedDevices={selectedDevices}
          onToggleSelection={toggleDeviceSelection}
          isScanning={isScanning}
          onStartScan={startScan}
          onStopScan={stopScan}
        />
      ) : currentTab === 'control' ? (
        <ScrollView style={styles.controlContainer}>
          {selectedDevices.length === 0 ? (
            <View style={styles.noDevices}>
              <Text style={styles.noDevicesText}>No devices selected</Text>
              <TouchableOpacity
                style={styles.connectButton}
                onPress={() => setCurrentTab('devices')}
              >
                <Text style={styles.connectButtonText}>Select Devices</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <LTBLColorPicker onColorChange={handleColorChange} />
          )}
        </ScrollView>
      ) : (
        <MicMode 
          onColorChange={handleColorChange}
          selectedDevices={selectedDevices}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F0F23',
  },
  header: {
    backgroundColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    paddingVertical: 30,
    paddingHorizontal: 20,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 3,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 8,
    textAlign: 'center',
    fontWeight: '500',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#1A1A2E',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 15,
    padding: 5,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 10,
    marginHorizontal: 2,
  },
  activeTab: {
    backgroundColor: '#667eea',
    elevation: 2,
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
  },
  tabText: {
    fontSize: 16,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  activeTabText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  controlContainer: {
    flex: 1,
    paddingTop: 20,
  },
  noDevices: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  noDevicesText: {
    fontSize: 20,
    color: '#9CA3AF',
    marginBottom: 30,
    textAlign: 'center',
    fontWeight: '600',
  },
  connectButton: {
    backgroundColor: '#667eea',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 30,
    elevation: 4,
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  connectButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
});

export default App;