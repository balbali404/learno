import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Learno Teacher Dashboard",
  description:
    "Learno Teacher Portal - monitor student engagement, analytics, and classroom environment.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
