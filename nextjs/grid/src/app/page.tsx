"use client";
import dynamic from "next/dynamic";

// Ignite UI components run only in the browser, so skip server-side rendering.
const Home = dynamic(() => import("@/components/home"), { ssr: false });

export default function Page() {
  return <Home />;
}
