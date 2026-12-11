import type { Metadata } from "next";
<<<<<<< HEAD
=======
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
>>>>>>> web-dev
import "./globals.css";

export const metadata: Metadata = {
  title: "CSVI",
  description: "CSV vIsualizer for data analysis",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
