import { withAuth } from "next-auth/middleware";

// Point the middleware at our own login page. Without this it falls back to
// NextAuth's built-in /api/auth/signin, which then bounces to /login anyway —
// an extra round-trip, and the callbackUrl it builds uses NEXTAUTH_URL rather
// than the host the visitor is actually on.
export default withAuth({
  pages: { signIn: "/login" },
});

export const config = {
  matcher: ["/dashboard/:path*"],
};
