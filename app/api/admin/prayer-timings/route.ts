
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminAuth, adminDatabase } from "../../../lib/firebaseAdmin";


const prayerNames = [
  "Tahajjud",
  "Fajr",
  "Dhuhr",
  "Asr",
  "Maghrib",
  "Isha",
  "Jummah",
] as const;

type PrayerName = (typeof prayerNames)[number];

type PrayerTimings = Record<
  PrayerName,
  {
    azaan: string;
    jamaat: string;
  }
>;

function isValidTime(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^(0[1-9]|1[0-2]):([0-5][0-9]) (AM|PM)$/.test(value)
  );
}

export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin");

    if (!origin || origin !== new URL(request.url).origin) {
      return NextResponse.json(
        { error: "Invalid request origin." },
        { status: 403 }
      );
    }

    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("mosque_session")?.value;

    if (!sessionCookie) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 }
      );
    }

    const decodedToken = await adminAuth.verifySessionCookie(
      sessionCookie,
      true
    );

    const adminEmail = process.env.ADMIN_EMAIL;

    if (
      !adminEmail ||
      decodedToken.email?.toLowerCase() !== adminEmail.toLowerCase()
    ) {
      return NextResponse.json(
        { error: "You are not authorized." },
        { status: 403 }
      );
    }

    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      !("prayers" in body) ||
      typeof body.prayers !== "object" ||
      body.prayers === null
    ) {
      return NextResponse.json(
        { error: "Invalid prayer timings." },
        { status: 400 }
      );
    }

    const submitted = body.prayers as Record<string, unknown>;
    const timings = {} as PrayerTimings;

    for (const name of prayerNames) {
      const prayer = submitted[name];

      if (
        typeof prayer !== "object" ||
        prayer === null ||
        !("azaan" in prayer) ||
        !("jamaat" in prayer)
      ) {
        return NextResponse.json(
          { error: `Invalid timings for ${name}.` },
          { status: 400 }
        );
      }

      const values = prayer as Record<string, unknown>;

      if (!isValidTime(values.azaan) || !isValidTime(values.jamaat)) {
        return NextResponse.json(
          {
            error: `Invalid Azaan or Jamaat time for ${name}. Use HH:MM AM/PM.`,
          },
          { status: 400 }
        );
      }

      timings[name] = {
        azaan: values.azaan,
        jamaat: values.jamaat,
      };
    }

    await adminDatabase.ref("prayerTimings").set(timings);

    return NextResponse.json({
      success: true,
      message: "Azaan and Jamaat timings updated successfully.",
    });
  } catch (error) {
    console.error("Prayer timings API error:", error);

    return NextResponse.json(
      { error: "Unable to update prayer timings." },
      { status: 500 }
    );
  }
}
