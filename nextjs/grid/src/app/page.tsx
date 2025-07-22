"use client";
import dynamic from "next/dynamic";

const Page = dynamic(() => import("../components/home"), {
  ssr: false,
  loading: () => <div>Loading...</div>,
});

export default Page;
