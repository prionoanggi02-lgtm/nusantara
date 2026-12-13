import { NextResponse } from 'next/server';

/**
 * Next.js App Router API Route: POST /api/create-transaction
 * Membuat Snap Token Midtrans khusus Virtual Account & QRIS
 */
export async function POST(request) {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) {
    return NextResponse.json(
      { error: 'MIDTRANS_SERVER_KEY belum diatur di Environment Variables (.env.local / Vercel).' },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const { orderId, grossAmount, customerName, customerEmail, customerPhone, itemName, preferredMethod } = body || {};

    const amount = Math.round(Number(grossAmount) || 0);
    if (!orderId || amount < 1000) {
      return NextResponse.json(
        { error: 'orderId dan grossAmount (minimal Rp 1.000) wajib diisi.' },
        { status: 400 }
      );
    }

    const methodMap = {
      bca: ['bca_va'],
      mandiri: ['echannel'],
      cimb: ['cimb_va'],
      bri: ['bri_va'],
      qris: ['qris'],
    };
    const enabledPayments =
      methodMap[String(preferredMethod || '').toLowerCase()] || ['bca_va', 'echannel', 'cimb_va', 'bri_va', 'qris'];

    const isProduction = String(process.env.MIDTRANS_IS_PRODUCTION || 'false').toLowerCase() === 'true';
    const snapUrl = isProduction
      ? 'https://app.midtrans.com/snap/v1/transactions'
      : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

    const authHeader = 'Basic ' + Buffer.from(`${serverKey}:`).toString('base64');

    const payload = {
      transaction_details: {
        order_id: `${orderId}-${Date.now().toString().slice(-4)}`,
        gross_amount: amount,
      },
      item_details: [
        {
          id: orderId,
          price: amount,
          quantity: 1,
          name: String(itemName || 'Layanan Nusantara Travel & Rent Car').slice(0, 50),
        },
      ],
      customer_details: {
        first_name: String(customerName || 'Pelanggan Nusantara').slice(0, 50),
        email: customerEmail && customerEmail.includes('@') ? customerEmail : 'customer@nusantaratravel.co.id',
        phone: String(customerPhone || '081234567890'),
      },
      enabled_payments: enabledPayments,
    };

    const midtransRes = await fetch(snapUrl, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body: JSON.stringify(payload),
    });

    const data = await midtransRes.json();
    if (!midtransRes.ok || !data.token) {
      return NextResponse.json({ error: 'Gagal membuat transaksi Midtrans.', detail: data }, { status: 502 });
    }

    return NextResponse.json({
      token: data.token,
      redirect_url: data.redirect_url,
      mode: isProduction ? 'production' : 'sandbox',
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
