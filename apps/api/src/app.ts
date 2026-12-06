import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import authRoutes from './routes/auth.routes';
import propertyRoutes from './routes/property.routes';
import roomRoutes from './routes/room.routes';
import searchRoutes from './routes/search.routes';
import bookingRoutes from './routes/booking.routes';
import paymentRoutes from './routes/payment.routes';
import cancellationRoutes from './routes/cancellation.routes';

const app = express();

// Security & Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/properties', propertyRoutes);
app.use('/api/v1/properties/:propertyId/rooms', roomRoutes);
app.use('/api/v1/search', searchRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/reservations', cancellationRoutes);

// Health Check Endpoints
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', message: 'TripSphere API is running' });
});

app.get('/ready', (req, res) => {
  // Baad mein hum yahan database connection check karenge
  res.status(200).json({ status: 'READY' });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

export default app;