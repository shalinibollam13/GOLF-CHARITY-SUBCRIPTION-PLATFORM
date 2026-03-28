import "./globals.css";

export const metadata = {
  title: "Golf Charity Subscription Platform",
  description:
    "A subscription-led golf prize platform blending score tracking, prize draws, and charitable impact."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
