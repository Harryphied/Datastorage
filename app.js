// Note App - Main JavaScript File

class NoteApp {
    constructor() {
        this.notes = this.loadNotes();
        this.initializeEventListeners();
        this.renderNotes();
    }

    // Load notes from localStorage
    loadNotes() {
        const notesData = localStorage.getItem('notes');
        return notesData ? JSON.parse(notesData) : [];
    }

    // Save notes to localStorage
    saveNotes() {
        localStorage.setItem('notes', JSON.stringify(this.notes));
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
    createNote() {
        const titleInput = document.getElementById('noteTitle');
        const contentInput = document.getElementById('noteContent');

        const title = titleInput.value.trim();
        const content = contentInput.value.trim();

        if (title && content) {
            const note = {
                id: Date.now(),
                title: title,
                content: content,
                createdAt: new Date().toISOString()
            };

            this.notes.unshift(note); // Add to beginning of array
            this.saveNotes();
            this.renderNotes();

            // Clear form
            titleInput.value = '';
            contentInput.value = '';
            titleInput.focus();

            // Show success feedback
            this.showSuccessMessage();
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
                <span class="note-date">${this.formatDate(note.createdAt)}</span>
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
    new NoteApp();
});
