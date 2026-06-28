import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getUserProjects = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const projects = await ctx.db
      .query("projects")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect();

    const withFiles = await Promise.all(
      projects.map(async (project) => {
        const files = await ctx.db
          .query("files")
          .withIndex("by_projectId", (q) => q.eq("projectId", project._id))
          .collect();
        return { ...project, files: files.map((f) => ({ id: f._id })) };
      })
    );

    return withFiles.sort((a, b) => b.updatedAt - a.updatedAt);
  },
});

export const getProject = query({
  args: { id: v.id("projects"), userId: v.string() },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.id);
    if (!project || project.userId !== args.userId) return null;

    const files = await ctx.db
      .query("files")
      .withIndex("by_projectId", (q) => q.eq("projectId", project._id))
      .collect();

    return {
      ...project,
      files: files.map((f) => ({
        id: f._id,
        name: f.name,
        path: f.path,
        content: f.content,
        language: f.language,
        projectId: f.projectId,
        createdAt: f._creationTime,
        updatedAt: f.updatedAt,
      })),
    };
  },
});

export const createProject = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    language: v.string(),
    userId: v.string(),
    fileName: v.string(),
    filePath: v.string(),
    fileContent: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    const projectId = await ctx.db.insert("projects", {
      name: args.name,
      description: args.description,
      language: args.language,
      isPublic: false,
      userId: args.userId,
      updatedAt: now,
    });

    const fileId = await ctx.db.insert("files", {
      name: args.fileName,
      path: args.filePath,
      content: args.fileContent,
      language: args.language,
      projectId,
      updatedAt: now,
    });

    const project = await ctx.db.get(projectId);
    const file = await ctx.db.get(fileId);

    return { ...project, files: [file] };
  },
});

export const updateProject = mutation({
  args: {
    id: v.id("projects"),
    userId: v.string(),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.id);
    if (!project || project.userId !== args.userId) {
      throw new Error("Project not found");
    }

    const updates: Record<string, unknown> = { updatedAt: Date.now() };
    if (args.name !== undefined) updates.name = args.name;
    if (args.description !== undefined) updates.description = args.description;

    await ctx.db.patch(args.id, updates);
    return await ctx.db.get(args.id);
  },
});

export const deleteProject = mutation({
  args: { id: v.id("projects"), userId: v.string() },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.id);
    if (!project || project.userId !== args.userId) {
      throw new Error("Project not found");
    }

    const files = await ctx.db
      .query("files")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.id))
      .collect();

    for (const file of files) {
      await ctx.db.delete(file._id);
    }

    await ctx.db.delete(args.id);
    return { success: true };
  },
});
