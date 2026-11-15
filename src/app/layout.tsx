import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Logística Cultura",
  description: "Gestión logística de Cultura",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
