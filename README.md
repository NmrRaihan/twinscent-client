TwinScent: Perfume Marketplace (Client)

TwinScent is a role-based perfume marketplace. Customers discover and order fragrances, vendors (boutiques) publish perfumes and manage orders, and admins moderate users, listings and payments. Vendors can upgrade to Premium through Stripe for unlimited listings, a Premium badge and featured placement.

Live site: <ADD_LIVE_CLIENT_URL>
Live API: <ADD_LIVE_SERVER_URL>
Client repository: <ADD_CLIENT_REPO_URL>
Server repository: <ADD_SERVER_REPO_URL>
Important features
Better Auth: email/password and Google sign-in, role selection (vendor or customer), admin assigned securely (never via public sign-up)
Role-based dashboards (admin, vendor, customer) protected on the server; blocked users cannot access protected features
Home page with featured perfumes, scent families, Why Choose and How It Works sections, Framer Motion animations
Browse with search, scent-family, location and price filters, price sorting and pagination
Perfume details with gallery and vendor info; order form with delivery date, address and gift message; duplicate-order and own-item protection
Vendor: add/edit/delete perfumes with ImgBB image upload, availability toggle, accept/reject orders, free plan limit (3 active)
Customer: my orders, cancel pending orders, order status timeline
Admin: stats and charts, user search/filter/block, perfume approval and moderation, read-only transactions
Stripe Checkout subscription with webhook-verified Premium activation
Dark / light mode, responsive layout, toast notifications, loading, empty and error states, custom 404
Technology stack (npm packages)

next, react, react-dom, typescript, tailwindcss, @tailwindcss/postcss, shadcn, class-variance-authority, clsx, tailwind-merge, tw-animate-css, lucide-react, framer-motion, sonner, recharts, better-auth, mongodb, server-only

Installation
bash
git clone <ADD_CLIENT_REPO_URL>
cd twinscent-client
npm install
cp .env.example .env.local   # fill in the values
Run locally
bash
npm run dev     # http://localhost:3000

The API (twinscent-server) must also be running on NEXT_PUBLIC_API_URL.

Environment variables

MONGODB_URI, DB_NAME, BETTER_AUTH_SECRET, BETTER_AUTH_URL, NEXT_PUBLIC_API_URL, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, IMGBB_API_KEY

BETTER_AUTH_URL must exactly equal CLIENT_URL on the server (it is the JWT issuer).

Challenge 1: Advanced search and sorting

The Browse page keeps its filters in the URL and calls GET /api/perfumes?q=&category=&location=&minPrice=&maxPrice=&sort=price_asc|price_desc|newest&page=&limit=. Text inputs are debounced (400 ms). The server runs one MongoDB aggregation ($match, vendor $lookup, $sort, $facet).

Challenge 2: JWT / token verification
Better Auth's jwt plugin issues a token; the client helper lib/api.ts caches it and sends Authorization: Bearer <token>.
The Express middleware verifies signature, expiry and issuer against /api/auth/jwks, then loads the user from MongoDB.
Role and blocked status always come from the database. Invalid or expired token: 401. Blocked user or wrong role: 403.
On a 401 the client fetches a fresh token and retries once.
Test the application
Stripe test card: 4242 4242 4242 4242, any future date, any CVC
Admin: see the submission form (credentials are not stored in the repository)