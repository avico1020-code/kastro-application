"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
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

interface AddProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddProjectDialog({ open, onOpenChange }: AddProjectDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const createProject = useMutation(api.projects.createProject);
  const { toast } = useToast();
  
  // Note: Real-time name checking is disabled to avoid errors when Convex dev is not running
  // Name validation will be performed in the mutation instead
  const nameExists = false;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast({
        title: "שגיאה",
        description: "שם הפרויקט הוא שדה חובה",
        variant: "destructive",
      });
      return;
    }

    // Check if name exists
    if (nameExists) {
      toast({
        title: "שגיאה",
        description: `קיים כבר פרויקט בשם "${name.trim()}". אנא בחר שם אחר.`,
        variant: "destructive",
        duration: 5000,
      });
      return;
    }

    try {
      await createProject({
        name: name.trim(),
        description: description.trim() || undefined,
      });
      toast({
        title: "הצלחה! ✅",
        description: "הפרויקט נוצר בהצלחה",
        duration: 3000,
      });
      setName("");
      setDescription("");
      onOpenChange(false);
    } catch (error) {
      // Handle different error types
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      if (errorMessage.includes("PROJECT_NAME_EXISTS") || errorMessage === "PROJECT_NAME_EXISTS") {
        toast({
          title: "שגיאה - שם כפול",
          description: `קיים כבר פרויקט בשם "${name.trim()}". אנא בחר שם אחר.`,
          variant: "destructive",
          duration: 5000,
        });
        // Don't close dialog, let user fix the name
        return;
      } else if (errorMessage.includes("PROJECT_NAME_EMPTY") || errorMessage === "PROJECT_NAME_EMPTY") {
        toast({
          title: "שגיאה",
          description: "שם הפרויקט לא יכול להיות ריק",
          variant: "destructive",
        });
        return;
      } else {
        console.error("Error creating project:", error);
        toast({
          title: "שגיאה",
          description: errorMessage || "לא ניתן ליצור את הפרויקט. נסה שוב מאוחר יותר.",
          variant: "destructive",
          duration: 5000,
        });
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>הוסף פרויקט חדש</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">שם הפרויקט *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="הכנס שם פרויקט"
                required
                className={nameExists ? "border-red-500 focus:border-red-500" : ""}
              />
              {nameExists && name.trim() && (
                <p className="text-sm text-red-500">⚠️ קיים כבר פרויקט בשם זה</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">תיאור (אופציונלי)</Label>
              <Input
                id="description"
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
            <Button type="submit">צור פרויקט</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
