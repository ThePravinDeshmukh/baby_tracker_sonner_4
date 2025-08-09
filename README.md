# Baby Tracker

A comprehensive Progressive Web App (PWA) for tracking your baby's daily activities including feeding, diaper changes, sleep patterns, growth, and health records. Built with React, TypeScript, and Vite for optimal performance on mobile devices.

## ✨ Features

### 🍼 Core Tracking
- **Feeding Sessions**: Track breastfeeding, bottle feeding, semi-solids, and solid foods
- **Diaper Changes**: Monitor wet, dirty, and mixed diapers with notes
- **Sleep Tracking**: Record naps and night sleep with live timers
- **Growth Records**: Log weight, height, and head circumference
- **Health Monitoring**: Track ketones levels, vaccinations, and doctor visits

### 📱 Mobile-First Design
- Responsive layout optimized for smartphones
- Touch-friendly interface with large buttons
- Bottom navigation for easy one-handed use
- PWA support for app-like experience

### 🎨 User Experience
- Beautiful, intuitive interface with Tailwind CSS
- Real-time notifications with Sonner
- Form validation with React Hook Form
- Date/time management with date-fns
- Comprehensive dashboard with daily summaries

### 🔄 Data Management
- Local storage with context-based state management
- Export/import functionality
- Future MongoDB cloud sync support
- Settings for units (metric/imperial) and preferences

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd baby_tracker_sonner_4
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5174`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory, ready for deployment.

## 📱 PWA Installation

The app can be installed on mobile devices:

1. Open the app in your mobile browser
2. Look for "Add to Home Screen" option
3. Tap to install the app
4. The app will appear on your home screen like a native app

## 🏗️ Project Structure

```
src/
├── components/          # Reusable UI components
│   └── Layout.tsx      # Main app layout with navigation
├── context/            # State management
│   └── AppContext.tsx  # Global app state and actions
├── pages/              # Page components
│   ├── OnboardingPage.tsx    # Initial setup
│   ├── DashboardPage.tsx     # Home dashboard
│   ├── FeedingPage.tsx       # Feeding tracking
│   ├── DiaperPage.tsx        # Diaper tracking
│   ├── SleepPage.tsx         # Sleep tracking
│   ├── GrowthHealthPage.tsx  # Growth and health
│   └── SettingsPage.tsx      # App settings
├── types/              # TypeScript type definitions
│   └── index.ts        # All app types
├── App.tsx             # Main app component
└── main.tsx           # App entry point
```

## 🛠️ Technology Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **Forms**: React Hook Form with Yup validation
- **Icons**: Lucide React
- **Notifications**: Sonner
- **PWA**: vite-plugin-pwa
- **Date Management**: date-fns

## 📊 Data Schema

The app tracks the following data types:

- **Baby Profile**: Name, date of birth, gender, profile picture
- **Feeding Sessions**: Type, amount/duration, timestamp, notes
- **Diaper Changes**: Type, color, consistency, timestamp, notes
- **Sleep Sessions**: Start/end time, type (nap/night), notes
- **Growth Records**: Weight, height, head circumference, timestamp
- **Ketones Records**: Level, timestamp, notes
- **Vaccinations**: Vaccine name, date, notes
- **Doctor Visits**: Doctor name, date, notes, prescriptions
- **Medications**: Name, dosage, frequency, dates

## 🎯 Future Enhancements

- **Cloud Sync**: MongoDB integration for data sharing between caregivers
- **Reports**: Weekly/monthly analytics and growth charts
- **Reminders**: Push notifications for feeding and medicine times
- **Multiple Babies**: Support for tracking multiple children
- **Photo Attachments**: Add photos to records
- **Export Options**: PDF reports for pediatrician visits
- **WHO Growth Charts**: Compare against standard growth curves

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Icons provided by [Lucide React](https://lucide.dev/)
- UI components styled with [Tailwind CSS](https://tailwindcss.com/)
- Date formatting with [date-fns](https://date-fns.org/)
- Form handling with [React Hook Form](https://react-hook-form.com/)

---

Built with ❤️ for parents everywhere
