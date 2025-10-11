# Simple Notes App - Full Stack Version

A beautiful note-taking application with a Node.js/Express backend and PostgreSQL database. Notes are stored on the server and sync across all devices.

## Features

- **Create Notes**: Add notes with a title and content
- **Read Notes**: View all your notes in a clean, organized list
- **Server Storage**: Notes stored in PostgreSQL database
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
- PostgreSQL database
- RESTful API

## Local Development

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Harryphied/NotesApp.git
cd NotesApp
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file:
```bash
cp .env.example .env
```

4. Update the `.env` file with your database credentials:
```
PORT=3000
DATABASE_URL=postgresql://username:password@localhost:5432/notesapp
NODE_ENV=development
```

5. Create the database:
```bash
createdb notesapp
```

6. Start the server:
```bash
npm start
```

7. Open your browser and visit: `http://localhost:3000`

## Deployment on Render

### Step 1: Push to GitHub
Make sure your code is pushed to GitHub:
```bash
git add .
git commit -m "Convert to full-stack app"
git push origin main
```

### Step 2: Create PostgreSQL Database on Render

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **"New +"** → **"PostgreSQL"**
3. Configure:
   - **Name**: notesapp-db
   - **Database**: notesapp
   - **User**: (auto-generated)
   - **Region**: Choose closest to you
   - **Plan**: Free
4. Click **"Create Database"**
5. Copy the **Internal Database URL** (you'll need this)

### Step 3: Deploy Web Service

1. In Render Dashboard, click **"New +"** → **"Web Service"**
2. Connect your GitHub repository (Harryphied/NotesApp)
3. Configure:
   - **Name**: notesapp (or any name you prefer)
   - **Environment**: Node
   - **Region**: Same as your database
   - **Branch**: main
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free

4. Add Environment Variables:
   - Click **"Advanced"**
   - Add environment variable:
     - **Key**: `DATABASE_URL`
     - **Value**: (paste the Internal Database URL from Step 2)
   - Add another:
     - **Key**: `NODE_ENV`
     - **Value**: `production`

5. Click **"Create Web Service"**

### Step 4: Wait for Deployment
Render will automatically:
- Install dependencies
- Start your server
- Create the database table
- Give you a URL like: `https://notesapp-xxxx.onrender.com`

That's it! Your app is live! 🎉

## API Endpoints

- `GET /api/notes` - Get all notes
- `POST /api/notes` - Create a new note
  - Body: `{ "title": "Note Title", "content": "Note content" }`

## Project Structure

```
NotesApp/
├── public/
│   ├── index.html      # Frontend HTML
│   ├── styles.css      # Frontend styles
│   └── app.js          # Frontend JavaScript
├── server.js           # Express server & API
├── package.json        # Dependencies
├── .env.example        # Environment variables template
├── .gitignore          # Git ignore file
└── README.md           # This file
```

## Future Enhancements

- User authentication
- Edit and delete notes
- Search functionality
- Categories/tags
- Rich text formatting
- Export notes
- Dark mode

## License

Free to use and modify as needed.
