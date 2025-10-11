const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const admin = require('firebase-admin');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configure multer for file uploads (memory storage)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB max file size
  },
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize Firebase Admin
const firebaseConfig = process.env.FIREBASE_SERVICE_ACCOUNT 
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  : {
      projectId: process.env.FIREBASE_PROJECT_ID,
    };

if (!admin.apps.length) {
  admin.initializeApp({
    credential: process.env.FIREBASE_SERVICE_ACCOUNT 
      ? admin.credential.cert(firebaseConfig)
      : admin.credential.applicationDefault(),
    projectId: firebaseConfig.projectId
  });
}

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Error: SUPABASE_URL and SUPABASE_ANON_KEY must be set');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Middleware to verify Firebase token
const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: No token provided' });
  }

  const token = authHeader.split('Bearer ')[1];

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email
    };
    next();
  } catch (error) {
    console.error('Error verifying token:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

// API Routes

// Get all notes for authenticated user
app.get('/api/notes', verifyToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('user_id', req.user.uid)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json(data || []);
  } catch (err) {
    console.error('Error fetching notes:', err);
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

// Create a new note for authenticated user
app.post('/api/notes', verifyToken, async (req, res) => {
  const { title, content } = req.body;

  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required' });
  }

  try {
    const { data, error } = await supabase
      .from('notes')
      .insert([{ 
        user_id: req.user.uid,
        title, 
        content 
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(data);
  } catch (err) {
    console.error('Error creating note:', err);
    res.status(500).json({ error: 'Failed to create note' });
  }
});

// Upload file attachment for a note
app.post('/api/notes/:noteId/attachments', verifyToken, upload.single('file'), async (req, res) => {
  const { noteId } = req.params;
  const file = req.file;

  if (!file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  try {
    // Verify the note belongs to the user
    const { data: note, error: noteError } = await supabase
      .from('notes')
      .select('id, user_id')
      .eq('id', noteId)
      .eq('user_id', req.user.uid)
      .single();

    if (noteError || !note) {
      return res.status(404).json({ error: 'Note not found or unauthorized' });
    }

    // Generate unique file path
    const fileExt = path.extname(file.originalname);
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}${fileExt}`;
    const storagePath = `${req.user.uid}/${noteId}/${fileName}`;

    // Upload file to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('note-attachments')
      .upload(storagePath, file.buffer, {
        contentType: file.mimetype,
        cacheControl: '3600',
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return res.status(500).json({ error: 'Failed to upload file' });
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('note-attachments')
      .getPublicUrl(storagePath);

    // Save attachment record to database
    const { data: attachment, error: dbError } = await supabase
      .from('attachments')
      .insert([{
        note_id: noteId,
        user_id: req.user.uid,
        file_name: file.originalname,
        file_path: publicUrl,
        file_type: file.mimetype,
        file_size: file.size,
        storage_path: storagePath
      }])
      .select()
      .single();

    if (dbError) {
      // If database insert fails, delete the uploaded file
      await supabase.storage.from('note-attachments').remove([storagePath]);
      throw dbError;
    }

    res.status(201).json(attachment);
  } catch (err) {
    console.error('Error uploading file:', err);
    res.status(500).json({ error: 'Failed to upload file' });
  }
});

// Get all attachments for a note
app.get('/api/notes/:noteId/attachments', verifyToken, async (req, res) => {
  const { noteId } = req.params;

  try {
    const { data, error } = await supabase
      .from('attachments')
      .select('*')
      .eq('note_id', noteId)
      .eq('user_id', req.user.uid)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json(data || []);
  } catch (err) {
    console.error('Error fetching attachments:', err);
    res.status(500).json({ error: 'Failed to fetch attachments' });
  }
});

// Delete an attachment
app.delete('/api/attachments/:attachmentId', verifyToken, async (req, res) => {
  const { attachmentId } = req.params;

  try {
    // Get attachment info
    const { data: attachment, error: fetchError } = await supabase
      .from('attachments')
      .select('*')
      .eq('id', attachmentId)
      .eq('user_id', req.user.uid)
      .single();

    if (fetchError || !attachment) {
      return res.status(404).json({ error: 'Attachment not found' });
    }

    // Delete from storage
    const { error: storageError } = await supabase.storage
      .from('note-attachments')
      .remove([attachment.storage_path]);

    if (storageError) {
      console.error('Storage delete error:', storageError);
    }

    // Delete from database
    const { error: dbError } = await supabase
      .from('attachments')
      .delete()
      .eq('id', attachmentId)
      .eq('user_id', req.user.uid);

    if (dbError) throw dbError;

    res.json({ message: 'Attachment deleted successfully' });
  } catch (err) {
    console.error('Error deleting attachment:', err);
    res.status(500).json({ error: 'Failed to delete attachment' });
  }
});

// Create Dodo Payments checkout session
app.post('/api/create-checkout', verifyToken, async (req, res) => {
  try {
    const user = req.user;

    // Call Dodo Payments API to create checkout session
    const response = await fetch('https://test.dodopayments.com/checkouts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.DODO_PAYMENTS_API_KEY}`
      },
      body: JSON.stringify({
        // Product from Dodo Payments dashboard
        product_cart: [
          {
            product_id: process.env.DODO_PRODUCT_ID,
            quantity: 1
          }
        ],
        
        // Pre-fill customer information
        customer: {
          email: user.email,
          name: user.email.split('@')[0] // Use email prefix as name
        },
        
        // Redirect URLs
        return_url: process.env.APP_URL || 'https://notesapp-1tkn.onrender.com',
        
        // Custom metadata for tracking
        metadata: {
          user_id: user.uid,
          user_email: user.email,
          timestamp: new Date().toISOString()
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Dodo Payments API Error:', errorData);
      throw new Error(`Dodo Payments API error: ${response.status}`);
    }

    const session = await response.json();
    
    console.log('Checkout session created:', {
      session_id: session.session_id,
      user: user.email
    });
    
    // Return the checkout URL to redirect user
    res.json({
      checkout_url: session.checkout_url,
      session_id: session.session_id
    });

  } catch (error) {
    console.error('Error creating checkout session:', error);
    res.status(500).json({ 
      error: 'Failed to create checkout session',
      message: error.message 
    });
  }
});

// Health check endpoint (no auth required)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Firebase config endpoint (public - provides client-side config)
app.get('/api/firebase-config', (req, res) => {
  const config = {
    apiKey: process.env.FIREBASE_API_KEY,
    authDomain: process.env.FIREBASE_AUTH_DOMAIN,
    projectId: process.env.FIREBASE_PROJECT_ID
  };

  // Check if required config is present
  const missingKeys = Object.entries(config)
    .filter(([key, value]) => !value)
    .map(([key]) => key);

  if (missingKeys.length > 0) {
    return res.status(500).json({ 
      error: 'Firebase configuration incomplete',
      missing: missingKeys 
    });
  }

  res.json(config);
});

// Serve frontend for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT}`);
});
