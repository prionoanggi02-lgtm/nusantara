import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

export const metadata = {
  title: 'Nusantara Travel & Rent Car | Travel Shuttle Executive & Rental Mobil',
  description:
    'Sistem informasi pemesanan tiket travel shuttle executive (Jakarta, Bekasi, Cirebon, Kuningan) dan rental mobil resmi PT Nusantara Travel & Rent Car.',
  icons: {
    icon: '/images/logo.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className={`${plusJakartaSans.className} bg-slate-50 text-slate-800 antialiased`}>
        {children}
      </body>
    </html>
  );
}
