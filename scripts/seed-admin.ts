/**
 * Seed script to create the admin user in Firebase Auth + Database.
 *
 * Usage:  npx tsx scripts/seed-admin.ts
 */

import "dotenv/config";
import { neon } from "@neondatabase/serverless";

const FIREBASE_API_KEY = process.env.NEXT_PUBLIC_FIREBASE_API_KEY!;

const ADMIN_EMAIL = "vishnukumar@admin.com";
const ADMIN_PASSWORD = "VishnuKumar@KN";
const ADMIN_NAME = "Vishnu Kumar";

async function main() {
  if (!FIREBASE_API_KEY) {
    throw new Error("NEXT_PUBLIC_FIREBASE_API_KEY is not set in .env");
  }
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set in .env");
  }

  const sql = neon(process.env.DATABASE_URL!);

  console.log("--- Creating admin user ---");

  // 1. Create user in Firebase Auth via REST API
  console.log("1) Creating Firebase Auth user...");
  const fbRes = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        displayName: ADMIN_NAME,
        returnSecureToken: true,
      }),
    }
  );

  const fbData = await fbRes.json();

  if (fbData.error) {
    if (fbData.error.message === "EMAIL_EXISTS") {
      console.log("   Firebase user already exists. Signing in to get UID...");
      const signInRes = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: ADMIN_EMAIL,
            password: ADMIN_PASSWORD,
            returnSecureToken: true,
          }),
        }
      );
      const signInData = await signInRes.json();
      if (signInData.error) {
        throw new Error(`Firebase sign-in failed: ${signInData.error.message}`);
      }
      fbData.localId = signInData.localId;
      console.log(`   UID: ${fbData.localId}`);
    } else {
      throw new Error(`Firebase error: ${fbData.error.message}`);
    }
  } else {
    console.log(`   Created! UID: ${fbData.localId}`);
  }

  const firebaseUid = fbData.localId;

  // 2. Create the admin user in the database
  console.log("2) Creating database record...");

  const existing = await sql`
    SELECT id, email, role, "firebaseUid" FROM "User"
    WHERE "firebaseUid" = ${firebaseUid} OR email = ${ADMIN_EMAIL}
    LIMIT 1
  `;

  if (existing.length > 0) {
    const user = existing[0];
    if (user.role === "ADMIN") {
      console.log("   Admin user already exists in database. Done!");
    } else {
      await sql`
        UPDATE "User"
        SET role = 'ADMIN', "firebaseUid" = ${firebaseUid}
        WHERE id = ${user.id}
      `;
      console.log("   Updated existing user role to ADMIN.");
    }
  } else {
    await sql`
      INSERT INTO "User" (id, "firebaseUid", email, name, role, "createdAt", "updatedAt")
      VALUES (
        gen_random_uuid(),
        ${firebaseUid},
        ${ADMIN_EMAIL},
        ${ADMIN_NAME},
        'ADMIN',
        NOW(),
        NOW()
      )
    `;
    console.log("   Admin user created in database!");
  }

  console.log("\n✅ Admin setup complete!");
  console.log(`   Email:    ${ADMIN_EMAIL}`);
  console.log(`   Password: ${ADMIN_PASSWORD}`);
  console.log(`   Role:     ADMIN`);
}

main().catch((err) => {
  console.error("❌ Failed:", err);
  process.exit(1);
});
