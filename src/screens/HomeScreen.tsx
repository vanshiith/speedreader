import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useReadingStore } from '../stores/readingStore';
import { useLibraryStore } from '../stores/libraryStore';
import { useSettingsStore } from '../stores/settingsStore';
import { SAMPLE_TEXT } from '../services/textProcessor';
import { RootTabParamList } from '../types';

type HomeScreenNavigationProp = BottomTabNavigationProp<RootTabParamList, 'Home'>;

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { loadText, words, currentWordIndex } = useReadingStore();
  const { books, progress } = useLibraryStore();
  const { defaultWpm } = useSettingsStore();

  // Get recently read books
  const recentBooks = books
    .filter((book) => book.lastReadAt)
    .sort((a, b) => (b.lastReadAt || 0) - (a.lastReadAt || 0))
    .slice(0, 3);

  const hasCurrentReading = words.length > 0;
  const currentProgress = hasCurrentReading
    ? Math.round((currentWordIndex / words.length) * 100)
    : 0;

  const handleQuickStart = () => {
    loadText(SAMPLE_TEXT);
    navigation.navigate('Reader', {});
  };

  const handleContinueReading = () => {
    navigation.navigate('Reader', {});
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Speed Reader</Text>
          <Text style={styles.subtitle}>Train your reading speed</Text>
        </View>

        {/* Current Reading Card */}
        {hasCurrentReading ? (
          <Pressable style={styles.currentReadingCard} onPress={handleContinueReading}>
            <View style={styles.cardHeader}>
              <Ionicons name="book" size={24} color="#FF0000" />
              <Text style={styles.cardTitle}>Continue Reading</Text>
            </View>
            <View style={styles.progressContainer}>
              <View style={styles.progressTrack}>
                <View
                  style={[styles.progressFill, { width: `${currentProgress}%` }]}
                />
              </View>
              <Text style={styles.progressText}>{currentProgress}%</Text>
            </View>
            <Text style={styles.wordsRemaining}>
              {words.length - currentWordIndex} words remaining
            </Text>
          </Pressable>
        ) : (
          <Pressable style={styles.quickStartCard} onPress={handleQuickStart}>
            <Ionicons name="play-circle" size={48} color="#FF0000" />
            <Text style={styles.quickStartTitle}>Quick Start</Text>
            <Text style={styles.quickStartSubtitle}>
              Try speed reading with sample text
            </Text>
          </Pressable>
        )}

        {/* Stats Overview */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Your Reading</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{defaultWpm}</Text>
              <Text style={styles.statLabel}>Default WPM</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{books.length}</Text>
              <Text style={styles.statLabel}>Books</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {Object.values(progress).filter((p) => p.percentage === 100).length}
              </Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
          </View>
        </View>

        {/* Recent Books */}
        {recentBooks.length > 0 && (
          <View style={styles.recentSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recently Read</Text>
              <Pressable onPress={() => navigation.navigate('Library')}>
                <Text style={styles.seeAllText}>See all</Text>
              </Pressable>
            </View>
            {recentBooks.map((book) => (
              <Pressable
                key={book.id}
                style={styles.recentBookItem}
                onPress={() => navigation.navigate('Reader', { bookId: book.id })}
              >
                <View style={styles.recentBookIcon}>
                  <Ionicons
                    name={book.fileType === 'epub' ? 'book' : 'document-text'}
                    size={20}
                    color="#888888"
                  />
                </View>
                <View style={styles.recentBookInfo}>
                  <Text style={styles.recentBookTitle} numberOfLines={1}>
                    {book.title}
                  </Text>
                  <Text style={styles.recentBookProgress}>
                    {Math.round(progress[book.id]?.percentage || 0)}% complete
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#444444" />
              </Pressable>
            ))}
          </View>
        )}

        {/* Tips Section */}
        <View style={styles.tipsSection}>
          <Text style={styles.sectionTitle}>Speed Reading Tips</Text>
          <View style={styles.tipCard}>
            <Ionicons name="bulb" size={20} color="#FFD700" />
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>Focus on the red letter</Text>
              <Text style={styles.tipText}>
                The highlighted letter is the Optimal Recognition Point (ORP).
                Your brain can process the entire word by focusing here.
              </Text>
            </View>
          </View>
          <View style={styles.tipCard}>
            <Ionicons name="trending-up" size={20} color="#00FF00" />
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>Start slow, increase gradually</Text>
              <Text style={styles.tipText}>
                Begin at 150-200 WPM and increase by 25 WPM as you get
                comfortable. Consistency beats speed.
              </Text>
            </View>
          </View>
          <View style={styles.tipCard}>
            <Ionicons name="time" size={20} color="#00BFFF" />
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>Practice 15-30 minutes daily</Text>
              <Text style={styles.tipText}>
                Short, consistent sessions are more effective than occasional
                long practice.
              </Text>
            </View>
          </View>
        </View>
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
    padding: 20,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 16,
    color: '#888888',
    marginTop: 4,
  },
  currentReadingCard: {
    backgroundColor: '#111111',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#FF0000',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 10,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressTrack: {
    flex: 1,
    height: 8,
    backgroundColor: '#333333',
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF0000',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
    width: 40,
    textAlign: 'right',
  },
  wordsRemaining: {
    fontSize: 13,
    color: '#888888',
  },
  quickStartCard: {
    backgroundColor: '#111111',
    borderRadius: 16,
    padding: 32,
    marginBottom: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#222222',
  },
  quickStartTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 12,
  },
  quickStartSubtitle: {
    fontSize: 14,
    color: '#888888',
    marginTop: 4,
  },
  statsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#111111',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 12,
    color: '#888888',
    marginTop: 4,
  },
  recentSection: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  seeAllText: {
    fontSize: 14,
    color: '#FF0000',
  },
  recentBookItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111111',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  recentBookIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#222222',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recentBookInfo: {
    flex: 1,
    marginLeft: 12,
  },
  recentBookTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  recentBookProgress: {
    fontSize: 12,
    color: '#888888',
    marginTop: 2,
  },
  tipsSection: {
    marginBottom: 40,
  },
  tipCard: {
    flexDirection: 'row',
    backgroundColor: '#111111',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
  },
  tipContent: {
    flex: 1,
    marginLeft: 12,
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  tipText: {
    fontSize: 13,
    color: '#888888',
    lineHeight: 18,
  },
});

export default HomeScreen;
