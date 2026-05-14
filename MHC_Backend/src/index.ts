import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import dashboardRoutes from './routes/dashboard';
import patientRoutes from './routes/patients';
import labRoutes from './routes/lab';
import testRoutes from './routes/tests';
import executiveRoutes from './routes/executive';
import consultationRoutes from './routes/consultation';
import nonExecutiveRoutes from './routes/nonExecutive';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/lab', labRoutes);
app.use('/api/tests', testRoutes);
app.use('/api/executive', executiveRoutes);
app.use('/api/consultation', consultationRoutes);
app.use('/api/non-executive', nonExecutiveRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`MHC Backend running on port ${PORT}`);
});
