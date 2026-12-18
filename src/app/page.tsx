"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/d20/login");
  }, [router]);

  return <main className="min-h-screen bg-black" />;
}
