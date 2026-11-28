import nodemailer from 'nodemailer';
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { runSingleQuery, runWriteQuery } from '@/lib/neo4j';
import { hashForLookup } from '@/lib/security/dbEncryption';
import { getRateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (typeof email !== "string" || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // Rate limit: 3 requests per 15 minutes per IP
    const ip = req.headers.get('x-forwarded-for') || 'anon';
    const rl = getRateLimit(`forgot-${ip}`, 3, 15 * 60 * 1000);
    if (!rl.success) {
      return NextResponse.json({ error: 'Too many attempts. Please wait 15 minutes.' }, { status: 429 });
    }

    const { SMTP_URL, MAIL_FROM, NEXTAUTH_URL, NEXTAUTH_SECRET } = process.env;
    if (!SMTP_URL || !MAIL_FROM || !NEXTAUTH_URL || !NEXTAUTH_SECRET) {
      return NextResponse.json({ error: 'Email recovery unavailable' }, { status: 503 });
    }
    const url = new URL('/reset-password', NEXTAUTH_URL);
    if (url.protocol !== 'https:') {
      return NextResponse.json({ error: 'Email recovery unavailable' }, { status: 503 });
    }
    const acknowledgement = { success: true, message: 'If eligible, check your inbox.' };
    const emailHash = hashForLookup(email);

    // Check if user exists and is verified
    const user = await runSingleQuery<{ id: string; name: string }>(
      'MATCH (u:User {emailHash: $emailHash, verified: true}) RETURN u.id AS id, u.name AS name',
      { emailHash }
    );

    if (!user) {
      // Don't reveal whether email exists — always show success
      return NextResponse.json(acknowledgement);
    }

    // Generate crypto-secure reset token
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHmac('sha256', NEXTAUTH_SECRET)
      .update(rawToken)
      .digest('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString(); // 15 min

    // Store hashed token on user node
    await runWriteQuery(
      `MATCH (u:User {id: $userId})
       SET u.resetTokenHash = $tokenHash,
           u.resetTokenExpiry = datetime($expiresAt)`,
      { userId: user.id, tokenHash, expiresAt }
    );

    url.searchParams.set('token', rawToken);
    url.searchParams.set('email', email);
    try {
      await nodemailer.createTransport(SMTP_URL).sendMail({
        from: MAIL_FROM, to: {name: '', address: email},
        subject: 'Reset your Vertex password',
        text: 'This link expires in 15 minutes. ' + url.toString(),
      });
    } catch {
      console.error('Password recovery email delivery failed');
    }
    return NextResponse.json(acknowledgement);
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
