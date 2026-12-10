import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CSVI",
  description: "CSV vIsualizer for data analysis",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
