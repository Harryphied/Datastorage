# Simple Notes App - Full Stack with Firebase Auth & Supabase

A secure note-taking application with Google Sign-In authentication (Firebase) and Supabase PostgreSQL database. Each user's notes are private and stored persistently.

## Features

- **Google Sign-In**: Secure authentication via Firebase
- **Private Notes**: Each user only sees their own notes
- **File Attachments**: Upload images, videos, PDFs, and other files to notes
- **Premium Upgrades**: Integrated Dodo Payments for premium subscriptions
- **Persistent Storage**: Notes stored in Supabase PostgreSQL database
- **Cloud File Storage**: Files stored securely in Supabase Storage
- **Beautiful UI**: Modern gradient design with smooth animations
- **Responsive**: Works great on desktop and mobile devices
- **Secure**: JWT token-based API authentication

## Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6 Modules)
- **Authentication**: Firebase Authentication (Google Sign-In)
- **Backend**: Node.js with Express.js
- **Database**: Supabase (PostgreSQL)
- **Hosting**: Render

## Complete Setup Guide

### Part 1: Firebase Setup

#### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"**
3. Enter project name (e.g., "notesapp")
4. Disable Google Analytics (optional)
5. Click **"Create project"**

#### 2. Enable Google Sign-In

1. In Firebase Console, go to **Authentication**
2. Click **"Get started"**
3. Click on **"Sign-in method"** tab
4. Click on **"Google"**
5. Toggle **"Enable"**
6. Enter support email
7. Click **"Save"**

#### 3. Register Web App

1. In Project Overview, click the **web icon** (`</>`)
2. Enter app nickname (e.g., "Notes Web App")
3. **Don't** check Firebase Hosting
4. Click **"Register app"**
5. Copy the `firebaseConfig` object (you'll need this)

#### 4. Get Firebase Admin Credentials (for Backend)

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Click on **"Service accounts"** tab
3. Click **"Generate new private key"**
4. Click **"Generate key"** - a JSON file will download
5. **Keep this file secure!** (Don't commit it to Git)

### Part 2: Supabase Setup

#### 1. Create Supabase Project

1. Go to [Supabase](https://supabase.com) and sign up/login
2. Click **"New Project"**
3. Fill in:
   - **Name**: notesapp
   - **Database Password**: (create a strong password)
   - **Region**: Choose closest to you
4. Click **"Create new project"** (takes ~2 minutes)

#### 2. Create the Database Tables

1. In Supabase, go to **SQL Editor**
2. Click **"New Query"**
3. Paste the contents of `schema.sql` (from this repo)
4. Click **"Run"** or press `Ctrl/Cmd + Enter`
5. Run `migration-add-files.sql` to create the attachments table

#### 3. Set Up Supabase Storage

1. Go to **Storage** in Supabase Dashboard
2. Click **"New bucket"**
3. Create a bucket named `note-attachments`
4. Make it **Public** (check the box)
5. Set up storage policies (see `STORAGE_SETUP.md` for details)

#### 4. Get Supabase Credentials

1. Go to **Settings** (gear icon) â†’ **API**
2. Copy:
   - **Project URL** â†’ for `SUPABASE_URL`
   - **anon/public key** â†’ for `SUPABASE_ANON_KEY`

### Part 3: Local Development

#### 1. Clone and Install

```bash
git clone https://github.com/Harryphied/NotesApp.git
cd NotesApp
npm install
```

#### 2. Configure Environment Variables

Create `.env` file:
```bash
cp .env.example .env
```

Edit `.env` with your credentials:
```bash
# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here

# Firebase Configuration (Authentication Only)
# Get these from Firebase Console → Project Settings → Your apps → Web app
FIREBASE_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXX
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
FIREBASE_PROJECT_ID=your-firebase-project-id

# Dodo Payments Configuration (Optional - for premium upgrades)
DODO_PAYMENTS_API_KEY=your_dodo_payments_api_key
DODO_PRODUCT_ID=your_product_id
APP_URL=https://notesapp-1tkn.onrender.com

# Server Configuration
PORT=3000
```

**Note**: See `DODO_PAYMENTS_SETUP.md` for detailed payment integration setup.

**Note**: The app now fetches Firebase config from environment variables via the `/api/firebase-config` endpoint, making it more secure and easier to configure across different environments.

#### 4. Run Locally

```bash
npm start
```

Visit: `http://localhost:3000`

### Part 4: Deploy to Render

#### 1. Prepare Firebase Service Account for Render

Option A - Using Project ID (Simpler, but less secure):
- Just use `FIREBASE_PROJECT_ID` environment variable

Option B - Using Service Account JSON (More secure):
1. Open the service account JSON file you downloaded
2. Copy the entire JSON content (it's one long line)
3. You'll add this as `FIREBASE_SERVICE_ACCOUNT` in Render

#### 2. Push Code to GitHub

```bash
git add .
git commit -m "Add Firebase authentication"
git push origin main
```

#### 3. Deploy on Render

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **"New +"** â†’ **"Web Service"**
3. Connect your GitHub repository
4. Configure:
   - **Name**: notesapp
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free

5. **Add Environment Variables** (get these from your `.env` file):
   - `SUPABASE_URL` = Your Supabase project URL
   - `SUPABASE_ANON_KEY` = Your Supabase anon key
   - `FIREBASE_API_KEY` = Your Firebase API key
   - `FIREBASE_AUTH_DOMAIN` = Your Firebase auth domain (e.g., `your-project.firebaseapp.com`)
   - `FIREBASE_PROJECT_ID` = Your Firebase project ID

6. Click **"Create Web Service"**

#### 4. Update Firebase Authorized Domains

1. Go to Firebase Console â†’ Authentication â†’ Settings
2. Scroll to **"Authorized domains"**
3. Click **"Add domain"**
4. Add your Render URL (e.g., `notesapp-xxxx.onrender.com`)
5. Click **"Add"**

### Part 5: Verify Deployment

After deployment is complete:

1. **Check the logs** in Render dashboard to ensure there are no errors
2. **Visit your app URL** (e.g., `https://notesapp-xxxx.onrender.com`)
3. **Test sign-in** with your Google account
4. **Create a test note** to verify the full flow works

**Security Note**: The Firebase configuration is now securely managed through environment variables and served via the `/api/firebase-config` endpoint. The API key in the config is safe to expose as Firebase security is enforced through security rules and authorized domains.

## Project Structure

```
NotesApp/
â”œâ”€â”€ public/
â”‚   â”œâ”€â”€ index.html      # Main app page (protected)
â”‚   â”œâ”€â”€ auth.html       # Sign-in page
â”‚   â”œâ”€â”€ styles.css      # Styles
â”‚   â””â”€â”€ app.js          # Frontend logic with auth
â”œâ”€â”€ server.js           # Express server with Firebase Admin
â”œâ”€â”€ schema.sql          # Database schema
â”œâ”€â”€ package.json        # Dependencies
â”œâ”€â”€ .env.example        # Environment variables template
â””â”€â”€ README.md           # This file
```

## How It Works

1. **User visits app** â†’ Redirected to `/auth.html`
2. **User signs in with Google** â†’ Firebase creates account
3. **Firebase issues ID token** â†’ Stored in localStorage
4. **User redirected to main app** â†’ Token sent with all API requests
5. **Backend verifies token** â†’ Extracts user ID
6. **API filters by user_id** â†’ User only sees their notes

## Database Schema

**Table: `notes`**

| Column     | Type        | Description                |
|------------|-------------|----------------------------|
| id         | BIGSERIAL   | Primary key                |
| user_id    | VARCHAR(255)| Firebase user ID (UID)     |
| title      | VARCHAR(255)| Note title                 |
| content    | TEXT        | Note content               |
| created_at | TIMESTAMPTZ | Auto-generated timestamp   |

**Row Level Security**: Enabled with policies ensuring users can only access their own notes.

## API Endpoints

All endpoints require `Authorization: Bearer <firebase-token>` header:

- `GET /api/notes` - Get all notes for authenticated user
- `POST /api/notes` - Create a new note for authenticated user
  - Body: `{ "title": "Note Title", "content": "Note content" }`
- `POST /api/notes/:noteId/attachments` - Upload file to a note
  - Body: `multipart/form-data` with `file` field
  - Max file size: 50MB
- `GET /api/notes/:noteId/attachments` - Get all attachments for a note
- `DELETE /api/attachments/:attachmentId` - Delete an attachment
- `GET /api/health` - Health check (no auth required)
- `GET /api/firebase-config` - Get Firebase configuration (no auth required)

## Troubleshooting

### "Unauthorized" errors
- Check if Firebase token is being sent correctly
- Token expires after 1 hour - app auto-refreshes it
- Verify FIREBASE_PROJECT_ID is set correctly in Render

### Can't sign in
- Check authorized domains in Firebase Console
- Verify Firebase config in auth.html and app.js
- Check browser console for errors

### Notes not saving
- Verify Supabase credentials in Render
- Check that schema.sql was run in Supabase
- Check user_id column exists in notes table

## Security Features

- âœ… JWT-based authentication
- âœ… Token verification on every API call
- âœ… Row-level security in database
- âœ… User isolation (can't see other users' notes)
- âœ… Secure Firebase Admin SDK
- âœ… No sensitive credentials in frontend

## Free Tier Limits

- **Render**: Service sleeps after 15 min inactivity (cold start ~30-60s)
- **Supabase**: 500MB database, 2GB bandwidth, 50k monthly active users
- **Firebase**: 10k verifications/month (plenty for personal use)

## Future Enhancements

- Edit and delete notes
- Search functionality
- Rich text editor
- Note categories/tags
- Dark mode
- Note sharing
- Export notes
- Mobile app
- File version control
- Batch file uploads
- File preview in-app (PDFs, videos)

## License

Free to use and modify as needed.
