import "server-only";

import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { adminAuth } from "./firebaseAdmin";

export async function requireAdminSession() {
  // Wait for an actual incoming request before Firebase verification.
  await connection();

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("mosque_session")?.value;

  if (!sessionCookie) {
    redirect("/admin/login");
  }

  try {
    const decodedToken = await adminAuth.verifySessionCookie(
      sessionCookie,
      true
    );

    const adminEmail = process.env.ADMIN_EMAIL;

    const authorized =
      !!adminEmail &&
      decodedToken.email?.toLowerCase() === adminEmail.toLowerCase();

    if (!authorized) {
      redirect("/admin/login");
    }
  } catch {
    redirect("/admin/login");
  }
}