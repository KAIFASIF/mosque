import { Suspense } from "react";
import { requireAdminSession } from "../lib/adminSession";
import AdminDashboard from "./AdminDashboard";




async function ProtectedDashboard() {
  await requireAdminSession();

  return <AdminDashboard />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Loading admin dashboard...
        </div>
      }
    >
      <ProtectedDashboard />
    </Suspense>
  );
}