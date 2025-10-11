// Note App - Main JavaScript File with Firebase Authentication

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js';
import { getAuth, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js';

// Fetch Firebase configuration from server and initialize
let auth;

async function initializeFirebase() {
    try {
        const response = await fetch('/api/firebase-config');
        if (!response.ok) {
            throw new Error('Failed to load Firebase configuration');
        }
        
        const firebaseConfig = await response.json();
        
        // Initialize Firebase
        const app = initializeApp(firebaseConfig);
        auth = getAuth(app);
        
        return auth;
    } catch (error) {
        console.error('Error initializing Firebase:', error);
        alert('Failed to initialize authentication. Please check server configuration and refresh the page.');
        throw error;
    }
}

class NoteApp {
    constructor() {
        this.notes = [];
        this.apiUrl = '/api/notes';
        this.currentUser = null;
        this.authToken = null;
        
        // Initialize Firebase first, then check authentication
        this.init();
    }

    // Initialize Firebase and authentication
    async init() {
        try {
            await initializeFirebase();
            this.initAuth();
        } catch (error) {
            console.error('Failed to initialize app:', error);
        }
    }

    // Initialize authentication
    initAuth() {
        onAuthStateChanged(auth, async (user) => {
            if (user) {
                this.currentUser = user;
                this.authToken = await user.getIdToken();
                this.showApp();
                this.initializeEventListeners();
                this.loadNotes();
                this.updateUserInfo(user);
            } else {
                // Redirect to login
                window.location.href = '/auth.html';
            }
        });
    }

    // Show the app interface
    showApp() {
        document.body.style.display = 'block';
    }

    // Update user info in header
    updateUserInfo(user) {
        const userInfoEl = document.getElementById('userInfo');
        if (userInfoEl) {
            userInfoEl.innerHTML = `
                <div class="user-profile">
                    <img src="${user.photoURL || 'https://via.placeholder.com/40'}" alt="${user.displayName}" class="user-avatar">
                    <span class="user-name">${user.displayName || user.email}</span>
                    <button id="logoutBtn" class="logout-btn">Logout</button>
                </div>
            `;
            
            document.getElementById('logoutBtn').addEventListener('click', () => this.logout());
        }
    }

    // Logout
    async logout() {
        try {
            await signOut(auth);
            localStorage.removeItem('authToken');
            window.location.href = '/auth.html';
        } catch (error) {
            console.error('Error signing out:', error);
        }
    }

    // Load notes from backend
    async loadNotes() {
        try {
            const response = await fetch(this.apiUrl, {
                headers: {
                    'Authorization': `Bearer ${this.authToken}`
                }
            });
            
            if (response.status === 401) {
                // Token expired, refresh it
                this.authToken = await this.currentUser.getIdToken(true);
                return this.loadNotes();
            }
            
            if (!response.ok) {
                throw new Error('Failed to fetch notes');
            }
            
            this.notes = await response.json();
            this.renderNotes();
        } catch (err) {
            console.error('Error loading notes:', err);
            this.showError('Failed to load notes. Please refresh the page.');
        }
    }

    // Initialize event listeners
    initializeEventListeners() {
        const form = document.getElementById('noteForm');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.createNote();
        });
    }

    // Create a new note
    async createNote() {
        const titleInput = document.getElementById('noteTitle');
        const contentInput = document.getElementById('noteContent');

        const title = titleInput.value.trim();
        const content = contentInput.value.trim();

        if (title && content) {
            try {
                const response = await fetch(this.apiUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${this.authToken}`
                    },
                    body: JSON.stringify({ title, content })
                });

                if (response.status === 401) {
                    // Token expired, refresh it
                    this.authToken = await this.currentUser.getIdToken(true);
                    return this.createNote();
                }

                if (!response.ok) {
                    throw new Error('Failed to create note');
                }

                const newNote = await response.json();
                
                // Add to beginning of array
                this.notes.unshift(newNote);
                this.renderNotes();

                // Clear form
                titleInput.value = '';
                contentInput.value = '';
                titleInput.focus();

                // Show success feedback
                this.showSuccessMessage();
            } catch (err) {
                console.error('Error creating note:', err);
                this.showError('Failed to create note. Please try again.');
            }
        }
    }

    // Show success message
    showSuccessMessage() {
        const button = document.querySelector('.btn-primary');
        const originalText = button.innerHTML;
        button.innerHTML = '<span>✓ Note Added!</span>';
        button.style.background = 'linear-gradient(135deg, #34c759 0%, #28a745 100%)';

        setTimeout(() => {
            button.innerHTML = originalText;
            button.style.background = '';
        }, 2000);
    }

    // Show error message
    showError(message) {
        const notesList = document.getElementById('notesList');
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.cssText = 'background: #ff3b30; color: white; padding: 1rem; border-radius: 8px; margin-bottom: 1rem;';
        errorDiv.textContent = message;
        notesList.prepend(errorDiv);

        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }

    // Format date for display
    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            const hours = date.getHours().toString().padStart(2, '0');
            const minutes = date.getMinutes().toString().padStart(2, '0');
            return `Today at ${hours}:${minutes}`;
        } else if (diffDays === 1) {
            return 'Yesterday';
        } else if (diffDays < 7) {
            return `${diffDays} days ago`;
        } else {
            return date.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric', 
                year: 'numeric' 
            });
        }
    }

    // Render all notes
    renderNotes() {
        const notesList = document.getElementById('notesList');
        const noteCount = document.getElementById('noteCount');

        // Update count
        const count = this.notes.length;
        noteCount.textContent = `${count} ${count === 1 ? 'note' : 'notes'}`;

        // Clear existing notes
        notesList.innerHTML = '';

        if (this.notes.length === 0) {
            notesList.innerHTML = `
                <div class="empty-state">
                    <p>No notes yet. Create your first note above!</p>
                </div>
            `;
            return;
        }

        // Render each note
        this.notes.forEach(note => {
            const noteCard = this.createNoteCard(note);
            notesList.appendChild(noteCard);
        });
    }

    // Create a note card element
    createNoteCard(note) {
        const card = document.createElement('div');
        card.className = 'note-card';
        card.innerHTML = `
            <div class="note-card-header">
                <h3 class="note-title">${this.escapeHtml(note.title)}</h3>
                <span class="note-date">${this.formatDate(note.created_at)}</span>
            </div>
            <p class="note-content">${this.escapeHtml(note.content)}</p>
        `;
        return card;
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    document.body.style.display = 'none'; // Hide until auth check
    new NoteApp();
});
