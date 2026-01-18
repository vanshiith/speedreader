import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  Pressable,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CustomSlider } from '../components/CustomSlider';
import { useSettingsStore } from '../stores/settingsStore';
import { useLibraryStore } from '../stores/libraryStore';
import { useReadingStore } from '../stores/readingStore';

export const SettingsScreen: React.FC = () => {
  const {
    defaultWpm,
    fontSize,
    pauseOnPunctuation,
    punctuationDelay,
    showProgress,
    enableQuizzes,
    setDefaultWpm,
    setFontSize,
    setPauseOnPunctuation,
    setPunctuationDelay,
    setShowProgress,
    setEnableQuizzes,
    resetToDefaults,
  } = useSettingsStore();

  const { books, progress } = useLibraryStore();
  const { resetReading } = useReadingStore();

  const handleResetSettings = () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all settings to default values?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: resetToDefaults,
        },
      ]
    );
  };

  const handleClearProgress = () => {
    Alert.alert(
      'Clear Progress',
      'This will reset your reading progress for all books. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: resetReading,
        },
      ]
    );
  };

  const completedBooks = Object.values(progress).filter(
    (p) => p.percentage === 100
  ).length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
        </View>

        {/* Reading Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reading</Text>

          {/* Default WPM */}
          <View style={styles.settingItem}>
            <View style={styles.settingHeader}>
              <Text style={styles.settingLabel}>Default Speed</Text>
              <Text style={styles.settingValue}>{defaultWpm} WPM</Text>
            </View>
            <CustomSlider
              minimumValue={100}
              maximumValue={600}
              step={10}
              value={defaultWpm}
              onValueChange={setDefaultWpm}
              minimumTrackTintColor="#FF0000"
              maximumTrackTintColor="#333333"
              thumbTintColor="#FFFFFF"
            />
            <Text style={styles.settingHint}>
              This will be your starting speed for new reading sessions
            </Text>
          </View>

          {/* Font Size */}
          <View style={styles.settingItem}>
            <View style={styles.settingHeader}>
              <Text style={styles.settingLabel}>Font Size</Text>
              <Text style={styles.settingValue}>{fontSize}px</Text>
            </View>
            <CustomSlider
              minimumValue={24}
              maximumValue={96}
              step={4}
              value={fontSize}
              onValueChange={setFontSize}
              minimumTrackTintColor="#FF0000"
              maximumTrackTintColor="#333333"
              thumbTintColor="#FFFFFF"
            />
            <View style={styles.fontPreview}>
              <Text style={[styles.fontPreviewText, { fontSize: fontSize * 0.5 }]}>
                Aa
              </Text>
            </View>
          </View>

          {/* Pause on Punctuation */}
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Pause on Punctuation</Text>
              <Text style={styles.settingHint}>
                Pause longer after periods and commas for better comprehension
              </Text>
            </View>
            <Switch
              value={pauseOnPunctuation}
              onValueChange={setPauseOnPunctuation}
              trackColor={{ false: '#333333', true: '#FF0000' }}
              thumbColor="#FFFFFF"
            />
          </View>

          {/* Punctuation Delay */}
          {pauseOnPunctuation && (
            <View style={styles.settingItem}>
              <View style={styles.settingHeader}>
                <Text style={styles.settingLabel}>Punctuation Delay</Text>
                <Text style={styles.settingValue}>{punctuationDelay.toFixed(1)}x</Text>
              </View>
              <CustomSlider
                minimumValue={1}
                maximumValue={3}
                step={0.1}
                value={punctuationDelay}
                onValueChange={setPunctuationDelay}
                minimumTrackTintColor="#FF0000"
                maximumTrackTintColor="#333333"
                thumbTintColor="#FFFFFF"
              />
            </View>
          )}
        </View>

        {/* Display Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Display</Text>

          {/* Show Progress */}
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Show Progress Bar</Text>
              <Text style={styles.settingHint}>
                Display reading progress during sessions
              </Text>
            </View>
            <Switch
              value={showProgress}
              onValueChange={setShowProgress}
              trackColor={{ false: '#333333', true: '#FF0000' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Quiz Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Comprehension</Text>

          {/* Enable Quizzes */}
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Enable Quizzes</Text>
              <Text style={styles.settingHint}>
                Show comprehension questions after reading sessions
              </Text>
            </View>
            <Switch
              value={enableQuizzes}
              onValueChange={setEnableQuizzes}
              trackColor={{ false: '#333333', true: '#FF0000' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Statistics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Statistics</Text>

          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{books.length}</Text>
              <Text style={styles.statLabel}>Books in Library</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{completedBooks}</Text>
              <Text style={styles.statLabel}>Books Completed</Text>
            </View>
          </View>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>

          <View style={styles.aboutItem}>
            <Ionicons name="information-circle" size={22} color="#888888" />
            <View style={styles.aboutInfo}>
              <Text style={styles.aboutLabel}>Speed Reader</Text>
              <Text style={styles.aboutValue}>Version 1.0.0</Text>
            </View>
          </View>

          <View style={styles.aboutItem}>
            <Ionicons name="book" size={22} color="#888888" />
            <View style={styles.aboutInfo}>
              <Text style={styles.aboutLabel}>Based on RSVP Research</Text>
              <Text style={styles.aboutValue}>
                Rapid Serial Visual Presentation with ORP
              </Text>
            </View>
          </View>
        </View>

        {/* Danger Zone */}
        <View style={[styles.section, styles.dangerSection]}>
          <Text style={[styles.sectionTitle, styles.dangerTitle]}>
            Danger Zone
          </Text>

          <Pressable style={styles.dangerButton} onPress={handleResetSettings}>
            <Ionicons name="refresh" size={20} color="#FF6666" />
            <Text style={styles.dangerButtonText}>Reset Settings to Default</Text>
          </Pressable>

          <Pressable style={styles.dangerButton} onPress={handleClearProgress}>
            <Ionicons name="trash" size={20} color="#FF6666" />
            <Text style={styles.dangerButtonText}>Clear All Progress</Text>
          </Pressable>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000000',
  },
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#888888',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  settingItem: {
    backgroundColor: '#111111',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#111111',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  settingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  settingValue: {
    fontSize: 16,
    color: '#FF0000',
    fontWeight: '600',
  },
  settingHint: {
    fontSize: 12,
    color: '#666666',
    marginTop: 4,
  },
  fontPreview: {
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: '#000000',
    borderRadius: 8,
    marginTop: 8,
  },
  fontPreviewText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
    backgroundColor: '#111111',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 12,
    color: '#888888',
    marginTop: 4,
    textAlign: 'center',
  },
  aboutItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111111',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  aboutInfo: {
    marginLeft: 12,
  },
  aboutLabel: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  aboutValue: {
    fontSize: 12,
    color: '#888888',
    marginTop: 2,
  },
  dangerSection: {
    borderTopWidth: 1,
    borderTopColor: '#222222',
    paddingTop: 24,
  },
  dangerTitle: {
    color: '#FF6666',
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1111',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#331111',
  },
  dangerButtonText: {
    fontSize: 14,
    color: '#FF6666',
    marginLeft: 12,
  },
  bottomPadding: {
    height: 40,
  },
});

export default SettingsScreen;
