import { BleManager, Device, Characteristic } from 'react-native-ble-plx';
import { Platform, PermissionsAndroid } from 'react-native';

class BLEService {
  private manager: BleManager;
  private scanCallback: ((device: Device) => void) | null = null;
  private connectedDevices: Map<string, Device> = new Map();
  private deviceCharacteristics: Map<string, Characteristic> = new Map();
  private connectionPromises: Map<string, Promise<Device>> = new Map();

  constructor() {
    this.manager = new BleManager();
  }

  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'android') {
      if (Platform.Version >= 31) {
        const results = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        ]);
        
        return Object.values(results).every(
          result => result === PermissionsAndroid.RESULTS.GRANTED
        );
      } else {
        const result = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );
        return result === PermissionsAndroid.RESULTS.GRANTED;
      }
    }
    return true;
  }

  async startScan(onDeviceFound: (device: Device) => void): Promise<void> {
    const hasPermissions = await this.requestPermissions();
    if (!hasPermissions) {
      throw new Error('Bluetooth permissions not granted');
    }

    this.scanCallback = onDeviceFound;
    
    this.manager.startDeviceScan(
      null,
      null,
      (error, device) => {
        if (error) {
          console.error('Scan error:', error);
          return;
        }
        
        if (device && device.name === 'BJ_LED_M') {
          this.scanCallback?.(device);
        }
      }
    );
  }

  stopScan(): void {
    this.manager.stopDeviceScan();
  }

  private async ensureDeviceConnected(deviceId: string): Promise<Device> {
    // If already connected, return the device
    const existingDevice = this.connectedDevices.get(deviceId);
    if (existingDevice) {
      const isConnected = await existingDevice.isConnected();
      if (isConnected) {
        return existingDevice;
      } else {
        // Clean up stale connection
        this.connectedDevices.delete(deviceId);
        this.deviceCharacteristics.delete(deviceId);
      }
    }

    // If there's already a connection attempt in progress, wait for it
    const existingPromise = this.connectionPromises.get(deviceId);
    if (existingPromise) {
      return existingPromise;
    }

    // Create new connection
    const connectionPromise = this.connectToDevice(deviceId);
    this.connectionPromises.set(deviceId, connectionPromise);

    try {
      const device = await connectionPromise;
      this.connectedDevices.set(deviceId, device);
      return device;
    } finally {
      this.connectionPromises.delete(deviceId);
    }
  }

  private async connectToDevice(deviceId: string): Promise<Device> {
    try {
      console.log(`Connecting to device: ${deviceId}`);
      const device = await this.manager.connectToDevice(deviceId, { 
        timeout: 10000, // Increased timeout
        requestMTU: 512 // Request larger MTU for better performance
      });
      
      console.log(`Connected to device: ${deviceId}`);
      
      // Wait for connection to stabilize
      await new Promise(resolve => setTimeout(resolve, 200));
      
      const connectedDevice = await device.discoverAllServicesAndCharacteristics();
      console.log(`Discovered services for device: ${deviceId}`);
      
      // Find the target characteristic and cache it
      const services = await connectedDevice.services();
      let targetCharacteristic: Characteristic | null = null;
      
      for (const service of services) {
        const characteristics = await service.characteristics();
        console.log(`Service ${service.uuid} has ${characteristics.length} characteristics`);
        
        for (const char of characteristics) {
          console.log(`Characteristic ${char.uuid}: writable=${char.isWritableWithoutResponse}, writableWithResponse=${char.isWritableWithResponse}`);
          
          // Prefer writeWithoutResponse, but accept writeWithResponse as fallback
          if (char.isWritableWithoutResponse || char.isWritableWithResponse) {
            targetCharacteristic = char;
            break;
          }
        }
        if (targetCharacteristic) break;
      }
      
      if (targetCharacteristic) {
        this.deviceCharacteristics.set(deviceId, targetCharacteristic);
        console.log(`Found writable characteristic for device: ${deviceId}`);
      } else {
        throw new Error(`No writable characteristic found for device: ${deviceId}`);
      }
      
      return device;
    } catch (error) {
      console.error(`Failed to connect to device ${deviceId}:`, error);
      throw error;
    }
  }

  async sendBurstCommand(deviceId: string, r: number, g: number, b: number, brightness: number): Promise<void> {
    try {
      console.log(`Sending command to ${deviceId}: R=${r}, G=${g}, B=${b}, Brightness=${brightness}`);
      
      const device = await this.ensureDeviceConnected(deviceId);
      const characteristic = this.deviceCharacteristics.get(deviceId);
      
      if (!characteristic) {
        throw new Error(`No characteristic found for device: ${deviceId}`);
      }
      
      const command = [0x69, 0x96, 0x05, 0x02, r, g, b, brightness];
      const base64Command = btoa(String.fromCharCode(...command));
      
      console.log(`Sending command bytes: [${command.join(', ')}]`);
      
      // Use the appropriate write method based on characteristic capabilities
      if (characteristic.isWritableWithoutResponse) {
        await characteristic.writeWithoutResponse(base64Command);
      } else if (characteristic.isWritableWithResponse) {
        await characteristic.writeWithResponse(base64Command);
      } else {
        throw new Error(`Characteristic is not writable for device: ${deviceId}`);
      }
      
      console.log(`Successfully sent command to device: ${deviceId}`);
      
      // Small delay to prevent overwhelming the device
      await new Promise(resolve => setTimeout(resolve, 100));
      
    } catch (error) {
      console.error(`Burst command error for device ${deviceId}:`, error);
      
      // Clean up connection on error
      this.connectedDevices.delete(deviceId);
      this.deviceCharacteristics.delete(deviceId);
      
      throw error;
    }
  }

  async sendBurstCommandToMultiple(deviceIds: string[], r: number, g: number, b: number, brightness: number): Promise<void> {
    console.log(`Sending commands to ${deviceIds.length} devices`);
    
    // Send commands sequentially instead of in parallel to avoid interference
    const results = [];
    for (const deviceId of deviceIds) {
      try {
        await this.sendBurstCommand(deviceId, r, g, b, brightness);
        results.push({ deviceId, success: true });
      } catch (error) {
        console.error(`Failed to send command to ${deviceId}:`, error);
        results.push({ deviceId, success: false, error });
      }
    }
    
    const successful = results.filter(r => r.success).length;
    
    if (successful === 0) {
      throw new Error('Failed to send commands to any devices');
    }
    
    console.log(`Successfully sent commands to ${successful}/${deviceIds.length} devices`);
  }

  async turnOn(deviceId: string): Promise<void> {
    await this.sendBurstCommand(deviceId, 255, 255, 255, 255);
  }

  async turnOff(deviceId: string): Promise<void> {
    await this.sendBurstCommand(deviceId, 0, 0, 0, 0);
  }

  async turnOnMultiple(deviceIds: string[]): Promise<void> {
    await this.sendBurstCommandToMultiple(deviceIds, 255, 255, 255, 255);
  }

  async turnOffMultiple(deviceIds: string[]): Promise<void> {
    await this.sendBurstCommandToMultiple(deviceIds, 0, 0, 0, 0);
  }

  async disconnectDevice(deviceId: string): Promise<void> {
    const device = this.connectedDevices.get(deviceId);
    if (device) {
      try {
        await device.cancelConnection();
        console.log(`Disconnected from device: ${deviceId}`);
      } catch (error) {
        console.log(`Device ${deviceId} was already disconnected`);
      }
      this.connectedDevices.delete(deviceId);
      this.deviceCharacteristics.delete(deviceId);
    }
  }

  async disconnectAll(): Promise<void> {
    const deviceIds = Array.from(this.connectedDevices.keys());
    for (const deviceId of deviceIds) {
      await this.disconnectDevice(deviceId);
    }
  }

  destroy(): void {
    this.disconnectAll();
    this.manager.destroy();
  }
}

export default new BLEService();