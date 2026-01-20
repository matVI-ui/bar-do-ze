"use client";

import dynamic from "next/dynamic";

const Header = dynamic(() => import("@/components/header"), {
  ssr: false,
  loading: () => (
    <header className="sticky top-0 z-50 w-full bg-gradient-to-r from-amber-900/95 to-amber-800/95 backdrop-blur-sm border-b border-amber-700/50 shadow-lg h-16" />
  ),
});

export default function HeaderWrapper() {
  return <Header />;
}
