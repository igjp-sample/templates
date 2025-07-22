import type { Metadata } from "next";
import "@infragistics/igniteui-react-grids/grids/themes/light/bootstrap.css";
import "igniteui-webcomponents/themes/light/bootstrap.css";
import "./globals.css";

declare module "react" {
  interface CSSProperties {
    "--ig-size"?: "var(--ig-size-small)" | "var(--ig-size-medium)" | "var(--ig-size-large)";
  }
}

export const metadata: Metadata = {
  title: "Ignite UI for React on Next.js",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="ig-typography ig-scroll">{children}</body>
    </html>
  );
}
