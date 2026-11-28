import { appIconResponse } from "@/lib/appIcon";

const ICONS: Record<string, { size: number; inset: number }> = {
  "192.png": { size: 192, inset: 0.14 },
  "512.png": { size: 512, inset: 0.14 },
  // Maskable icons get cropped to a circle or squircle: keep the mark within the central 80%.
  "maskable-512.png": { size: 512, inset: 0.24 },
};

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const icon = ICONS[(await params).name];
  if (!icon) return new Response("Not found", { status: 404 });
  return appIconResponse(icon.size, icon.inset);
}

export const dynamic = "force-static";
export function generateStaticParams() {
  return Object.keys(ICONS).map((name) => ({ name }));
}
