// Temporary script to run migration
// Run with: bun run run-migration.js

const { ConvexHttpClient } = require("convex/browser");

const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL || "https://hearty-basilisk-837.convex.cloud");

async function runMigration() {
  try {
    console.log("Running migration to delete old departments with projectId...");
    const result = await client.mutation("departments:migrateDeleteOldDepartments", {});
    console.log("Migration result:", result);
    console.log("✅ Migration completed successfully!");
  } catch (error) {
    console.error("❌ Migration failed:", error);
  }
}

runMigration();
