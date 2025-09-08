import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import Slider from '@react-native-community/slider';

interface LTBLColorPickerProps {
  onColorChange: (r: number, g: number, b: number, brightness: number) => void;
}

interface PresetColor {
  name: string;
  r: number;
  g: number;
  b: number;
}

const PRESET_COLORS: PresetColor[] = [
  { name: 'Red', r: 255, g: 0, b: 0 },
  { name: 'Green', r: 0, g: 255, b: 0 },
  { name: 'Blue', r: 0, g: 0, b: 255 },
  { name: 'White', r: 255, g: 255, b: 255 },
  { name: 'Yellow', r: 255, g: 255, b: 0 },
  { name: 'Cyan', r: 0, g: 255, b: 255 },
  { name: 'Magenta', r: 255, g: 0, b: 255 },
  { name: 'Orange', r: 255, g: 165, b: 0 },
  { name: 'Pink', r: 255, g: 192, b: 203 },
  { name: 'Purple', r: 128, g: 0, b: 128 },
  { name: 'Lime', r: 50, g: 205, b: 50 },
  { name: 'Turquoise', r: 64, g: 224, b: 208 },
  { name: 'Gold', r: 255, g: 215, b: 0 },
  { name: 'Coral', r: 255, g: 127, b: 80 },
  { name: 'Violet', r: 138, g: 43, b: 226 },
  { name: 'Teal', r: 0, g: 128, b: 128 },
  { name: 'Indigo', r: 75, g: 0, b: 130 },
  { name: 'Maroon', r: 128, g: 0, b: 0 },
];

const { width } = Dimensions.get('window');

const LTBLColorPicker: React.FC<LTBLColorPickerProps> = ({ onColorChange }) => {
  const [red, setRed] = useState(255);
  const [green, setGreen] = useState(255);
  const [blue, setBlue] = useState(255);
  const [brightness, setBrightness] = useState(255);

  const sendColorUpdate = (r: number, g: number, b: number, br: number) => {
    console.log(`Sending color: R:${r} G:${g} B:${b} Brightness:${br}`);
    onColorChange(r, g, b, br);
  };

  const handleRedChange = (value: number) => {
    const roundedValue = Math.round(value);
    setRed(roundedValue);
    sendColorUpdate(roundedValue, green, blue, brightness);
  };

  const handleGreenChange = (value: number) => {
    const roundedValue = Math.round(value);
    setGreen(roundedValue);
    sendColorUpdate(red, roundedValue, blue, brightness);
  };

  const handleBlueChange = (value: number) => {
    const roundedValue = Math.round(value);
    setBlue(roundedValue);
    sendColorUpdate(red, green, roundedValue, brightness);
  };

  const handleBrightnessChange = (value: number) => {
    const roundedValue = Math.round(value);
    setBrightness(roundedValue);
    sendColorUpdate(red, green, blue, roundedValue);
  };

  const selectPreset = (preset: PresetColor) => {
    console.log(`Preset selected: ${preset.name}`);
    setRed(preset.r);
    setGreen(preset.g);
    setBlue(preset.b);
    sendColorUpdate(preset.r, preset.g, preset.b, brightness);
  };

  const currentColor = `rgb(${red}, ${green}, ${blue})`;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View 
        style={[
          styles.colorPreview,
          { 
            backgroundColor: currentColor,
            opacity: brightness / 255
          }
        ]}
      />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Brightness</Text>
        <View style={styles.sliderRow}>
          <Text style={styles.sliderLabel}>Level</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={255}
            value={brightness}
            onValueChange={handleBrightnessChange}
            minimumTrackTintColor="#FFD700"
            maximumTrackTintColor="#374151"
            step={1}
            thumbStyle={{ backgroundColor: '#FFD700', width: 20, height: 20 }}
          />
          <Text style={styles.sliderValue}>{brightness}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>RGB Color Control</Text>
        
        <View style={styles.sliderRow}>
          <Text style={[styles.sliderLabel, { color: '#FF6B6B' }]}>Red</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={255}
            value={red}
            onValueChange={handleRedChange}
            minimumTrackTintColor="#FF6B6B"
            maximumTrackTintColor="#374151"
            step={1}
            thumbStyle={{ backgroundColor: '#FF6B6B', width: 20, height: 20 }}
          />
          <Text style={styles.sliderValue}>{red}</Text>
        </View>

        <View style={styles.sliderRow}>
          <Text style={[styles.sliderLabel, { color: '#51CF66' }]}>Green</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={255}
            value={green}
            onValueChange={handleGreenChange}
            minimumTrackTintColor="#51CF66"
            maximumTrackTintColor="#374151"
            step={1}
            thumbStyle={{ backgroundColor: '#51CF66', width: 20, height: 20 }}
          />
          <Text style={styles.sliderValue}>{green}</Text>
        </View>

        <View style={styles.sliderRow}>
          <Text style={[styles.sliderLabel, { color: '#339AF0' }]}>Blue</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={255}
            value={blue}
            onValueChange={handleBlueChange}
            minimumTrackTintColor="#339AF0"
            maximumTrackTintColor="#374151"
            step={1}
            thumbStyle={{ backgroundColor: '#339AF0', width: 20, height: 20 }}
          />
          <Text style={styles.sliderValue}>{blue}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preset Colors</Text>
        <View style={styles.presetGrid}>
          {PRESET_COLORS.map((preset) => (
            <TouchableOpacity
              key={preset.name}
              style={styles.presetButton}
              onPress={() => selectPreset(preset)}
            >
              <View 
                style={[
                  styles.presetColor,
                  { backgroundColor: `rgb(${preset.r}, ${preset.g}, ${preset.b})` }
                ]}
              />
              <Text style={styles.presetText}>{preset.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  colorPreview: {
    height: 100,
    borderRadius: 20,
    marginBottom: 25,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    borderWidth: 3,
    borderColor: '#1A1A2E',
  },
  section: {
    marginBottom: 25,
    backgroundColor: '#1A1A2E',
    padding: 20,
    borderRadius: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 20,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  sliderLabel: {
    width: 70,
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  slider: {
    flex: 1,
    height: 40,
    marginHorizontal: 15,
  },
  sliderValue: {
    width: 50,
    textAlign: 'center',
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
    backgroundColor: '#374151',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  presetButton: {
    alignItems: 'center',
    marginBottom: 15,
    width: '22%',
  },
  presetColor: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginBottom: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    borderWidth: 2,
    borderColor: '#374151',
  },
  presetText: {
    fontSize: 10,
    color: '#9CA3AF',
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default LTBLColorPicker;