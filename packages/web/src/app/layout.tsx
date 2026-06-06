import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SecureMe — Personal Security Dashboard",
  description:
    "Unified open-source personal security platform. Monitor breaches, scan for secrets, protect your digital identity.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
