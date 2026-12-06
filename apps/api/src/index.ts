import app from './app';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT || process.env.API_PORT || 4011;

app.listen(PORT, () => {
  console.log(`🚀 TripSphere API is running on http://localhost:${PORT}`);
});