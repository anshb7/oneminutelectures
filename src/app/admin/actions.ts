"use server";

import { revalidatePath } from "next/cache";
import { startRuns } from "@/lib/admin";

export async function generateLectures(formData: FormData) {
  const topics = String(formData.get("topics") ?? "")
    .split("\n")
    .map((t) => t.trim())
    .filter(Boolean);
  const category = String(formData.get("new_category") || formData.get("category") || "").trim();
  await startRuns(topics, category);
  revalidatePath("/admin");
}
