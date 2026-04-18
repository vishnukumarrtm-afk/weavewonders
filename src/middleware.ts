import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Route protection rules
const protectedRoutes = {
  "/dashboard": "USER",
  "/worker": "WORKER",
  "/admin": "ADMIN",
} as const;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if the route is protected
  for (const [route, _role] of Object.entries(protectedRoutes)) {
    if (pathname.startsWith(route)) {
      // Check for auth cookie/token
      // Since we use Firebase client-side auth, the actual role check
      // is done in the DashboardLayout component. The middleware
      // ensures basic auth cookie exists for protected routes.
      const authToken = request.cookies.get("firebase-auth-token");
      
      if (!authToken) {
        // Redirect to appropriate login page
        const loginUrl = new URL(
          _role === "ADMIN"
            ? "/login/admin"
            : _role === "WORKER"
            ? "/login/worker"
            : "/login",
          request.url
        );
        loginUrl.searchParams.set("redirect", pathname);
        return NextResponse.redirect(loginUrl);
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/worker/:path*", "/admin/:path*"],
};
