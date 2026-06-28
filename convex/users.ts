import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getUserByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .unique();
  },
});

export const getUser = query({
  args: { id: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const createUser = mutation({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .unique();

    if (existing) {
      throw new Error("Email already registered");
    }

    const id = await ctx.db.insert("users", {
      email: args.email,
      password: args.password,
      emailVerified: false,
      onboardingComplete: false,
    });

    return await ctx.db.get(id);
  },
});

export const verifyEmail = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, { emailVerified: true });
    return await ctx.db.get(args.userId);
  },
});

export const completeOnboarding = mutation({
  args: {
    userId: v.id("users"),
    firstName: v.string(),
    lastName: v.optional(v.string()),
    username: v.string(),
    heardFrom: v.string(),
    role: v.string(),
  },
  handler: async (ctx, args) => {
    const displayName = args.lastName
      ? `${args.firstName} ${args.lastName}`
      : args.firstName;

    await ctx.db.patch(args.userId, {
      firstName: args.firstName,
      lastName: args.lastName,
      username: args.username,
      heardFrom: args.heardFrom,
      role: args.role,
      name: displayName,
      onboardingComplete: true,
    });

    return await ctx.db.get(args.userId);
  },
});

export const isUsernameAvailable = query({
  args: { username: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();
    return !existing;
  },
});
