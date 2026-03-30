import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "StudyLoop",
  description: "A polished multiple-choice study app powered by uploaded JSON quiz files.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
