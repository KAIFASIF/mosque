
"use client";

import { useCallback, useState } from "react";
import { signOut } from "firebase/auth";
import Link from "next/link";
import { getFirebaseAuth } from "../lib/firebase";
import PrayerTimings from "../components/PrayerTimings";

export default function AdminDashboard() {
  const [loggingOut, setLoggingOut] = useState(false);
  const [saveHandler, setSaveHandler] = useState<
    (() => Promise<void>) | null
  >(null);
  const [isSaving, setIsSaving] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const registerSaveHandler = useCallback(
    (handler: (() => Promise<void>) | null) => {
      setSaveHandler(() => handler);
    },
    []
  );

  const handleSaveClick = async () => {
    if (!saveHandler || isSaving) return;

    setIsSaving(true);

    try {
      await saveHandler();
    } catch (error) {
      console.error("Save prayer timings error:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });

      if (!response.ok) {
        throw new Error("Unable to logout.");
      }

      await signOut(getFirebaseAuth());
      window.location.replace("/admin/login");
    } catch {
      setLoggingOut(false);
      setLogoutError("Logout failed. Please try again.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Masjid-e-Amena
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage mosque information and prayer timings.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSaveClick}
              disabled={!saveHandler || isSaving}
              className="cursor-pointer rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "Save"}
            </button>

            <Link
              href="/"
              className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
            >
              Home
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </header>

        {logoutError && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {logoutError}
          </p>
        )}

        <PrayerTimings
          editable
          onSaveHandler={registerSaveHandler}
        />
      </div>
    </main>
  );
}
