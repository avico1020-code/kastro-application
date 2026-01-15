"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function MigratePage() {
  const router = useRouter();
  const migrate = useMutation(api.departments.migrateDeleteOldDepartments);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleMigrate = async () => {
    setLoading(true);
    try {
      const migrationResult = await migrate({});
      setResult(`✅ ${migrationResult.message}`);
    } catch (error) {
      setResult(`❌ שגיאה: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center">
      <div className="bg-white border-2 border-black rounded-lg p-8 max-w-md">
        <h1 className="text-2xl font-bold text-black mb-4">הרצת Migration</h1>
        <p className="text-black mb-6">
          זה ימחק את כל המדורים הישנים עם projectId. זה פעולה חד-פעמית.
        </p>
        <Button
          onClick={handleMigrate}
          disabled={loading}
          className="bg-gray-200 hover:bg-gray-300 text-black border border-black rounded-md mb-4"
        >
          {loading ? "מריץ..." : "הרץ Migration"}
        </Button>
        {result && (
          <div className="mb-4">
            <p className="text-black">{result}</p>
          </div>
        )}
        <Button
          onClick={() => router.push("/")}
          variant="outline"
          className="bg-gray-200 hover:bg-gray-300 text-black border border-black rounded-md"
        >
          חזור לדף הבית
        </Button>
      </div>
    </div>
  );
}
