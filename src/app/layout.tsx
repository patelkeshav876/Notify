import type { Metadata, Viewport } from "next";
import { Nunito, JetBrains_Mono, Kalam } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/providers/SmoothScroll";
import Navbar from "@/components/navigation/Navbar";

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  weight: ["400", "500", "600", "700", "800", "900"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600", "700"],
});

const kalam = Kalam({
  subsets: ["devanagari", "latin"],
  variable: "--font-chalk",
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "JalGriha • Smart Living & Hostel OS",
  description: "Real-time 3D Water Motor Alerts, Hostel Helpdesk, Rent Ledger & Digital ID Vault",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "JalGriha",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#f7f4ef",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${nunito.variable} ${jetbrainsMono.variable} ${kalam.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('jg_theme')==='dark'){document.documentElement.classList.add('dark');}}catch(e){}`,
          }}
        />
      </head>
      <body
        className="font-sans bg-editorial-cream text-[var(--ink-primary)] antialiased selection:bg-[var(--gold-bg)] selection:text-[var(--ink-primary)] min-h-screen pb-24 md:pb-12 transition-colors duration-300"
        suppressHydrationWarning
      >
        <SmoothScroll>
          <Navbar />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
