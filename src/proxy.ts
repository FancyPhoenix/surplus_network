import { auth } from "@/lib/auth/server";

export default auth.middleware({
  loginUrl: "/sign-in",
  publicRoutes: [
    "/",
    "/sign-in",
    "/seller/sign-in",
    "/shops",
    "/food",
    "/allow-location",
    "/location-required",
    "/profile/how-it-works",
  ],
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
