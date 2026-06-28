import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createToken = mutation({
  args: {
    userId: v.id("users"),
    token: v.string(),
    expiresAt: v.number(),
    type: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("verificationTokens")
      .withIndex("by_userId_type", (q) =>
        q.eq("userId", args.userId).eq("type", args.type)
      )
      .collect();
    for (const t of existing) {
      await ctx.db.delete(t._id);
    }
    return await ctx.db.insert("verificationTokens", {
      userId: args.userId,
      token: args.token,
      expiresAt: args.expiresAt,
      type: args.type,
    });
  },
});

export const getByToken = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("verificationTokens")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .unique();
  },
});

export const exchangeLoginToken = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const tokenDoc = await ctx.db
      .query("verificationTokens")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .unique();

    if (!tokenDoc || tokenDoc.type !== "login") return null;
    if (tokenDoc.expiresAt < Date.now()) {
      await ctx.db.delete(tokenDoc._id);
      return null;
    }

    await ctx.db.delete(tokenDoc._id);
    const user = await ctx.db.get(tokenDoc.userId);
    return user;
  },
});

export const deleteToken = mutation({
  args: { id: v.id("verificationTokens") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
    return { success: true };
  },
});

export const getLoginTokenByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("verificationTokens")
      .withIndex("by_userId_type", (q) =>
        q.eq("userId", args.userId).eq("type", "login")
      )
      .unique();
  },
});
