import { NextResponse, type NextRequest } from "next/server";

/**
 * Password-protects /admin with the browser's built-in login prompt.
 * Any username works; the password is ADMIN_TOKEN (the same value the content API checks).
 */
export function proxy(request: NextRequest) {
  const token = process.env.ADMIN_TOKEN;
  const header = request.headers.get("authorization") ?? "";
  const [scheme, encoded] = header.split(" ");
  const password = scheme === "Basic" && encoded ? atob(encoded).split(":").slice(1).join(":") : "";

  if (token && password === token) return NextResponse.next();
  return new NextResponse("Admin login required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="OneMinuteLectures admin"' },
  });
}

export const config = {
  matcher: ["/admin/:path*"],
};
