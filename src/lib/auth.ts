import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { MongoClient, ObjectId } from "mongodb";

// Reuse one Mongo connection across hot reloads / serverless invocations
const g = globalThis as unknown as { _twinscentMongo?: MongoClient };
const client = g._twinscentMongo ?? new MongoClient(process.env.MONGODB_URI!);
if (process.env.NODE_ENV !== "production") g._twinscentMongo = client;
const db = client.db(process.env.DB_NAME || "twinscent");

const baseURL = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/$/, "");
const SELF_SERVE_ROLES = ["vendor", "customer"]; // "admin" can NEVER be self-assigned
const PROTECTED_FIELDS = ["role", "isBlocked", "subscriptionPlan", "subscriptionExpiresAt"];

export const auth = betterAuth({
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db),
  trustedOrigins: [baseURL],

  emailAndPassword: { enabled: true, minPasswordLength: 6, autoSignIn: true },

  ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        socialProviders: {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        },
      }
    : {}),

  user: {
    additionalFields: {
      // role is accepted at sign-up only (vendor|customer, enforced in the hooks below)
      role: { type: "string", required: false, defaultValue: "customer", input: true },
      businessName: { type: "string", required: false, input: true },
      isBlocked: { type: "boolean", required: false, defaultValue: false, input: false },
      subscriptionPlan: { type: "string", required: false, defaultValue: "free", input: false },
      subscriptionExpiresAt: { type: "date", required: false, input: false },
    },
  },

  plugins: [
    // Issues JWTs (verified by the Express API through /api/auth/jwks)
    jwt({
      jwt: {
        issuer: baseURL,
        expirationTime: "1h",
        // role is deliberately NOT in the token: the API reads it from the DB
        definePayload: ({ user }) => ({ id: user.id, email: user.email }),
      },
    }),
    nextCookies(), // keep last
  ],

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const { password, role, businessName } = (ctx.body ?? {}) as Record<string, unknown>;
        if (typeof role !== "string" || !SELF_SERVE_ROLES.includes(role))
          throw new APIError("BAD_REQUEST", { message: "Please choose Vendor or Customer" });
        if (
          typeof password !== "string" ||
          password.length < 6 ||
          !/[A-Z]/.test(password) ||
          !/[a-z]/.test(password)
        )
          throw new APIError("BAD_REQUEST", {
            message: "Password needs 6+ characters with an uppercase and a lowercase letter",
          });
        if (role === "vendor" && !(typeof businessName === "string" && businessName.trim().length >= 2))
          throw new APIError("BAD_REQUEST", { message: "Business name is required for vendors" });
      }
      // Users can never change their own role / block flag / subscription
      if (ctx.path === "/update-user") {
        const body = (ctx.body ?? {}) as Record<string, unknown>;
        if (PROTECTED_FIELDS.some((k) => k in body))
          throw new APIError("BAD_REQUEST", { message: "This field cannot be changed" });
      }
    }),
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user, ctx) => {
          let role = (user as { role?: string }).role;
          // Google sign-up: the role chosen on the sign-up page travels in a short-lived cookie
          const c = ctx as unknown as { path?: string; getCookie?: (n: string) => string | null | undefined } | null;
          if (c?.path?.includes("/callback/")) {
            const fromCookie = c.getCookie?.("ts_role");
            if (fromCookie && SELF_SERVE_ROLES.includes(fromCookie)) role = fromCookie;
          }
          if (!role || !SELF_SERVE_ROLES.includes(role)) role = "customer";
          return { data: { ...user, role, isBlocked: false, subscriptionPlan: "free" } };
        },
      },
    },
    session: {
      create: {
        // Blocked users cannot log in
        before: async (session) => {
          const id = session.userId as string;
          const u = await db
            .collection("user")
            .findOne({ _id: (ObjectId.isValid(id) ? new ObjectId(id) : id) as never });
          if (u?.isBlocked) throw new APIError("FORBIDDEN", { message: "Your account has been blocked" });
        },
      },
    },
  },
});
