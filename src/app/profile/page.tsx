"use client";

import AppFooter from "@/components/layout/AppFooter";
import AppNavbar from "@/components/layout/AppNavbar";
import ProfileContent from "@/components/profile/ProfileContent";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";

const THEME_KEY = "theme-preference";

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export default function ProfilePage() {
  return (
    <Suspense fallback={null}>
      <ProfilePageContent />
    </Suspense>
  );
}

function ProfilePageContent() {
  const searchParams = useSearchParams();
  const embedded = searchParams?.get("embedded") === "1";

  useEffect(() => {
    if (!embedded || typeof window === "undefined") return;

    const saved = localStorage.getItem(THEME_KEY);
    const nextTheme =
      saved == "light" || saved == "dark" ? saved : getSystemTheme();

    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    document.documentElement.dataset.theme = nextTheme;
  }, [embedded]);

  return (
    <>
      {!embedded && <AppNavbar />}
      <ProfileContent embedded={embedded} />
      {!embedded && <AppFooter />}
    </>
  );
}
