"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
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

interface AddDepartmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: Id<"projects">; // Kept for compatibility but not used in mutation
}

export function AddDepartmentDialog({ open, onOpenChange, projectId }: AddDepartmentDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const createDepartment = useMutation(api.departments.createDepartment);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast({
        title: "שגיאה",
        description: "שם המדור הוא שדה חובה",
        variant: "destructive",
      });
      return;
    }

    try {
      await createDepartment({
        name: name.trim(),
        description: description.trim() || undefined,
      });
      toast({
        title: "הצלחה! ✅",
        description: "המדור נוצר בהצלחה",
        duration: 3000,
      });
      setName("");
      setDescription("");
      onOpenChange(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      if (errorMessage.includes("DEPARTMENT_NAME_EXISTS") || errorMessage === "DEPARTMENT_NAME_EXISTS") {
        toast({
          title: "שגיאה - שם כפול",
          description: `קיים כבר מדור בשם "${name.trim()}". אנא בחר שם אחר.`,
          variant: "destructive",
          duration: 5000,
        });
        return;
      } else if (errorMessage.includes("DEPARTMENT_NAME_EMPTY") || errorMessage === "DEPARTMENT_NAME_EMPTY") {
        toast({
          title: "שגיאה",
          description: "שם המדור לא יכול להיות ריק",
          variant: "destructive",
        });
        return;
      } else {
        console.error("Error creating department:", error);
        toast({
          title: "שגיאה",
          description: errorMessage || "לא ניתן ליצור את המדור. נסה שוב מאוחר יותר.",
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
          <DialogTitle>הוסף מדור חדש</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="dept-name">שם המדור *</Label>
              <Input
                id="dept-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="הכנס שם מדור"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="dept-description">תיאור (אופציונלי)</Label>
              <Input
                id="dept-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="הכנס תיאור למדור"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              ביטול
            </Button>
            <Button type="submit">צור מדור</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
