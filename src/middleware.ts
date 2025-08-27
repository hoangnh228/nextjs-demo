import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedRoutes = ["/me", "/products/add"];
const authRoutes = ["/login", "/register"];
const productRouteRegex = /^\/products\/[0-9]+\/edit$/;

// This function can be marked `async` if using `await` inside
export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const sessionToken = request.cookies.get("sessionToken");
  if (
    protectedRoutes.some(
      (route) => pathname.startsWith(route) || productRouteRegex.test(pathname)
    ) &&
    !sessionToken
  ) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (authRoutes.some((route) => pathname.startsWith(route)) && sessionToken) {
    return NextResponse.redirect(new URL("/me", request.url));
  }

  return NextResponse.next();
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: ["/me", "/login", "/register", "/products/:path*"],
};
