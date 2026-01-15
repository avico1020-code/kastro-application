"use client";

import { useState, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface EditProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: Id<"projects"> | null;
  currentName: string;
  currentDescription?: string;
}

export function EditProjectDialog({
  open,
  onOpenChange,
  projectId,
  currentName,
  currentDescription,
}: EditProjectDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const updateProject = useMutation(api.projects.updateProject);
  const { toast } = useToast();
  
  // Note: Real-time name checking is disabled to avoid errors when Convex dev is not running
  // Name validation will be performed in the mutation instead
  const nameExists = false;

  useEffect(() => {
    if (open && projectId) {
      setName(currentName);
      setDescription(currentDescription || "");
    }
  }, [open, projectId, currentName, currentDescription]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId || !name.trim()) {
      toast({
        title: "שגיאה",
        description: "שם הפרויקט הוא שדה חובה",
        variant: "destructive",
      });
      return;
    }

    // Check if name exists (only if name changed)
    if (name.trim() !== currentName && nameExists) {
      toast({
        title: "שגיאה",
        description: `קיים כבר פרויקט בשם "${name.trim()}". אנא בחר שם אחר.`,
        variant: "destructive",
        duration: 5000,
      });
      return;
    }

    try {
      await updateProject({
        id: projectId,
        name: name.trim(),
        description: description.trim() || undefined,
      });
      toast({
        title: "הצלחה! ✅",
        description: "הפרויקט עודכן בהצלחה",
        duration: 3000,
      });
      onOpenChange(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      if (errorMessage === "PROJECT_NAME_EXISTS") {
        toast({
          title: "שגיאה",
          description: `קיים כבר פרויקט בשם "${name.trim()}". אנא בחר שם אחר.`,
          variant: "destructive",
          duration: 5000,
        });
      } else {
        toast({
          title: "שגיאה",
          description: "לא ניתן לעדכן את הפרויקט",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>ערוך פרויקט</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">שם הפרויקט *</Label>
              <Input
                id="edit-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="הכנס שם פרויקט"
                required
                className={nameExists ? "border-red-500 focus:border-red-500" : ""}
              />
              {nameExists && name.trim() && name.trim() !== currentName && (
                <p className="text-sm text-red-500">⚠️ קיים כבר פרויקט בשם זה</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-description">תיאור (אופציונלי)</Label>
              <Input
                id="edit-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="הכנס תיאור לפרויקט"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              ביטול
            </Button>
            <Button type="submit">שמור שינויים</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
