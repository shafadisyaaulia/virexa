import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VIREXA - Virtual Lab Simulation",
  description: "Eksperimen virtual koagulasi kasein susu sapi",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="scroll-smooth">
      <body>{children}</body>
    </html>
  );
}
