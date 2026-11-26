import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Waymate — Find someone going your way",
  description: "Discover verified travelers with plans like yours, or connect with a local who can help you feel at home somewhere new."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
