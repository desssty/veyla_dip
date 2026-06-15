// middleware.ts
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const { token } = req.nextauth;
    const pathname = req.nextUrl.pathname;

    // Защита админки — нужна роль ADMIN
    if (pathname.startsWith("/admin")) {
      if (!token) {
        // не авторизован → /login
        const loginUrl = new URL("/login", req.url);
        loginUrl.searchParams.set("callbackUrl", pathname);
        return NextResponse.redirect(loginUrl);
      }
      if (token.role !== "ADMIN") {
        // авторизован, но не админ → /
        return NextResponse.redirect(new URL("/", req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      // ВАЖНО: возвращаем true всегда, проверки делаем сами выше
      authorized: () => true,
    },
  },
);

export const config = {
  matcher: ["/admin/:path*", "/profile/:path*", "/favorites/:path*"],
};
