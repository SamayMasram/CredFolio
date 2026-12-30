import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/context/AuthContext";

export const metadata: Metadata = {
  title: "CredFolio: Shareable Credentials and Certificates",
  description:
    "A single shareable link to showcase all your verified certificates, badges, and credentials.",
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('credfolio_theme');if(t==='dark'||t==='light'){document.documentElement.dataset.mode=t;}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="bg-paper text-ink font-sans antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
