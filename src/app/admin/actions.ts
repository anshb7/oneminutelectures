"use server";

import { SeverityNumber } from "@opentelemetry/api-logs";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { loggerProvider, posthogLogger } from "../../../instrumentation";
import { startRuns } from "@/lib/admin";

export async function generateLectures(formData: FormData) {
  const topics = String(formData.get("topics") ?? "")
    .split("\n")
    .map((t) => t.trim())
    .filter(Boolean);
  const category = String(formData.get("new_category") || formData.get("category") || "").trim();
  const runIds = await startRuns(topics, category);

  posthogLogger?.emit({
    body: "lecture_generation_requested",
    severityNumber: SeverityNumber.INFO,
    attributes: { requested_run_count: runIds.length },
  });
  after(async () => {
    if (loggerProvider) await loggerProvider.forceFlush().catch(() => undefined);
  });

  revalidatePath("/admin");
}
