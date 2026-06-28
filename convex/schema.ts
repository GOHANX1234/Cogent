import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    name: v.optional(v.string()),
    email: v.string(),
    password: v.optional(v.string()),
    image: v.optional(v.string()),
    emailVerified: v.optional(v.boolean()),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    username: v.optional(v.string()),
    heardFrom: v.optional(v.string()),
    role: v.optional(v.string()),
    onboardingComplete: v.optional(v.boolean()),
  })
    .index("by_email", ["email"])
    .index("by_username", ["username"]),

  projects: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    language: v.string(),
    isPublic: v.boolean(),
    userId: v.string(),
    updatedAt: v.number(),
  }).index("by_userId", ["userId"]),

  files: defineTable({
    name: v.string(),
    path: v.string(),
    content: v.string(),
    language: v.string(),
    projectId: v.id("projects"),
    updatedAt: v.number(),
  })
    .index("by_projectId", ["projectId"])
    .index("by_projectId_path", ["projectId", "path"]),

  verificationTokens: defineTable({
    userId: v.id("users"),
    token: v.string(),
    expiresAt: v.number(),
    type: v.string(),
  })
    .index("by_token", ["token"])
    .index("by_userId_type", ["userId", "type"]),
});
