import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- ONEDRIVE GRAPH API PLACEHOLDERS ---

  // TODO: Register an application in Azure Active Directory (Microsoft Entra ID)
  // Configure Redirect URI to match MS_REDIRECT_URI (e.g. http://localhost:3000/api/onedrive/callback)
  // Required permissions (Delegated): Files.ReadWrite, User.Read
  
  app.get('/api/onedrive/auth', (req, res) => {
    // Implement OAuth 2.0 Authorization Code Flow
    res.json({ message: "OAuth authorization redirect placeholder", authUrl: "https://login.microsoftonline.com/..." });
  });

  app.get('/api/onedrive/callback', (req, res) => {
    // 1. Receive authorization code
    // 2. Exchange for token
    res.json({ message: "OAuth callback placeholder" });
  });

  app.post('/api/onedrive/upload', (req, res) => {
    res.json({ 
      success: true, 
      fileId: `graph-mock-${Date.now()}`, 
      fileName: 'uploaded-via-graph.ext' 
    });
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('/*splat', (req, res) => {
      res.sendFile(path.join(__dirname, '../dist/index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
