"use client";

import { use, useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddDepartmentDialog } from "@/components/AddDepartmentDialog";
import { EditDepartmentDialog } from "@/components/EditDepartmentDialog";
import { useToast } from "@/hooks/use-toast";

export default function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const projectId = resolvedParams.id as Id<"projects">;
  
  // Get all projects and find the specific one (getProjectById might not be loaded yet)
  // This avoids errors when Convex dev hasn't loaded the new function
  const allProjects = useQuery(api.projects.getUserProjects);
  const project = allProjects?.find((p) => p._id === projectId);
  
  // Get all departments (global - shared across all projects)
  // Will be empty array if function not available yet (Convex dev needs to load it)
  const departmentsResult = useQuery(api.departments.getAllDepartments);
  const departments = departmentsResult ?? [];
  const deleteDepartment = useMutation(api.departments.deleteDepartment);
  const { toast } = useToast();

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<Id<"departments"> | null>(null);
  const [editingDepartment, setEditingDepartment] = useState<{
    id: Id<"departments">;
    name: string;
    description?: string;
  } | null>(null);

  if (project === undefined) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center">
        <p className="text-black">טוען...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-black mb-4">הפרויקט לא נמצא</p>
          <Button
            onClick={() => router.push("/")}
            className="bg-gray-200 hover:bg-gray-300 text-black border border-black rounded-md"
          >
            חזור לדף הבית
          </Button>
        </div>
      </div>
    );
  }

  const handleEdit = (e: React.MouseEvent, department: { _id: Id<"departments">; name: string; description?: string }) => {
    e.stopPropagation();
    setEditingDepartment({
      id: department._id,
      name: department.name,
      description: department.description,
    });
    setShowEditDialog(true);
  };

  const handleDelete = async (e: React.MouseEvent, departmentId: Id<"departments">) => {
    e.stopPropagation();
    if (!confirm("האם אתה בטוח שברצונך למחוק את המדור?")) {
      return;
    }

    try {
      await deleteDepartment({ id: departmentId });
      // If deleted department was selected, clear selection
      if (selectedDepartmentId === departmentId) {
        setSelectedDepartmentId(null);
      }
      toast({
        title: "הצלחה! ✅",
        description: "המדור נמחק בהצלחה",
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: "שגיאה",
        description: "לא ניתן למחוק את המדור",
        variant: "destructive",
      });
    }
  };

  const handleDepartmentClick = (departmentId: Id<"departments">) => {
    // Toggle selection - if already selected, deselect
    setSelectedDepartmentId(selectedDepartmentId === departmentId ? null : departmentId);
  };

  const selectedDepartment = departments?.find((d) => d._id === selectedDepartmentId);

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      <div className="container mx-auto px-6 py-8">
        {/* Header with back button and project name */}
        <div className="flex items-center justify-between mb-6">
          <Button
            onClick={() => router.push("/")}
            variant="ghost"
            className="bg-gray-200 hover:bg-gray-300 text-black border border-black rounded-md"
          >
            <ArrowRight className="w-4 h-4 ml-2" />
            חזור
          </Button>
          <h1 className="text-3xl font-bold text-black text-center flex-1">{project.name}</h1>
          <div className="w-[100px]"></div> {/* Spacer for centering */}
        </div>

        {/* Departments section */}
        <div className="mb-8">
          {/* Departments list with add button */}
          <div className="flex flex-wrap gap-4">
            {departments.map((department) => (
              <div
                key={department._id}
                onClick={() => handleDepartmentClick(department._id)}
                className={`bg-gray-200 hover:bg-gray-300 text-black border-2 border-black rounded-lg min-w-[200px] flex flex-col relative group cursor-pointer transition-all ${
                  selectedDepartmentId === department._id ? "ring-2 ring-blue-500 ring-offset-2" : ""
                }`}
              >
                {/* Header with name and action buttons */}
                <div className="flex items-center justify-between p-3 border-b border-black/20">
                  <h3 className="text-base font-semibold text-black flex-1 text-right">{department.name}</h3>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => handleEdit(e, department)}
                      className="h-6 w-6 p-0 hover:bg-gray-400 text-black"
                      aria-label="ערוך מדור"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => handleDelete(e, department._id)}
                      className="h-6 w-6 p-0 hover:bg-red-300 text-black"
                      aria-label="מחק מדור"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {/* Description area */}
                {department.description && (
                  <div className="p-3 text-right">
                    <p className="text-sm text-black/70">{department.description}</p>
                  </div>
                )}
              </div>
            ))}
            
            {/* Add department button - after all departments (RTL) */}
            <Button
              onClick={() => setShowAddDialog(true)}
              className="bg-gray-200 hover:bg-gray-300 text-black border-2 border-black rounded-lg min-w-[200px] h-[100px] flex flex-col items-center justify-center gap-2"
            >
              <Plus className="w-6 h-6" />
              <span className="text-base font-semibold">הוסף מדור</span>
            </Button>
          </div>
        </div>

        {/* Selected department content area */}
        {selectedDepartment && (
          <div className="mt-8 bg-white border-2 border-black rounded-lg p-6">
            <h2 className="text-2xl font-bold text-black mb-4">{selectedDepartment.name}</h2>
            {selectedDepartment.description && (
              <p className="text-lg text-black/70 mb-6">{selectedDepartment.description}</p>
            )}
            <div className="text-black">
              <p>תוכן המדור יופיע כאן. (יתוכנן בהמשך)</p>
            </div>
          </div>
        )}
      </div>

      {/* Add Department Dialog */}
      <AddDepartmentDialog open={showAddDialog} onOpenChange={setShowAddDialog} projectId={projectId} />

      {/* Edit Department Dialog */}
      {editingDepartment && (
        <EditDepartmentDialog
          open={showEditDialog}
          onOpenChange={setShowEditDialog}
          departmentId={editingDepartment.id}
          currentName={editingDepartment.name}
          currentDescription={editingDepartment.description}
        />
      )}
    </div>
  );
}
