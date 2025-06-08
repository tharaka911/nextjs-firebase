# Firebase Authentication Setup

## Prerequisites

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Authentication in your Firebase project
3. Enable Email/Password authentication method

## Setup Instructions

### 1. Get Firebase Configuration

1. Go to your Firebase project settings
2. In the "General" tab, scroll down to "Your apps"
3. Click "Add app" and select Web (</>) 
4. Register your app and copy the configuration object

### 2. Configure Environment Variables

1. Open the `.env.local` file in the root of your project
2. Replace the placeholder values with your actual Firebase configuration:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-actual-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-actual-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-actual-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-actual-app-id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your-actual-measurement-id
```

### 3. Enable Authentication Methods

1. In Firebase Console, go to Authentication > Sign-in method
2. Enable "Email/Password" authentication
3. Optionally, enable other methods like Google, GitHub, etc.

### 4. Test the Application

1. Start the development server: `npm run dev`
2. Try to sign in with an existing account or create a new one
3. The app will show login errors if Firebase is not properly configured

## Features Implemented

- ✅ Email/Password authentication
- ✅ Login form with validation
- ✅ User state management
- ✅ Protected dashboard view
- ✅ Logout functionality
- ✅ Error handling
- ✅ Loading states
- ✅ Theme toggle integration

## Next Steps

You can extend this by adding:
- User registration form
- Password reset functionality
- Profile management
- Social authentication (Google, GitHub, etc.)
- Protected routes
- User roles and permissions