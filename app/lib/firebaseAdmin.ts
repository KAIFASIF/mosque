
  import "server-only";

  import { cert, getApp, getApps, initializeApp } from "firebase-admin/app";
  import { getAuth } from "firebase-admin/auth";
  import { getDatabase } from "firebase-admin/database";

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  const databaseUrl = process.env.FIREBASE_DATABASE_URL;

  if (!projectId || !clientEmail || !privateKey || !databaseUrl) {
    throw new Error("Firebase Admin environment variables are missing.");
  }

  const adminApp = getApps().length
    ? getApp()
    : initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey,
        }),
        databaseURL: databaseUrl,
      });

  export const adminAuth = getAuth(adminApp);
  export const adminDatabase = getDatabase(adminApp);
