"use server";

import { SeverityNumber } from "@opentelemetry/api-logs";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { loggerProvider, posthogLogger } from "../../../instrumentation";
import { publishLecture, rejectLecture, startRuns } from "@/lib/admin";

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

/** Approve a draft. updateTag makes the very next page view fetch fresh lectures, so it shows up at once. */
export async function publishDraft(slug: string) {
  await publishLecture(slug);
  updateTag("lectures");
  revalidatePath("/admin");
  redirect(`/lectures/${slug}`);
}

/** Reject a draft: it is deleted and never appears on the site. */
export async function rejectDraft(slug: string) {
  await rejectLecture(slug);
  revalidatePath("/admin");
  redirect("/admin");
}
