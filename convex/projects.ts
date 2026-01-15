import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Get a single project by ID
export const getProjectById = query({
  args: {
    id: v.id("projects"),
  },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.id);
    return project;
  },
});

// Get all projects for the current user
export const getUserProjects = query({
  args: {},
  handler: async (ctx) => {
    // Try to get identity, but work without auth if not configured
    let userId: string | null = null;
    try {
      const identity = await ctx.auth.getUserIdentity();
      userId = identity?.subject ?? null;
    } catch {
      // Auth not configured, continue without user filtering
      userId = null;
    }

    // If no auth, return all projects (or empty array for now)
    if (!userId) {
      // Return all projects when no auth is configured
      // Order by createdAt asc so new projects appear on the left (end of array in RTL)
      const allProjects = await ctx.db
        .query("projects")
        .withIndex("by_created_at")
        .order("asc")
        .collect();
      return allProjects;
    }

    // Get user's projects and sort by createdAt asc so new projects appear on the left
    const userProjects = await ctx.db
      .query("projects")
      .withIndex("by_user", (q) => q.eq("userId", userId!))
      .collect();
    
    // Sort by createdAt ascending (oldest first, newest last - appears on left in RTL)
    return userProjects.sort((a, b) => a.createdAt - b.createdAt);
  },
});

// Check if project name exists
export const checkProjectNameExists = query({
  args: {
    name: v.string(),
    excludeId: v.optional(v.id("projects")),
  },
  handler: async (ctx, args) => {
    // Try to get identity, but work without auth if not configured
    let userId: string | null = null;
    try {
      const identity = await ctx.auth.getUserIdentity();
      userId = identity?.subject ?? null;
    } catch {
      // Auth not configured
      userId = null;
    }

    // Check if name exists (case-insensitive)
    const nameLower = args.name.toLowerCase().trim();
    let allProjects;
    
    if (userId) {
      allProjects = await ctx.db
        .query("projects")
        .withIndex("by_user", (q) => q.eq("userId", userId!))
        .collect();
    } else {
      allProjects = await ctx.db
        .query("projects")
        .collect();
    }

    // Check if name exists (excluding current project if editing)
    const existing = allProjects.find(
      (project) =>
        project.name.toLowerCase().trim() === nameLower &&
        (!args.excludeId || project._id !== args.excludeId)
    );

    return existing !== undefined;
  },
});

// Create a new project
export const createProject = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Try to get identity, but work without auth if not configured
    let userId: string = "anonymous";
    try {
      const identity = await ctx.auth.getUserIdentity();
      userId = identity?.subject ?? "anonymous";
    } catch {
      // Auth not configured, use anonymous user
      userId = "anonymous";
    }

    // Check if name already exists (case-insensitive, trimmed)
    const nameToCheck = args.name.trim();
    if (!nameToCheck) {
      throw new Error("PROJECT_NAME_EMPTY");
    }
    
    const nameLower = nameToCheck.toLowerCase();
    let allProjects;
    
    if (userId !== "anonymous") {
      allProjects = await ctx.db
        .query("projects")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect();
    } else {
      allProjects = await ctx.db
        .query("projects")
        .collect();
    }

    // Check if any project has the same name (case-insensitive, trimmed)
    const nameExists = allProjects.some(
      (project) => project.name.trim().toLowerCase() === nameLower
    );

    if (nameExists) {
      throw new Error("PROJECT_NAME_EXISTS");
    }

    const projectId = await ctx.db.insert("projects", {
      userId,
      name: args.name,
      description: args.description,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return projectId;
  },
});

// Update a project
export const updateProject = mutation({
  args: {
    id: v.id("projects"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.id);
    if (!project) {
      throw new Error("Project not found");
    }

    // Try to get identity for authorization check
    let userId: string | null = null;
    try {
      const identity = await ctx.auth.getUserIdentity();
      userId = identity?.subject ?? null;
    } catch {
      // Auth not configured, allow updates
    }

    // If auth is configured, check ownership
    if (userId && project.userId !== userId) {
      throw new Error("Unauthorized");
    }

    // Check if new name already exists (if name is being changed)
    if (args.name && args.name.trim() !== project.name) {
      const nameLower = args.name.toLowerCase().trim();
      let allProjects;
      
      if (userId) {
        allProjects = await ctx.db
          .query("projects")
          .withIndex("by_user", (q) => q.eq("userId", userId!))
          .collect();
      } else {
        allProjects = await ctx.db
          .query("projects")
          .collect();
      }

      const nameExists = allProjects.some(
        (p) => p._id !== args.id && p.name.toLowerCase().trim() === nameLower
      );

      if (nameExists) {
        throw new Error("PROJECT_NAME_EXISTS");
      }
    }

    await ctx.db.patch(args.id, {
      name: args.name ?? project.name,
      description: args.description ?? project.description,
      updatedAt: Date.now(),
    });

    return args.id;
  },
});

// Delete a project
export const deleteProject = mutation({
  args: {
    id: v.id("projects"),
  },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.id);
    if (!project) {
      throw new Error("Project not found");
    }

    // Try to get identity for authorization check
    let userId: string | null = null;
    try {
      const identity = await ctx.auth.getUserIdentity();
      userId = identity?.subject ?? null;
    } catch {
      // Auth not configured, allow deletion
    }

    // If auth is configured, check ownership
    if (userId && project.userId !== userId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.delete(args.id);
    return args.id;
  },
});

// Search projects by name
export const searchProjects = query({
  args: {
    searchTerm: v.string(),
  },
  handler: async (ctx, args) => {
    // Try to get identity, but work without auth if not configured
    let userId: string | null = null;
    try {
      const identity = await ctx.auth.getUserIdentity();
      userId = identity?.subject ?? null;
    } catch {
      // Auth not configured, search all projects
    }

    let allProjects;
    if (userId) {
      // If auth is configured, filter by user
      allProjects = await ctx.db
        .query("projects")
        .withIndex("by_user", (q) => q.eq("userId", userId!))
        .collect();
    } else {
      // If no auth, get all projects
      allProjects = await ctx.db
        .query("projects")
        .collect();
    }

    if (!args.searchTerm.trim()) {
      return allProjects;
    }

    const searchLower = args.searchTerm.toLowerCase();
    return allProjects.filter(
      (project) =>
        project.name.toLowerCase().includes(searchLower) ||
        project.description?.toLowerCase().includes(searchLower)
    );
  },
});
