import crypto from 'crypto';
import { NextResponse } from 'next/server';

/**
 * Next.js App Router API Route: POST /api/midtrans-webhook
 * Verifikasi notifikasi pembayaran Midtrans dengan SHA-512 signature
 */
export async function POST(request) {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) {
    return NextResponse.json({ error: 'MIDTRANS_SERVER_KEY belum diatur.' }, { status: 500 });
  }

  try {
    const notification = await request.json();
    const { order_id, status_code, gross_amount, signature_key, transaction_status, payment_type } = notification;

    const expectedSignature = crypto
      .createHash('sha512')
      .update(`${order_id}${status_code}${gross_amount}${serverKey}`)
      .digest('hex');

    if (signature_key !== expectedSignature) {
      return NextResponse.json({ error: 'Signature Midtrans tidak valid.' }, { status: 403 });
    }

    const isPaid = transaction_status === 'settlement' || transaction_status === 'capture';
    return NextResponse.json({ received: true, order_id, payment_type, transaction_status, verified: isPaid });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
