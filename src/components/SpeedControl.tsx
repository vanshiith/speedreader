import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { CustomSlider } from './CustomSlider';
import { useReadingStore } from '../stores/readingStore';

// WPM presets based on research
const WPM_PRESETS = [
  { label: 'Slow', value: 150 },
  { label: 'Normal', value: 250 },
  { label: 'Fast', value: 350 },
  { label: 'Sprint', value: 450 },
];

interface SpeedControlProps {
  compact?: boolean;
}

export const SpeedControl: React.FC<SpeedControlProps> = ({ compact = false }) => {
  const { wpm, setWpm } = useReadingStore();

  const handlePresetPress = (value: number) => {
    setWpm(value);
  };

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <Text style={styles.wpmText}>{wpm} WPM</Text>
        <View style={styles.compactSliderContainer}>
          <CustomSlider
            minimumValue={100}
            maximumValue={600}
            step={10}
            value={wpm}
            onValueChange={setWpm}
            minimumTrackTintColor="#FF0000"
            maximumTrackTintColor="#333333"
            thumbTintColor="#FFFFFF"
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Current WPM display */}
      <View style={styles.wpmDisplay}>
        <Text style={styles.wpmValue}>{wpm}</Text>
        <Text style={styles.wpmLabel}>words per minute</Text>
      </View>

      {/* Slider */}
      <View style={styles.sliderContainer}>
        <Text style={styles.sliderLabel}>100</Text>
        <View style={styles.sliderWrapper}>
          <CustomSlider
            minimumValue={100}
            maximumValue={600}
            step={10}
            value={wpm}
            onValueChange={setWpm}
            minimumTrackTintColor="#FF0000"
            maximumTrackTintColor="#333333"
            thumbTintColor="#FFFFFF"
          />
        </View>
        <Text style={styles.sliderLabel}>600</Text>
      </View>

      {/* Preset buttons */}
      <View style={styles.presetsContainer}>
        {WPM_PRESETS.map((preset) => (
          <Pressable
            key={preset.label}
            style={[
              styles.presetButton,
              wpm === preset.value && styles.presetButtonActive,
            ]}
            onPress={() => handlePresetPress(preset.value)}
          >
            <Text
              style={[
                styles.presetLabel,
                wpm === preset.value && styles.presetLabelActive,
              ]}
            >
              {preset.label}
            </Text>
            <Text
              style={[
                styles.presetValue,
                wpm === preset.value && styles.presetValueActive,
              ]}
            >
              {preset.value}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Speed category indicator */}
      <View style={styles.categoryContainer}>
        <Text style={styles.categoryText}>
          {getSpeedCategory(wpm)}
        </Text>
      </View>
    </View>
  );
};

function getSpeedCategory(wpm: number): string {
  if (wpm < 150) return 'Beginner - Great for learning';
  if (wpm < 250) return 'Below Average - Building foundation';
  if (wpm < 300) return 'Average - Comfortable pace';
  if (wpm < 400) return 'Above Average - Good progress';
  if (wpm < 500) return 'Fast - Advanced reader';
  return 'Very Fast - Expert level (comprehension may decrease)';
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#111111',
    borderRadius: 16,
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111111',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  wpmDisplay: {
    alignItems: 'center',
    marginBottom: 20,
  },
  wpmValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  wpmLabel: {
    fontSize: 14,
    color: '#666666',
    marginTop: 4,
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  sliderWrapper: {
    flex: 1,
    marginHorizontal: 10,
  },
  compactSliderContainer: {
    flex: 1,
    marginLeft: 10,
  },
  sliderLabel: {
    fontSize: 12,
    color: '#666666',
    width: 30,
    textAlign: 'center',
  },
  presetsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  presetButton: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 12,
    paddingHorizontal: 8,
    backgroundColor: '#222222',
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333333',
  },
  presetButtonActive: {
    backgroundColor: '#FF0000',
    borderColor: '#FF0000',
  },
  presetLabel: {
    fontSize: 12,
    color: '#999999',
    fontWeight: '600',
  },
  presetLabelActive: {
    color: '#FFFFFF',
  },
  presetValue: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginTop: 4,
  },
  presetValueActive: {
    color: '#FFFFFF',
  },
  categoryContainer: {
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#222222',
  },
  categoryText: {
    fontSize: 12,
    color: '#888888',
    textAlign: 'center',
  },
  wpmText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
    width: 80,
  },
});

export default SpeedControl;
