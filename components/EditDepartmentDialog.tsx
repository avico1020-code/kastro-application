"use client";

import { useState, useEffect } from "react";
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

interface EditDepartmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  departmentId: Id<"departments"> | null;
  currentName: string;
  currentDescription?: string;
}

export function EditDepartmentDialog({
  open,
  onOpenChange,
  departmentId,
  currentName,
  currentDescription,
}: EditDepartmentDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const updateDepartment = useMutation(api.departments.updateDepartment);
  const { toast } = useToast();

  useEffect(() => {
    if (open && departmentId) {
      setName(currentName);
      setDescription(currentDescription || "");
    }
  }, [open, departmentId, currentName, currentDescription]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!departmentId || !name.trim()) {
      toast({
        title: "שגיאה",
        description: "שם המדור הוא שדה חובה",
        variant: "destructive",
      });
      return;
    }

    try {
      await updateDepartment({
        id: departmentId,
        name: name.trim(),
        description: description.trim() || undefined,
      });
      toast({
        title: "הצלחה! ✅",
        description: "המדור עודכן בהצלחה",
        duration: 3000,
      });
      onOpenChange(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (errorMessage.includes("DEPARTMENT_NAME_EXISTS") || errorMessage === "DEPARTMENT_NAME_EXISTS") {
        toast({
          title: "שגיאה",
          description: `קיים כבר מדור בשם "${name.trim()}". אנא בחר שם אחר.`,
          variant: "destructive",
          duration: 5000,
        });
      } else {
        toast({
          title: "שגיאה",
          description: "לא ניתן לעדכן את המדור",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>ערוך מדור</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-dept-name">שם המדור *</Label>
              <Input
                id="edit-dept-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="הכנס שם מדור"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-dept-description">תיאור (אופציונלי)</Label>
              <Input
                id="edit-dept-description"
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
            <Button type="submit">שמור שינויים</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
