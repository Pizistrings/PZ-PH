import type { Metadata, Viewport } from "next";
import { Source_Code_Pro } from "next/font/google";
import "./globals.css";

const sourceCodePro = Source_Code_Pro({ 
  subsets: ["latin"],
  variable: "--font-source-code-pro"
});

export const metadata: Metadata = {
  title: "String Art Generator",
  description: "Generate beautiful string art from any image",
};

export const viewport: Viewport = {
  themeColor: "#141414",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${sourceCodePro.variable} font-mono antialiased`}>
        {children}
      </body>
    </html>
  );
}
