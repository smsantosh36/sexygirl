import "./globals.css";

export const metadata = { title: "Reels", description: "Latest reels" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
