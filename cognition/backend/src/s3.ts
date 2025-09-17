import { Router } from 'express';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export const s3Router = Router();

const s3 = new S3Client({
  region: process.env.S3_REGION || 'auto',
  endpoint: process.env.S3_ENDPOINT, // e.g., https://<accountid>.r2.cloudflarestorage.com
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || ''
  }
});

s3Router.get('/presign', async (req, res) => {
  try {
    const type = (req.query.type as string) || 'image';
    const ext = type === 'report' ? 'pdf' : 'jpg';
    const key = `${type}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const bucket = process.env.S3_BUCKET || '';
    const contentType = type === 'report' ? 'application/pdf' : 'image/jpeg';

    const cmd = new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: contentType });
    const url = await getSignedUrl(s3, cmd, { expiresIn: 60 * 5 });
    res.json({ url, key, bucket });
  } catch (e) {
    res.status(500).json({ error: 'presign_failed' });
  }
});


