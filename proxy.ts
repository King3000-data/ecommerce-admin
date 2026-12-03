import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

// The storefront reads products and starts checkout through /api, and Stripe calls /api/webhook,
// so the API is public at this layer. Every route that changes data checks the signed-in user itself.
const isPublicRoute = createRouteMatcher(['/api/(.*)', '/sign-in(.*)', '/sign-up(.*)']);

export default clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
