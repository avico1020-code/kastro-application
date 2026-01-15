import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Get all departments (global - shared across all projects)
export const getAllDepartments = query({
  args: {},
  handler: async (ctx) => {
    const departments = await ctx.db
      .query("departments")
      .withIndex("by_created_at")
      .order("asc")
      .collect();
    
    return departments;
  },
});

// Create a new department (global - shared across all projects)
export const createDepartment = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Check if name already exists (case-insensitive, trimmed)
    const nameToCheck = args.name.trim();
    if (!nameToCheck) {
      throw new Error("DEPARTMENT_NAME_EMPTY");
    }
    
    const nameLower = nameToCheck.toLowerCase();
    const existingDepartments = await ctx.db
      .query("departments")
      .collect();

    const nameExists = existingDepartments.some(
      (dept) => dept.name.trim().toLowerCase() === nameLower
    );

    if (nameExists) {
      throw new Error("DEPARTMENT_NAME_EXISTS");
    }

    const departmentId = await ctx.db.insert("departments", {
      name: args.name,
      description: args.description,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return departmentId;
  },
});

// Update a department
export const updateDepartment = mutation({
  args: {
    id: v.id("departments"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const department = await ctx.db.get(args.id);
    if (!department) {
      throw new Error("Department not found");
    }

    // Check if new name already exists (if name is being changed)
    if (args.name && args.name.trim() !== department.name) {
      const nameLower = args.name.toLowerCase().trim();
      const existingDepartments = await ctx.db
        .query("departments")
        .collect();

      const nameExists = existingDepartments.some(
        (d) => d._id !== args.id && d.name.trim().toLowerCase() === nameLower
      );

      if (nameExists) {
        throw new Error("DEPARTMENT_NAME_EXISTS");
      }
    }

    await ctx.db.patch(args.id, {
      name: args.name ?? department.name,
      description: args.description ?? department.description,
      updatedAt: Date.now(),
    });

    return args.id;
  },
});

// Delete a department
export const deleteDepartment = mutation({
  args: {
    id: v.id("departments"),
  },
  handler: async (ctx, args) => {
    const department = await ctx.db.get(args.id);
    if (!department) {
      throw new Error("Department not found");
    }

    await ctx.db.delete(args.id);
    return args.id;
  },
});

// Migration: Delete old departments with projectId field
// Run this once to clean up old data, then remove this function
export const migrateDeleteOldDepartments = mutation({
  args: {},
  handler: async (ctx) => {
    // Get all departments
    const allDepartments = await ctx.db.query("departments").collect();
    
    // Delete departments that have projectId field (old schema)
    let deletedCount = 0;
    for (const dept of allDepartments) {
      // Check if department has projectId field (old schema)
      if ("projectId" in dept) {
        await ctx.db.delete(dept._id);
        deletedCount++;
      }
    }
    
    return { deletedCount, message: `Deleted ${deletedCount} old departments with projectId` };
  },
});
