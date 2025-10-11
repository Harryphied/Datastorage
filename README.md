# Simple Notes App - Web Service

A beautiful note-taking application with a Node.js/Express backend. Notes are stored in memory on the server.

## Features

- **Create Notes**: Add notes with a title and content
- **Read Notes**: View all your notes in a clean, organized list
- **Server Storage**: Notes stored in server memory
- **Beautiful UI**: Modern gradient design with smooth animations
- **Responsive**: Works great on desktop and mobile devices
- **Timestamps**: Automatic date tracking for each note

## Tech Stack

### Frontend
- HTML5, CSS3, JavaScript (ES6+)
- Responsive design with CSS Grid and Flexbox

### Backend
- Node.js with Express.js
- In-memory storage
- RESTful API

## Local Development

### Prerequisites
- Node.js (v18 or higher)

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

3. Start the server:
```bash
npm start
```

4. Open your browser and visit: `http://localhost:3000`

## Deployment on Render

### Simple 3-Step Process:

1. **Go to [Render Dashboard](https://dashboard.render.com/)** and sign in

2. **Click "New +" → "Web Service"**

3. **Configure your service:**
   - Connect your GitHub repository (Harryphied/NotesApp)
   - **Name**: notesapp (or any name you prefer)
   - **Environment**: Node
   - **Region**: Choose closest to you
   - **Branch**: main
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free

4. **Click "Create Web Service"**

That's it! Render will automatically deploy your app and give you a URL like: `https://notesapp-xxxx.onrender.com`

### Note on Storage:
Notes are stored in server memory. They will persist during the server session but will be cleared when the server restarts. This is perfect for testing and simple use cases.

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
├── .gitignore          # Git ignore file
└── README.md           # This file
```

## Future Enhancements

- Add database for persistent storage
- User authentication
- Edit and delete notes
- Search functionality
- Categories/tags
- Rich text formatting
- Export notes
- Dark mode

## License

Free to use and modify as needed.
