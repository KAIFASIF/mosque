
"use client";

import { useCallback, useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";
import { database } from "../lib/firebase";
import { Chip } from "@mui/material";

type Prayer = {
  name: string;
  urduName: string;
  azaan: string;
  jamaat: string;
};

type PrayerData = {
  azaan?: string;
  jamaat?: string;
};

type PrayerTimingsProps = {
  editable?: boolean;
  onSaveHandler?: (
    handler: (() => Promise<void>) | null
  ) => void;
};

type Toast = {
  message: string;
  type: "success" | "error";
};



const initialPrayers: Prayer[] = [
  { name: "Tahajjud", urduName: "تہجد", azaan: "04:00 AM", jamaat: "05:00 AM" },
  { name: "Fajr", urduName: "فجر", azaan: "05:30 AM", jamaat: "06:00 AM" },
  { name: "Dhuhr", urduName: "ظہر", azaan: "01:15 PM", jamaat: "01:30 PM" },
  { name: "Asr", urduName: "عصر", azaan: "04:15 PM", jamaat: "04:30 PM" },
  { name: "Maghrib", urduName: "مغرب", azaan: "05:50 PM", jamaat: "05:52 PM" },
  { name: "Isha", urduName: "عشاء", azaan: "07:15 PM", jamaat: "07:30 PM" },
  { name: "Jummah", urduName: "جمعہ", azaan: "12:30 PM", jamaat: "01:30 PM" },
];

function getPeriod(prayerName: string): "AM" | "PM" {
  return prayerName === "Tahajjud" || prayerName === "Fajr"
    ? "AM"
    : "PM";
}

function getTimeParts(time: string) {
  const [hourMinute] = time.split(" ");
  const [hour, minute] = hourMinute.split(":");

  return {
    hour: hour || "12",
    minute: minute || "00",
  };
}

function TimeEditor({
  value,
  prayerName,
  onChange,
}: {
  value: string;
  prayerName: string;
  onChange: (value: string) => void;
}) {
  const { hour, minute } = getTimeParts(value);
  const period = getPeriod(prayerName);

  const updateTime = (newHour: string, newMinute: string) => {
    onChange(`${newHour}:${newMinute} ${period}`);
  };

  return (
    <div className="flex items-center gap-2">
      <select
        value={hour}
        onChange={(event) =>
          updateTime(event.target.value, minute)
        }
        className="h-10 w-[72px] cursor-pointer rounded-lg border border-slate-300 bg-white px-2 text-sm font-semibold text-slate-800 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
      >
        {Array.from({ length: 12 }, (_, index) => {
          const value = String(index + 1).padStart(2, "0");

          return (
            <option key={value} value={value}>
              {value}
            </option>
          );
        })}
      </select>

      <span className="text-slate-400">:</span>

      <select
        value={minute}
        onChange={(event) =>
          updateTime(hour, event.target.value)
        }
        className="h-10 w-[72px] cursor-pointer rounded-lg border border-slate-300 bg-white px-2 text-sm font-semibold text-slate-800 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
      >
        {Array.from({ length: 60 }, (_, index) => {
          const value = String(index).padStart(2, "0");

          return (
            <option key={value} value={value}>
              {value}
            </option>
          );
        })}
      </select>

      <span className="flex h-10 w-11 items-center justify-center rounded-lg bg-slate-100 text-sm font-semibold text-slate-700">
        {period}
      </span>
    </div>
  );
}

export default function PrayerTimings({
  editable = false,
  onSaveHandler,
}: PrayerTimingsProps) {
  const [prayers, setPrayers] = useState<Prayer[]>(initialPrayers);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [toast, setToast] = useState<Toast | null>(null);

  const updatePrayer = useCallback(
    (
      prayerName: string,
      field: "azaan" | "jamaat",
      value: string
    ) => {
      setPrayers((current) =>
        current.map((prayer) =>
          prayer.name === prayerName
            ? { ...prayer, [field]: value }
            : prayer
        )
      );
    },
    []
  );

  const handleSave = useCallback(async () => {
    setToast(null);

    try {
      const response = await fetch("/api/admin/prayer-timings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          prayers: Object.fromEntries(
            prayers.map((prayer) => [
              prayer.name,
              {
                azaan: prayer.azaan,
                jamaat: prayer.jamaat,
              },
            ])
          ),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to save prayer timings."
        );
      }

      setToast({
        message: "Prayer timings saved successfully!",
        type: "success",
      });
    } catch (error) {
      console.error("Save prayer timings error:", error);

      setToast({
        message:
          error instanceof Error
            ? error.message
            : "Unable to save prayer timings.",
        type: "error",
      });

      throw error;
    }
  }, [prayers]);

  useEffect(() => {
    if (!editable || !onSaveHandler) return;

    onSaveHandler(handleSave);

    return () => onSaveHandler(null);
  }, [editable, handleSave, onSaveHandler]);

  useEffect(() => {
    if (toast === null) return;

    const timeout = setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    const prayerRef = ref(database, "prayerTimings");

    const unsubscribe = onValue(
      prayerRef,
      (snapshot) => {
        const data = snapshot.val() as
          | Record<string, PrayerData>
          | null;

        if (!data) {
          if (editable) {
            setPrayers(initialPrayers);
            setLoadError("");
          } else {
            setLoadError(
              "Prayer timings are not available right now. Please try again later."
            );
          }

          setLoading(false);
          return;
        }

        const hasAllTimings = initialPrayers.every((prayer) => {
          const timing = data[prayer.name];

          return (
            typeof timing?.azaan === "string" &&
            timing.azaan.trim() !== "" &&
            typeof timing?.jamaat === "string" &&
            timing.jamaat.trim() !== ""
          );
        });

        if (!hasAllTimings && !editable) {
          setLoadError(
            "Prayer timings are not available right now. Please try again later."
          );
          setLoading(false);
          return;
        }

        setPrayers(
          initialPrayers.map((prayer) => ({
            ...prayer,
            azaan:
              typeof data[prayer.name]?.azaan === "string"
                ? data[prayer.name].azaan!
                : prayer.azaan,
            jamaat:
              typeof data[prayer.name]?.jamaat === "string"
                ? data[prayer.name].jamaat!
                : prayer.jamaat,
          }))
        );

        setLoadError("");
        setLoading(false);
      },
      (error) => {
        console.error("Firebase prayer timings error:", error);

        setLoadError(
          "Unable to fetch prayer timings. Please try again later."
        );

        setLoading(false);
      }
    );

    return unsubscribe;
  }, [editable]);

  if (loading) {
    return (
      <div className="flex min-h-40 items-center justify-center">
        <p className="text-sm font-medium text-slate-500">
          Loading prayer timings...
        </p>
      </div>
    );
  }

  if (loadError && !editable) {
    return (
      <section className="mx-auto w-full rounded-2xl border border-amber-200 bg-white px-5 py-10 text-center shadow-sm">
        <p className="text-base font-semibold text-slate-700">
          {loadError}
        </p>
      </section>
    );
  }

  return (
    <section className="w-full">
      {toast !== null && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-5 top-5 z-50 max-w-[calc(100%-40px)] rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-lg ${
            toast.type === "success"
              ? "bg-emerald-600"
              : "bg-red-600"
          }`}
        >
          {toast.message}
        </div>
      )}

      {editable && (
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-800">
            Prayer Timings
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Update Azaan and Jamaat timings.
          </p>
        </div>
      )}

      {editable && loadError && (
        <div className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          {loadError} You can still enter timings and save them.
        </div>
      )}

      <div
        className={
          editable
            ? "grid grid-cols-1 gap-4 sm:grid-cols-2"
            : "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
        }
      >
        {prayers.map((prayer) => (
          <div
            key={prayer.name}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <h3 className="mb-4 text-base font-bold text-emerald-800">
              {prayer.name} <span  className=" text-purple-900 px-2 py-1"> ({prayer.urduName})</span>
            </h3>

            <div
              className={
                editable
                  ? "grid grid-cols-1 gap-4"
                  : "grid grid-cols-2 gap-3"
              }
            >
              <div>
                <p className="mb-2 text-xs font-semibold tracking-wide text-slate-600">
                  {prayer.name === "Tahajjud"
                    ? "Start Time"
                    : "Azaan (اذان)"}
                </p>

                {editable ? (
                  <TimeEditor
                    value={prayer.azaan}
                    prayerName={prayer.name}
                    onChange={(value) =>
                      updatePrayer(prayer.name, "azaan", value)
                    }
                  />
                ) : (
                    <Chip
  label={prayer.azaan}
  sx={{
    bgcolor: "#047857",
    color: "#ffffff",
    fontWeight: 600,
    "& .MuiChip-label": {
      color: "#ffffff",
    },
  }}
/>
                  
                )}
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold tracking-wide text-slate-600">
                  {prayer.name === "Tahajjud"
                    ? "End Time"
                    : "Jamaat (جماعت)"}
                </p>

                {editable ? (
                  <TimeEditor
                    value={prayer.jamaat}
                    prayerName={prayer.name}
                    onChange={(value) =>
                      updatePrayer(prayer.name, "jamaat", value)
                    }
                  />
                ) : (
                   <Chip
  label={prayer.jamaat}
  sx={{
    bgcolor: "#047857",
    color: "#ffffff",
    fontWeight: 600,
    "& .MuiChip-label": {
      color: "#ffffff",
    },
  }}
/>
                  
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
