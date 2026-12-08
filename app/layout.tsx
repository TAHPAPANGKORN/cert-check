import type { Metadata } from 'next';
import { Noto_Sans_Thai, Sarabun, Source_Code_Pro } from 'next/font/google';
import './globals.css';

const notoSansThai = Noto_Sans_Thai({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-sans-thai',
  display: 'swap',
});

const sarabun = Sarabun({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sarabun',
  display: 'swap',
});

const sourceCodePro = Source_Code_Pro({
  subsets: ['latin'],
  weight: ['500'],
  variable: '--font-source-code-pro',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'BUU|CWIE CertVerify — ระบบตรวจสอบเกียรติบัตรและเทียบโอนชั่วโมง (MOOC & CAT)',
  description:
    'ระบบบริหารจัดการสหกิจศึกษาและตรวจสอบเกียรติบัตร (MOOC & CAT) คณะวิทยาการสารสนเทศ มหาวิทยาลัยบูรพา',
  openGraph: {
    title: 'BUU|CWIE CertVerify',
    description:
      'ระบบบริหารจัดการสหกิจศึกษาและตรวจสอบเกียรติบัตร (MOOC & CAT) คณะวิทยาการสารสนเทศ มหาวิทยาลัยบูรพา',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BUU|CWIE CertVerify',
    description:
      'ระบบบริหารจัดการสหกิจศึกษาและตรวจสอบเกียรติบัตร (MOOC & CAT) คณะวิทยาการสารสนเทศ มหาวิทยาลัยบูรพา',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="th"
      className={`${notoSansThai.variable} ${sarabun.variable} ${sourceCodePro.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-light-background text-light-on-background font-body antialiased"
      >
        {children}
      </body>
    </html>
  );
}
