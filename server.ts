import express from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Mock Brand API Integration
  app.get('/api/brands', (req, res) => {
    res.json([
      { id: '1', name: 'Zomato', logo: 'https://picsum.photos/seed/zomato/100' },
      { id: '2', name: 'Myntra', logo: 'https://picsum.photos/seed/myntra/100' },
      { id: '3', name: 'Amazon', logo: 'https://picsum.photos/seed/amazon/100' },
      { id: '4', name: 'Swiggy', logo: 'https://picsum.photos/seed/swiggy/100' },
    ]);
  });

  // Mock Razorpay Order Creation
  app.post('/api/payments/order', (req, res) => {
    const { amount, couponId } = req.body;
    res.json({
      id: `order_${Math.random().toString(36).slice(2, 11)}`,
      amount,
      currency: 'INR',
      receipt: `receipt_${couponId}`,
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
