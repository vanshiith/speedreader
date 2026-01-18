# Speed Reader

A research-backed mobile app that helps users develop speed reading skills using RSVP (Rapid Serial Visual Presentation) with ORP (Optimal Recognition Point) highlighting.

## Features

### Core Reading Experience
- **RSVP Display**: Shows one word at a time with the anchor letter highlighted in red
- **ORP Highlighting**: The optimal recognition point (slightly left of center) is highlighted to help your brain process words faster
- **Adjustable Speed**: Control reading speed from 100-600 WPM with preset options (Slow, Normal, Fast, Sprint)
- **Punctuation Pausing**: Optional longer pauses after periods and commas for better comprehension

### Library Management
- Import text files (.txt) to your reading library
- Track reading progress for each book
- Sort books by: Recently read, Title, or Progress
- Delete books from your library

### Progress Tracking
- Visual progress bar during reading
- Word count and percentage completion
- Auto-save progress every 5 seconds
- Resume from where you left off

### Comprehension Quizzes
- Research-backed comprehension testing after reading sessions
- Multiple choice questions to validate understanding
- Speed vs. comprehension feedback
- Can be enabled/disabled in settings

### Settings
- Default reading speed preference
- Font size adjustment (24-96px)
- Punctuation pause duration
- Progress bar visibility toggle
- Quiz enable/disable

## Research Foundation

This app is built on scientific research about speed reading:

- **RSVP (Rapid Serial Visual Presentation)**: Eliminates eye movement (saccades) by displaying words at a fixed location
- **ORP (Optimal Recognition Point)**: The point slightly left of word center where the brain can most efficiently recognize words
- **Recommended WPM Ranges**:
  - Beginners: 150-200 WPM
  - Average: 200-300 WPM
  - Proficient: 300-400 WPM
  - Advanced: 400-500 WPM (comprehension may decline above this)

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo CLI
- iOS Simulator (Mac) or Android Emulator, or Expo Go app on your phone

### Installation

```bash
# Clone or navigate to the project
cd speedreader

# Install dependencies
npm install

# Start the development server
npx expo start
```

### Running the App

After starting the development server:
- Press `i` to open in iOS Simulator
- Press `a` to open in Android Emulator
- Scan the QR code with Expo Go app on your phone

## Project Structure

```
src/
├── components/
│   ├── RSVPDisplay.tsx      # Core word display with ORP
│   ├── SpeedControl.tsx     # WPM adjustment controls
│   ├── ProgressBar.tsx      # Reading progress indicator
│   ├── BookCard.tsx         # Library book item
│   └── ComprehensionQuiz.tsx # Quiz modal
├── screens/
│   ├── HomeScreen.tsx       # Dashboard with tips
│   ├── LibraryScreen.tsx    # Book management
│   ├── ReaderScreen.tsx     # Main reading interface
│   └── SettingsScreen.tsx   # User preferences
├── stores/
│   ├── settingsStore.ts     # Zustand settings store
│   ├── readingStore.ts      # Reading session state
│   └── libraryStore.ts      # Book collection
├── services/
│   ├── textProcessor.ts     # Text tokenization
│   ├── database.ts          # SQLite operations
│   └── quizGenerator.ts     # Quiz question generation
├── utils/
│   └── orpCalculator.ts     # ORP position calculation
└── types/
    └── index.ts             # TypeScript interfaces
```

## Technology Stack

- **Framework**: Expo (React Native)
- **Navigation**: React Navigation (Bottom Tabs)
- **State Management**: Zustand with AsyncStorage persistence
- **Database**: expo-sqlite
- **File Handling**: expo-document-picker, expo-file-system
- **UI**: React Native core components, @expo/vector-icons

## Tips for Speed Reading

1. **Focus on the red letter** - This is the Optimal Recognition Point
2. **Start slow, increase gradually** - Begin at 150-200 WPM
3. **Practice 15-30 minutes daily** - Consistency beats intensity
4. **Take comprehension quizzes** - Validate your understanding
5. **Find your optimal speed** - Balance speed and comprehension

## License

MIT
