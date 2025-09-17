import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { Pool } from 'pg';
import { z } from 'zod';
import { s3Router } from './s3.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*'}));
app.use(express.json({ limit: '10mb' }));

// Postgres pool
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

app.get('/health', (_req, res) => res.json({ ok: true }));

// Auth: OTP stubs (integrate Twilio Verify later)
app.post('/auth/request-otp', async (req, res) => {
  const body = z.object({ phone: z.string().min(8).max(20) }).safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: 'Invalid phone' });
  // TODO: integrate Twilio Verify; here we echo success
  return res.json({ success: true });
});

app.post('/auth/verify-otp', async (req, res) => {
  const body = z.object({ phone: z.string(), code: z.string() }).safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: 'Invalid input' });
  // TODO: verify code; issue JWT
  return res.json({ token: 'stub.jwt.token', user: { phone: body.data.phone } });
});

// Slots (simple static demo; replace with DB-driven)
app.get('/slots', async (req, res) => {
  return res.json({ slots: ['09:00', '11:00', '14:00', '16:00'] });
});

// Bookings
app.post('/bookings', async (req, res) => {
  const body = z.object({ date: z.string(), time_slot: z.string(), crop: z.string().optional(), location_text: z.string().optional() }).safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: 'Invalid input' });
  const { date, time_slot, crop, location_text } = body.data;
  const { rows } = await pool.query(
    'insert into bookings(date, time_slot, status, crop, location_text) values($1,$2,$3,$4,$5) returning id',
    [date, time_slot, 'booked', crop || null, location_text || null]
  );
  return res.json({ id: rows[0].id });
});

// Reports (list by user stub)
app.get('/reports', async (_req, res) => {
  const { rows } = await pool.query('select id, file_url, summary, status, created_at from reports order by created_at desc limit 20');
  return res.json({ reports: rows });
});

// Experts
app.get('/experts', async (_req, res) => {
  const { rows } = await pool.query('select id, name, specialty, phone, whatsapp, region from experts where active = true order by id asc');
  return res.json({ experts: rows });
});

// S3 presign upload
app.use('/uploads', s3Router);

const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log(`API listening on :${port}`);
});


