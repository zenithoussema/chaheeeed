import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import "./globals.css";

const cairo = localFont({
  src: "./fonts/Cairo-Variable.ttf",
  weight: "200 1000",
  style: "normal",
  display: "swap",
  variable: "--font-cairo",
  fallback: ["Segoe UI", "Arial", "sans-serif"],
});

const playfair = localFont({
  src: [
    {
      path: "./fonts/PlayfairDisplay-Variable.ttf",
      weight: "400 900",
      style: "normal",
    },
    {
      path: "./fonts/PlayfairDisplay-Italic-Variable.ttf",
      weight: "400 900",
      style: "italic",
    },
  ],
  display: "swap",
  variable: "--font-playfair",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

function metadataBase(): URL {
  try {
    return new URL(
      process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000"
    );
  } catch {
    return new URL("http://localhost:3000");
  }
}

export const metadata: Metadata = {
  metadataBase: metadataBase(),
  title: {
    default: "A Little About You ♡",
    template: "%s · A Little About You",
  },
  description:
    "لأن التفاصيل الصغيرة تستحق أن تُعرف. رحلة هادئة من ٢٥ سؤالاً للتعرّف على شخص أكثر.",
  applicationName: "A Little About You ♡",
  authors: [{ name: "A Little About You" }],
  keywords: ["أسئلة", "شخصية", "ذكريات", "يوميات", "A Little About You"],
  openGraph: {
    title: "A Little About You ♡",
    description: "لأن التفاصيل الصغيرة تستحق أن تُعرف.",
    type: "website",
    locale: "ar_SA",
    siteName: "A Little About You ♡",
  },
  robots: {
    index: true,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F5EDE8",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${playfair.variable}`}>
      <body className="min-h-screen font-sans text-ink antialiased">
        <a
          href="#main"
          className="fixed right-4 top-4 z-[100] -translate-y-24 rounded-full bg-rosewood px-5 py-2 text-sm text-card transition-transform focus:translate-y-0"
        >
          تخطي إلى المحتوى
        </a>
        <div className="relative z-10">{children}</div>
        <Toaster
          position="top-center"
          closeButton
          toastOptions={{
            style: {
              background: "#FFFAF6",
              color: "#584347",
              border: "1px solid #E9DEDA",
              borderRadius: "18px",
              boxShadow: "0 18px 50px -24px rgba(88, 67, 71, 0.25)",
              fontFamily: "var(--font-cairo)",
              direction: "rtl",
            },
          }}
        />
      </body>
    </html>
  );
}
