# Simple Notes App - Full Stack with Supabase

A beautiful note-taking application with Node.js/Express backend and Supabase (PostgreSQL) database. Notes are stored persistently and sync across all devices.

## Features

- **Create Notes**: Add notes with a title and content
- **Read Notes**: View all your notes in a clean, organized list
- **Persistent Storage**: Notes stored in Supabase PostgreSQL database
- **Sync Across Devices**: Access your notes from anywhere
- **Beautiful UI**: Modern gradient design with smooth animations
- **Responsive**: Works great on desktop and mobile devices
- **Timestamps**: Automatic date tracking for each note

## Tech Stack

### Frontend
- HTML5, CSS3, JavaScript (ES6+)
- Responsive design with CSS Grid and Flexbox

### Backend
- Node.js with Express.js
- Supabase (PostgreSQL database)
- RESTful API

## Setup Instructions

### 1. Create a Supabase Project

1. Go to [Supabase](https://supabase.com) and sign up/login
2. Click **"New Project"**
3. Fill in:
   - **Name**: notesapp (or any name)
   - **Database Password**: (create a strong password)
   - **Region**: Choose closest to you
4. Click **"Create new project"** (takes ~2 minutes)

### 2. Create the Notes Table

1. In your Supabase project, go to **SQL Editor**
2. Click **"New Query"**
3. Paste this SQL:

```sql
CREATE TABLE notes (
  id BIGSERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (optional for now)
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations (for development)
CREATE POLICY "Allow all operations" ON notes
FOR ALL USING (true) WITH CHECK (true);
```

4. Click **"Run"** or press `Ctrl/Cmd + Enter`

### 3. Get Your Supabase Credentials

1. In your Supabase project, go to **Settings** (gear icon)
2. Click **API** in the sidebar
3. Copy these values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon/public key** (the `anon` `public` key)

### 4. Local Development

#### Install Dependencies

```bash
git clone https://github.com/Harryphied/NotesApp.git
cd NotesApp
npm install
```

#### Setup Environment Variables

Create a `.env` file:
```bash
cp .env.example .env
```

Edit `.env` and add your Supabase credentials:
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
PORT=3000
```

#### Run the App

```bash
npm start
```

Visit: `http://localhost:3000`

## Deploy to Render

### Step 1: Push Code to GitHub

Make sure your code is pushed to GitHub:
```bash
git add .
git commit -m "Add Supabase integration"
git push origin main
```

### Step 2: Deploy on Render

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository (Harryphied/NotesApp)
4. Configure:
   - **Name**: notesapp (or any name)
   - **Environment**: Node
   - **Region**: Same as your Supabase region (recommended)
   - **Branch**: main
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free

5. **Add Environment Variables**:
   - Click **"Advanced"** or scroll to "Environment Variables"
   - Add:
     - **Key**: `SUPABASE_URL`
     - **Value**: Your Supabase project URL
   - Add another:
     - **Key**: `SUPABASE_ANON_KEY`
     - **Value**: Your Supabase anon key

6. Click **"Create Web Service"**

Render will automatically deploy your app! You'll get a URL like: `https://notesapp-xxxx.onrender.com`

### Important Notes for Free Tier:

- **Render Free Tier**: Service spins down after 15 minutes of inactivity. First request after inactivity may take 30-60 seconds to start.
- **Supabase Free Tier**: Includes:
  - 500 MB database space
  - 2 GB bandwidth
  - 50,000 monthly active users
  - Perfect for learning and small projects!

## API Endpoints

- `GET /api/notes` - Get all notes (sorted by newest first)
- `POST /api/notes` - Create a new note
  - Body: `{ "title": "Note Title", "content": "Note content" }`

## Project Structure

```
NotesApp/
├── public/
│   ├── index.html      # Frontend HTML
│   ├── styles.css      # Frontend styles
│   └── app.js          # Frontend JavaScript (API calls)
├── server.js           # Express server with Supabase
├── package.json        # Dependencies
├── .env.example        # Environment variables template
├── .gitignore          # Git ignore file
└── README.md           # This file
```

## Database Schema

**Table: `notes`**

| Column     | Type        | Description                |
|------------|-------------|----------------------------|
| id         | BIGSERIAL   | Primary key                |
| title      | VARCHAR(255)| Note title                 |
| content    | TEXT        | Note content               |
| created_at | TIMESTAMPTZ | Auto-generated timestamp   |

## Troubleshooting

### "Failed to fetch notes" error
- Check your Supabase credentials are correct
- Verify the `notes` table exists in your database
- Check Supabase dashboard for any errors

### "SUPABASE_URL must be set" error
- Make sure environment variables are set in Render
- Check for typos in variable names

### App is slow on first load (Render)
- This is normal for free tier - service spins down after inactivity
- Subsequent requests will be fast

## Future Enhancements

- Edit existing notes
- Delete notes
- Search functionality
- User authentication (Supabase Auth)
- Categories/tags
- Rich text formatting
- Note sharing
- Dark mode

## License

Free to use and modify as needed.
