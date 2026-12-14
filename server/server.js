import 'dotenv/config';
import app from './src/app.js';
import { connectDB, isDbConnected } from './src/config/db.js';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      const mode = isDbConnected() ? 'mongodb' : 'in-memory';
      console.log(`Server running on http://localhost:${PORT} (${mode} mode)`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
