import React, { useCallback, useRef } from 'react';
import {
  View,
  StyleSheet,
  PanResponder,
  LayoutChangeEvent,
} from 'react-native';

interface CustomSliderProps {
  minimumValue: number;
  maximumValue: number;
  value: number;
  step?: number;
  onValueChange: (value: number) => void;
  minimumTrackTintColor?: string;
  maximumTrackTintColor?: string;
  thumbTintColor?: string;
  style?: object;
}

export const CustomSlider: React.FC<CustomSliderProps> = ({
  minimumValue,
  maximumValue,
  value,
  step = 1,
  onValueChange,
  minimumTrackTintColor = '#FF0000',
  maximumTrackTintColor = '#333333',
  thumbTintColor = '#FFFFFF',
  style,
}) => {
  const sliderWidth = useRef(0);

  const valueToPosition = useCallback(
    (val: number) => {
      const range = maximumValue - minimumValue;
      const percentage = (val - minimumValue) / range;
      return percentage * sliderWidth.current;
    },
    [minimumValue, maximumValue]
  );

  const positionToValue = useCallback(
    (pos: number) => {
      const range = maximumValue - minimumValue;
      const percentage = Math.max(0, Math.min(1, pos / sliderWidth.current));
      let newValue = minimumValue + percentage * range;

      // Apply step
      if (step > 0) {
        newValue = Math.round(newValue / step) * step;
      }

      return Math.max(minimumValue, Math.min(maximumValue, newValue));
    },
    [minimumValue, maximumValue, step]
  );

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const touchX = evt.nativeEvent.locationX;
        const newValue = positionToValue(touchX);
        onValueChange(newValue);
      },
      onPanResponderMove: (evt) => {
        const touchX = evt.nativeEvent.locationX;
        const newValue = positionToValue(touchX);
        onValueChange(newValue);
      },
    })
  ).current;

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    sliderWidth.current = event.nativeEvent.layout.width;
  }, []);

  const percentage = ((value - minimumValue) / (maximumValue - minimumValue)) * 100;

  return (
    <View
      style={[styles.container, style]}
      onLayout={handleLayout}
      {...panResponder.panHandlers}
    >
      {/* Track background */}
      <View style={[styles.track, { backgroundColor: maximumTrackTintColor }]}>
        {/* Filled track */}
        <View
          style={[
            styles.filledTrack,
            {
              backgroundColor: minimumTrackTintColor,
              width: `${percentage}%`,
            },
          ]}
        />
      </View>

      {/* Thumb */}
      <View
        style={[
          styles.thumb,
          {
            backgroundColor: thumbTintColor,
            left: `${percentage}%`,
            transform: [{ translateX: -12 }],
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 40,
    justifyContent: 'center',
    position: 'relative',
  },
  track: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  filledTrack: {
    height: '100%',
    borderRadius: 2,
  },
  thumb: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    top: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
});

export default CustomSlider;
