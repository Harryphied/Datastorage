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
                this.initializePremiumButton();
                this.loadNotes();
                this.updateUserInfo(user);
            } else {
                // Redirect to login
                window.location.href = '/auth.html';
            }
        });
    }

    // Initialize premium upgrade button
    initializePremiumButton() {
        const premiumBtn = document.getElementById('upgradeToPremiumBtn');
        if (premiumBtn) {
            premiumBtn.addEventListener('click', () => this.handlePremiumUpgrade());
        }
    }

    // Handle premium upgrade
    async handlePremiumUpgrade() {
        const premiumBtn = document.getElementById('upgradeToPremiumBtn');
        const originalText = premiumBtn.innerHTML;
        
        try {
            // Disable button and show loading
            premiumBtn.disabled = true;
            premiumBtn.innerHTML = '<span class="loading-spinner"></span> Processing...';

            // Call backend to create checkout session
            const response = await fetch('/api/create-checkout', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.authToken}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.status === 401) {
                // Token expired, refresh it
                this.authToken = await this.currentUser.getIdToken(true);
                return this.handlePremiumUpgrade();
            }

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to create checkout session');
            }

            const data = await response.json();
            
            // Redirect to Dodo Payments checkout
            console.log('Redirecting to checkout:', data.checkout_url);
            window.location.href = data.checkout_url;

        } catch (error) {
            console.error('Premium upgrade error:', error);
            alert('Failed to start checkout: ' + error.message);
            
            // Restore button
            premiumBtn.disabled = false;
            premiumBtn.innerHTML = originalText;
        }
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
        card.setAttribute('data-note-id', note.id);
        card.innerHTML = `
            <div class="note-card-header">
                <h3 class="note-title">${this.escapeHtml(note.title)}</h3>
                <span class="note-date">${this.formatDate(note.created_at)}</span>
            </div>
            <p class="note-content">${this.escapeHtml(note.content)}</p>
            <div class="attachments-section">
                <div class="attachments-header">
                    <div class="attachments-title">
                        📎 Attachments
                    </div>
                    <button class="upload-btn" data-note-id="${note.id}">
                        📤 Upload
                    </button>
                    <input type="file" class="file-input" data-note-id="${note.id}" 
                           accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt,.zip,.rar">
                </div>
                <div class="attachments-list" data-note-id="${note.id}">
                    <div class="loading-attachments">Loading attachments...</div>
                </div>
            </div>
        `;

        // Add event listeners
        const uploadBtn = card.querySelector('.upload-btn');
        const fileInput = card.querySelector('.file-input');

        uploadBtn.addEventListener('click', () => {
            fileInput.click();
        });

        fileInput.addEventListener('change', async (e) => {
            if (e.target.files.length > 0) {
                await this.uploadFile(note.id, e.target.files[0], uploadBtn);
                e.target.value = ''; // Reset input
            }
        });

        // Load attachments for this note
        this.loadAttachments(note.id);

        return card;
    }

    // Upload a file
    async uploadFile(noteId, file, button) {
        const formData = new FormData();
        formData.append('file', file);

        const originalText = button.innerHTML;
        button.innerHTML = '<span class="loading-spinner"></span> Uploading...';
        button.disabled = true;

        try {
            const response = await fetch(`/api/notes/${noteId}/attachments`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.authToken}`
                },
                body: formData
            });

            if (response.status === 401) {
                this.authToken = await this.currentUser.getIdToken(true);
                return this.uploadFile(noteId, file, button);
            }

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Upload failed');
            }

            // Reload attachments for this note
            await this.loadAttachments(noteId);

            // Show success
            button.innerHTML = '✓ Uploaded!';
            setTimeout(() => {
                button.innerHTML = originalText;
                button.disabled = false;
            }, 2000);

        } catch (error) {
            console.error('Upload error:', error);
            alert('Failed to upload file: ' + error.message);
            button.innerHTML = originalText;
            button.disabled = false;
        }
    }

    // Load attachments for a note
    async loadAttachments(noteId) {
        try {
            const response = await fetch(`/api/notes/${noteId}/attachments`, {
                headers: {
                    'Authorization': `Bearer ${this.authToken}`
                }
            });

            if (response.status === 401) {
                this.authToken = await this.currentUser.getIdToken(true);
                return this.loadAttachments(noteId);
            }

            if (!response.ok) {
                throw new Error('Failed to load attachments');
            }

            const attachments = await response.json();
            this.renderAttachments(noteId, attachments);

        } catch (error) {
            console.error('Error loading attachments:', error);
            const container = document.querySelector(`.attachments-list[data-note-id="${noteId}"]`);
            if (container) {
                container.innerHTML = '<div style="color: #999; font-size: 0.9rem;">No attachments</div>';
            }
        }
    }

    // Render attachments in the UI
    renderAttachments(noteId, attachments) {
        const container = document.querySelector(`.attachments-list[data-note-id="${noteId}"]`);
        if (!container) return;

        if (attachments.length === 0) {
            container.innerHTML = '<div style="color: #999; font-size: 0.9rem;">No attachments yet</div>';
            return;
        }

        container.innerHTML = '';

        attachments.forEach(attachment => {
            const item = this.createAttachmentElement(attachment);
            container.appendChild(item);
        });
    }

    // Create attachment element
    createAttachmentElement(attachment) {
        const div = document.createElement('div');
        div.className = 'attachment-item';
        
        const icon = this.getFileIcon(attachment.file_type);
        const size = this.formatFileSize(attachment.file_size);
        
        // Check if it's an image
        const isImage = attachment.file_type.startsWith('image/');
        
        if (isImage) {
            div.innerHTML = `
                <a href="${attachment.file_path}" target="_blank" style="text-decoration: none;">
                    <img src="${attachment.file_path}" alt="${this.escapeHtml(attachment.file_name)}" 
                         class="attachment-preview">
                </a>
                <button class="delete-attachment" data-id="${attachment.id}" title="Delete attachment">
                    ×
                </button>
            `;
        } else {
            div.innerHTML = `
                <a href="${attachment.file_path}" target="_blank" class="attachment-link">
                    <span class="attachment-icon">${icon}</span>
                    <div class="attachment-info">
                        <div class="attachment-name" title="${this.escapeHtml(attachment.file_name)}">
                            ${this.escapeHtml(attachment.file_name)}
                        </div>
                        <div class="attachment-size">${size}</div>
                    </div>
                </a>
                <button class="delete-attachment" data-id="${attachment.id}" title="Delete attachment">
                    ×
                </button>
            `;
        }

        // Add delete handler
        const deleteBtn = div.querySelector('.delete-attachment');
        deleteBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            if (confirm('Delete this attachment?')) {
                await this.deleteAttachment(attachment.id, attachment.note_id);
            }
        });

        return div;
    }

    // Delete an attachment
    async deleteAttachment(attachmentId, noteId) {
        try {
            const response = await fetch(`/api/attachments/${attachmentId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${this.authToken}`
                }
            });

            if (response.status === 401) {
                this.authToken = await this.currentUser.getIdToken(true);
                return this.deleteAttachment(attachmentId, noteId);
            }

            if (!response.ok) {
                throw new Error('Failed to delete attachment');
            }

            // Reload attachments
            await this.loadAttachments(noteId);

        } catch (error) {
            console.error('Error deleting attachment:', error);
            alert('Failed to delete attachment');
        }
    }

    // Get file icon based on file type
    getFileIcon(mimeType) {
        if (mimeType.startsWith('image/')) return '🖼️';
        if (mimeType.startsWith('video/')) return '🎥';
        if (mimeType.startsWith('audio/')) return '🎵';
        if (mimeType.includes('pdf')) return '📄';
        if (mimeType.includes('word') || mimeType.includes('document')) return '📝';
        if (mimeType.includes('sheet') || mimeType.includes('excel')) return '📊';
        if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return '📽️';
        if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('archive')) return '📦';
        if (mimeType.includes('text')) return '📃';
        return '📎';
    }

    // Format file size
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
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
