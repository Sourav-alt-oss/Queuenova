import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "QueueNova | Smart Queue Management", description: "Smarter Queues. Shorter Waits. Better Experiences." };
export default function RootLayout({children}: Readonly<{children:React.ReactNode}>) { return <html lang="en"><body>{children}</body></html>; }
