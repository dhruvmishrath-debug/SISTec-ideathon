import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let workerEntry = null;

// Lazy load the handler
async function getHandler() {
  if (!workerEntry) {
    try {
      const handlerPath = path.join(__dirname, '..', 'dist', 'server', 'index.js');
      const module = await import('file://' + handlerPath);
      workerEntry = module.default;
      
      if (!workerEntry) {
        throw new Error('No default export found in server entry');
      }
    } catch (err) {
      console.error('Failed to load handler:', err);
      throw err;
    }
  }
  return workerEntry;
}

export default async function handler(req, res) {
  try {
    const handler = await getHandler();
    
    if (typeof handler.fetch !== 'function') {
      throw new Error(`Handler does not have fetch method. Got: ${typeof handler.fetch}`);
    }

    // Create a Web Request from the Node request
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    
    // Collect request body if present
    let body = null;
    if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS') {
      body = await new Promise((resolve, reject) => {
        let data = '';
        req.on('data', chunk => {
          data += chunk.toString();
        });
        req.on('end', () => resolve(data));
        req.on('error', reject);
      });
    }

    const webRequest = new Request(url.toString(), {
      method: req.method,
      headers: new Headers(req.headers),
      body: body,
    });

    // Get the response
    const webResponse = await handler.fetch(webRequest);
    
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
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }));
  }
}


