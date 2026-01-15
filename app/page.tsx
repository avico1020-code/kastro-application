"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";
import { Settings, Search, Plus, User, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AddProjectDialog } from "@/components/AddProjectDialog";
import { EditProjectDialog } from "@/components/EditProjectDialog";
import { AIChatPanel } from "@/components/AIChatPanel";
import Link from "next/link";
import { useMutation } from "convex/react";
import { Id } from "@/convex/_generated/dataModel";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  // Check if Clerk is enabled (only use hooks if ClerkProvider exists)
  const clerkEnabled = typeof window !== "undefined" && !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const user = null; // No auth for now
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingProject, setEditingProject] = useState<{
    id: Id<"projects">;
    name: string;
    description?: string;
  } | null>(null);
  const [showSearch, setShowSearch] = useState(false);
  const deleteProject = useMutation(api.projects.deleteProject);
  const { toast } = useToast();

  // Get projects - use search if search term exists, otherwise get all
  const allProjects = useQuery(api.projects.getUserProjects);
  const searchResults = useQuery(
    api.projects.searchProjects,
    searchTerm.trim() ? { searchTerm: searchTerm.trim() } : "skip"
  );

  const projects = searchTerm.trim() ? searchResults ?? [] : allProjects ?? [];

  const handleProjectClick = (projectId: string) => {
    router.push(`/project/${projectId}`);
  };

  const handleEdit = (e: React.MouseEvent, project: { _id: Id<"projects">; name: string; description?: string }) => {
    e.stopPropagation();
    setEditingProject({
      id: project._id,
      name: project.name,
      description: project.description,
    });
    setShowEditDialog(true);
  };

  const handleDelete = async (e: React.MouseEvent, projectId: Id<"projects">) => {
    e.stopPropagation();
    if (!confirm("האם אתה בטוח שברצונך למחוק את הפרויקט?")) {
      return;
    }

    try {
      await deleteProject({ id: projectId });
      toast({
        title: "הצלחה! ✅",
        description: "הפרויקט נמחק בהצלחה",
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: "שגיאה",
        description: "לא ניתן למחוק את הפרויקט",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      {/* Header */}
      <header className="bg-white border-b border-black sticky top-0 z-40">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            {/* Left side - Settings */}
            <Button
              variant="ghost"
              className="bg-gray-200 hover:bg-gray-300 text-black border border-black rounded-md"
              onClick={() => router.push("/settings")}
            >
              <Settings className="w-5 h-5 ml-2" />
              הגדרות
            </Button>

            {/* Center - Search and Add Project */}
            <div className="flex items-center gap-2 flex-1 justify-center max-w-2xl">
              {showSearch ? (
                <div className="flex items-center gap-2 w-full">
                  <Input
                    type="text"
                    placeholder="חיפוש פרויקט..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 border-black text-black bg-white"
                    autoFocus
                  />
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setShowSearch(false);
                      setSearchTerm("");
                    }}
                    className="bg-gray-200 hover:bg-gray-300 text-black border border-black rounded-md"
                  >
                    ביטול
                  </Button>
                </div>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    onClick={() => setShowSearch(true)}
                    className="bg-gray-200 hover:bg-gray-300 text-black border border-black rounded-md"
                  >
                    <Search className="w-5 h-5 ml-2" />
                    חיפוש פרויקט
                  </Button>
                  <Button
                    onClick={() => setShowAddDialog(true)}
                    className="bg-gray-200 hover:bg-gray-300 text-black border border-black rounded-md"
                  >
                    <Plus className="w-5 h-5 ml-2" />
                    הוסף פרויקט חדש
                  </Button>
                </>
              )}
            </div>

            {/* Right side - Profile */}
            {user ? (
              <Link
                href="/profile"
                className="flex items-center gap-2 bg-gray-200 hover:bg-gray-300 text-black border border-black rounded-md px-4 py-2 transition-colors"
              >
                <User className="w-5 h-5" />
                <span>{user.firstName || user.emailAddresses[0]?.emailAddress.split("@")[0]}</span>
              </Link>
            ) : (
              <Button
                variant="ghost"
                className="bg-gray-200 hover:bg-gray-300 text-black border border-black rounded-md"
                onClick={() => router.push("/sign-in")}
              >
                התחברות
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-73px)]">
        {/* Projects Grid - Left side (80%) */}
        <div className="flex-1 overflow-y-auto p-6">
          {projects.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <p className="text-xl text-black mb-4">אין פרויקטים עדיין</p>
                <Button
                  onClick={() => setShowAddDialog(true)}
                  className="bg-gray-200 hover:bg-gray-300 text-black border border-black rounded-md"
                >
                  <Plus className="w-5 h-5 ml-2" />
                  הוסף פרויקט ראשון
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-4 auto-rows-fr">
              {projects.map((project) => (
                <div
                  key={project._id}
                  onClick={() => handleProjectClick(project._id)}
                  className="bg-gray-200 hover:bg-gray-300 text-black border-2 border-black rounded-lg text-right transition-all hover:scale-105 min-h-[50px] flex flex-col relative group cursor-pointer"
                >
                  {/* Header with name and action buttons */}
                  <div className="flex items-center justify-between p-3 border-b border-black/20">
                    <h3 className="text-base font-semibold text-black flex-1 text-right">{project.name}</h3>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(e, project);
                        }}
                        className="h-6 w-6 p-0 hover:bg-gray-400 text-black"
                        aria-label="ערוך פרויקט"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(e, project._id);
                        }}
                        className="h-6 w-6 p-0 hover:bg-red-300 text-black"
                        aria-label="מחק פרויקט"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {/* Description area */}
                  <div className="flex-1 p-3 text-right">
                    {project.description && (
                      <p className="text-sm text-black/70 line-clamp-3">{project.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI Chat Panel - Right side (20%) */}
        <div className="w-[20%] min-w-[250px]">
          <AIChatPanel />
        </div>
      </div>

      {/* Add Project Dialog */}
      <AddProjectDialog open={showAddDialog} onOpenChange={setShowAddDialog} />

      {/* Edit Project Dialog */}
      {editingProject && (
        <EditProjectDialog
          open={showEditDialog}
          onOpenChange={setShowEditDialog}
          projectId={editingProject.id}
          currentName={editingProject.name}
          currentDescription={editingProject.description}
        />
      )}
    </div>
  );
}
