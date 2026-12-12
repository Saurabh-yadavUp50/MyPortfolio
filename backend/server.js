import 'dotenv/config';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { getJwtSecret } from './utils/token.js';

const PORT = Number(process.env.PORT || 5000);

async function startServer() {
  try {
    getJwtSecret();
    await connectDB();
    console.log('[MongoDB] Connected successfully.');

    const app = createApp();
    app.listen(PORT, () => {
      console.log(`[Server] Running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[Startup Error]', err.message);
    process.exit(1);
  }
}

startServer();
