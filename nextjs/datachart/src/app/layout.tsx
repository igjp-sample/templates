import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "IgniteUI for React",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="ig-typography ig-scroll">{children}</body>
    </html>
  );
}
