import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getFile = query({
  args: {
    fileId: v.id("files"),
    projectId: v.id("projects"),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const file = await ctx.db.get(args.fileId);
    if (!file || file.projectId !== args.projectId) return null;

    const project = await ctx.db.get(args.projectId);
    if (!project || project.userId !== args.userId) return null;

    return file;
  },
});

export const createFile = mutation({
  args: {
    name: v.string(),
    path: v.string(),
    content: v.string(),
    language: v.string(),
    projectId: v.id("projects"),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.projectId);
    if (!project || project.userId !== args.userId) {
      throw new Error("Project not found");
    }

    const now = Date.now();
    const fileId = await ctx.db.insert("files", {
      name: args.name,
      path: args.path,
      content: args.content,
      language: args.language,
      projectId: args.projectId,
      updatedAt: now,
    });

    await ctx.db.patch(args.projectId, { updatedAt: now });

    return await ctx.db.get(fileId);
  },
});

export const updateFile = mutation({
  args: {
    fileId: v.id("files"),
    projectId: v.id("projects"),
    userId: v.string(),
    content: v.optional(v.string()),
    name: v.optional(v.string()),
    path: v.optional(v.string()),
    language: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const file = await ctx.db.get(args.fileId);
    if (!file || file.projectId !== args.projectId) {
      throw new Error("File not found");
    }

    const project = await ctx.db.get(args.projectId);
    if (!project || project.userId !== args.userId) {
      throw new Error("File not found");
    }

    const now = Date.now();
    const updates: Record<string, unknown> = { updatedAt: now };
    if (args.content !== undefined) updates.content = args.content;
    if (args.name !== undefined) updates.name = args.name;
    if (args.path !== undefined) updates.path = args.path;
    if (args.language !== undefined) updates.language = args.language;

    await ctx.db.patch(args.fileId, updates);
    await ctx.db.patch(args.projectId, { updatedAt: now });

    return await ctx.db.get(args.fileId);
  },
});

export const deleteFile = mutation({
  args: {
    fileId: v.id("files"),
    projectId: v.id("projects"),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const file = await ctx.db.get(args.fileId);
    if (!file || file.projectId !== args.projectId) {
      throw new Error("File not found");
    }

    const project = await ctx.db.get(args.projectId);
    if (!project || project.userId !== args.userId) {
      throw new Error("File not found");
    }

    await ctx.db.delete(args.fileId);
    await ctx.db.patch(args.projectId, { updatedAt: Date.now() });

    return { success: true };
  },
});
