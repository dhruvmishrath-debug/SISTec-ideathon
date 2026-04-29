import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let handlerModule = null;

// Lazy load the handler
async function getHandler() {
  if (!handlerModule) {
    try {
      const handlerPath = path.join(__dirname, '..', 'dist', 'server', 'assets', 'worker-entry-Dt6DkJ8A.js');
      handlerModule = await import('file://' + handlerPath);
    } catch (err) {
      console.error('Failed to load handler:', err);
      throw err;
    }
  }
  return handlerModule;
}

export default async function handler(req, res) {
  try {
    const mod = await getHandler();
    const workerEntry = mod.default || mod.workerEntry;
    
    if (!workerEntry || !workerEntry.fetch) {
      throw new Error('Worker entry does not have fetch method');
    }

    // Create a Web Request from the Node request
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const webRequest = new Request(url.toString(), {
      method: req.method,
      headers: new Headers(req.headers),
      body: req.method !== 'GET' && req.method !== 'HEAD' 
        ? req 
        : null,
    });

    // Get the response
    const webResponse = await workerEntry.fetch(webRequest);
    
    // Send back the response
    res.statusCode = webResponse.status;
    for (const [name, value] of webResponse.headers) {
      res.setHeader(name, value);
    }

    const buffer = await webResponse.arrayBuffer();
    res.end(Buffer.from(buffer));
  } catch (error) {
    console.error('API handler error:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ 
      error: 'Internal Server Error',
      message: error.message 
    }));
  }
}

