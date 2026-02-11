"use client";

import { useState } from "react";
import useSWR from "swr";
import { Plus, Trash2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/page-header";
import { inventoryApi } from "@/lib/api";
import type { InventoryItem } from "@/lib/types";

interface InventoryFormData {
  ingredient_id: string;
  name: string;
  quantity: number;
  unit: string;
}

function InventoryFormDialog({
  open,
  onOpenChange,
  onSubmit,
  initialData,
  isEdit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: InventoryFormData) => Promise<void>;
  initialData?: InventoryItem;
  isEdit?: boolean;
}) {
  const [formData, setFormData] = useState<InventoryFormData>({
    ingredient_id: initialData?.ingredient_id || "",
    name: initialData?.name || "",
    quantity: initialData?.quantity || 0,
    unit: initialData?.unit || "",
  });
  const [loading, setLoading] = useState(false);

  const updateField = (field: keyof InventoryFormData, value: unknown) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.ingredient_id.trim() || !formData.name.trim()) {
      toast.error("Ingredient ID and name are required");
      return;
    }
    if (!formData.unit.trim()) {
      toast.error("Unit is required");
      return;
    }
    setLoading(true);
    try {
      await onSubmit(formData);
      onOpenChange(false);
    } catch {
      // handled by caller
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Inventory Item" : "Add Inventory Item"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the inventory item details below."
              : "Fill in the details to add a new inventory item."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="ingredient_id">Ingredient ID</Label>
            <Input
              id="ingredient_id"
              value={formData.ingredient_id}
              onChange={(e) => updateField("ingredient_id", e.target.value)}
              placeholder="e.g., espresso_shot"
              disabled={isEdit}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="e.g., Espresso Shot"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                min="0"
                step="0.1"
                value={formData.quantity}
                onChange={(e) =>
                  updateField("quantity", parseFloat(e.target.value) || 0)
                }
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="unit">Unit</Label>
              <Input
                id="unit"
                value={formData.unit}
                onChange={(e) => updateField("unit", e.target.value)}
                placeholder="e.g., g, ml, shots"
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? "Saving..." : isEdit ? "Update" : "Add Item"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function getStockLevel(quantity: number): {
  label: string;
  color: string;
  percent: number;
} {
  if (quantity <= 0)
    return { label: "Out of Stock", color: "destructive", percent: 0 };
  if (quantity < 100)
    return { label: "Low", color: "destructive", percent: 15 };
  if (quantity < 500) return { label: "Medium", color: "warning", percent: 45 };
  if (quantity < 2000)
    return { label: "Good", color: "default", percent: 70 };
  return { label: "Full", color: "success", percent: 100 };
}

export default function InventoryPage() {
  const {
    data: inventory,
    isLoading,
    mutate,
  } = useSWR<InventoryItem[]>("inventory", inventoryApi.getAll, {
    fallbackData: [],
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [editItem, setEditItem] = useState<InventoryItem | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleCreate = async (data: InventoryFormData) => {
    try {
      await inventoryApi.create(data as InventoryItem);
      toast.success("Inventory item added successfully");
      mutate();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed to add inventory item";
      toast.error(msg);
      throw err;
    }
  };

  const handleUpdate = async (data: InventoryFormData) => {
    if (!editItem) return;
    try {
      await inventoryApi.update(editItem.ingredient_id, data);
      toast.success("Inventory item updated successfully");
      setEditItem(null);
      mutate();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        "Failed to update inventory item";
      toast.error(msg);
      throw err;
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await inventoryApi.delete(id);
      toast.success("Inventory item deleted successfully");
      setDeleteConfirm(null);
      mutate();
    } catch {
      toast.error("Failed to delete inventory item");
    }
  };

  const totalItems = inventory?.length || 0;
  const lowStockCount =
    inventory?.filter((i) => i.quantity < 100).length || 0;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Inventory"
        description="Manage ingredients and stock levels"
      >
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Item
        </Button>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">Total Ingredients</div>
            <div className="text-2xl font-bold text-foreground">{totalItems}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">Low Stock</div>
            <div className="text-2xl font-bold text-destructive">
              {lowStockCount}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">Well Stocked</div>
            <div className="text-2xl font-bold text-foreground">
              {totalItems - lowStockCount}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Inventory Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Inventory Items</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : inventory && inventory.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ingredient ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Stock Level</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inventory.map((item) => {
                  const stock = getStockLevel(item.quantity);
                  return (
                    <TableRow key={item.ingredient_id}>
                      <TableCell className="font-mono text-xs text-foreground">
                        {item.ingredient_id}
                      </TableCell>
                      <TableCell className="font-medium text-foreground">
                        {item.name}
                      </TableCell>
                      <TableCell className="font-semibold text-foreground">
                        {item.quantity.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {item.unit}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress
                            value={stock.percent}
                            className="h-2 w-16"
                          />
                          <Badge
                            variant={
                              stock.color === "destructive"
                                ? "destructive"
                                : stock.color === "success"
                                  ? "default"
                                  : "secondary"
                            }
                            className={
                              stock.color === "success"
                                ? "bg-success text-success-foreground"
                                : stock.color === "warning"
                                  ? "bg-warning text-warning-foreground"
                                  : ""
                            }
                          >
                            {stock.label}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setEditItem(item)}
                            title="Edit item"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              setDeleteConfirm(item.ingredient_id)
                            }
                            title="Delete item"
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No inventory items yet. Add ingredients to get started.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <InventoryFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreate}
      />

      {/* Edit Dialog */}
      {editItem && (
        <InventoryFormDialog
          open={!!editItem}
          onOpenChange={(open) => !open && setEditItem(null)}
          onSubmit={handleUpdate}
          initialData={editItem}
          isEdit
        />
      )}

      {/* Delete Confirmation */}
      <Dialog
        open={!!deleteConfirm}
        onOpenChange={(open) => !open && setDeleteConfirm(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Inventory Item</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this inventory item? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
