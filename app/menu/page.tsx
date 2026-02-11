"use client";

import { useState } from "react";
import useSWR from "swr";
import { Plus, Trash2, Pencil, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/page-header";
import { menuApi, inventoryApi } from "@/lib/api";
import type { MenuItem, MenuItemIngredient, InventoryItem } from "@/lib/types";

interface MenuFormData {
  product_id: string;
  name: string;
  description: string;
  price: number;
  ingredients: MenuItemIngredient[];
}

function MenuFormDialog({
  open,
  onOpenChange,
  onSubmit,
  inventoryItems,
  initialData,
  isEdit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: MenuFormData) => Promise<void>;
  inventoryItems: InventoryItem[];
  initialData?: MenuItem;
  isEdit?: boolean;
}) {
  const [formData, setFormData] = useState<MenuFormData>({
    product_id: initialData?.product_id || "",
    name: initialData?.name || "",
    description: initialData?.description || "",
    price: initialData?.price || 0,
    ingredients: initialData?.ingredients || [
      { ingredient_id: "", quantity: 0 },
    ],
  });
  const [loading, setLoading] = useState(false);

  const updateField = (field: keyof MenuFormData, value: unknown) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const addIngredient = () => {
    setFormData((prev) => ({
      ...prev,
      ingredients: [
        ...prev.ingredients,
        { ingredient_id: "", quantity: 0 },
      ],
    }));
  };

  const removeIngredient = (index: number) => {
    if (formData.ingredients.length > 1) {
      setFormData((prev) => ({
        ...prev,
        ingredients: prev.ingredients.filter((_, i) => i !== index),
      }));
    }
  };

  const updateIngredient = (
    index: number,
    field: keyof MenuItemIngredient,
    value: string | number
  ) => {
    setFormData((prev) => {
      const updated = [...prev.ingredients];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, ingredients: updated };
    });
  };

  const handleSubmit = async () => {
    if (!formData.product_id.trim() || !formData.name.trim()) {
      toast.error("Product ID and name are required");
      return;
    }
    if (formData.price <= 0) {
      toast.error("Price must be greater than 0");
      return;
    }
    const validIngredients = formData.ingredients.filter(
      (i) => i.ingredient_id && i.quantity > 0
    );
    if (validIngredients.length === 0) {
      toast.error("At least one valid ingredient is required");
      return;
    }
    setLoading(true);
    try {
      await onSubmit({ ...formData, ingredients: validIngredients });
      onOpenChange(false);
    } catch {
      // handled by caller
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Menu Item" : "Add Menu Item"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the menu item details below."
              : "Fill in the details to add a new menu item."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="product_id">Product ID</Label>
              <Input
                id="product_id"
                value={formData.product_id}
                onChange={(e) => updateField("product_id", e.target.value)}
                placeholder="e.g., latte"
                disabled={isEdit}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="price">Price ($)</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) =>
                  updateField("price", parseFloat(e.target.value) || 0)
                }
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="e.g., Caffe Latte"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Short description of the item"
              rows={2}
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label>Ingredients</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addIngredient}
              >
                <Plus className="mr-1 h-3 w-3" />
                Add
              </Button>
            </div>
            {formData.ingredients.map((ing, index) => (
              <div key={index} className="flex items-center gap-2">
                <Select
                  value={ing.ingredient_id}
                  onValueChange={(val) =>
                    updateIngredient(index, "ingredient_id", val)
                  }
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select ingredient" />
                  </SelectTrigger>
                  <SelectContent>
                    {inventoryItems.map((inv) => (
                      <SelectItem
                        key={inv.ingredient_id}
                        value={inv.ingredient_id}
                      >
                        {inv.name} ({inv.unit})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  min="0"
                  step="0.1"
                  className="w-24"
                  value={ing.quantity}
                  onChange={(e) =>
                    updateIngredient(
                      index,
                      "quantity",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  placeholder="Qty"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeIngredient(index)}
                  disabled={formData.ingredients.length === 1}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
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

export default function MenuPage() {
  const {
    data: menuItems,
    isLoading,
    mutate,
  } = useSWR<MenuItem[]>("menu", menuApi.getAll, { fallbackData: [] });
  const { data: inventory } = useSWR<InventoryItem[]>(
    "inventory",
    inventoryApi.getAll,
    { fallbackData: [] }
  );

  const [createOpen, setCreateOpen] = useState(false);
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const inventoryMap = new Map(
    inventory?.map((i) => [i.ingredient_id, i]) || []
  );

  const handleCreate = async (data: MenuFormData) => {
    try {
      await menuApi.create(data);
      toast.success("Menu item added successfully");
      mutate();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed to add menu item";
      toast.error(msg);
      throw err;
    }
  };

  const handleUpdate = async (data: MenuFormData) => {
    if (!editItem) return;
    try {
      await menuApi.update(editItem.product_id, data);
      toast.success("Menu item updated successfully");
      setEditItem(null);
      mutate();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed to update menu item";
      toast.error(msg);
      throw err;
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await menuApi.delete(id);
      toast.success("Menu item deleted successfully");
      setDeleteConfirm(null);
      mutate();
    } catch {
      toast.error("Failed to delete menu item");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Menu" description="Manage your coffee shop menu">
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Item
        </Button>
      </PageHeader>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Menu Items</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : menuItems && menuItems.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Ingredients</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {menuItems.map((item) => (
                  <TableRow key={item.product_id}>
                    <TableCell className="font-mono text-xs text-foreground">
                      {item.product_id}
                    </TableCell>
                    <TableCell className="font-medium text-foreground">
                      {item.name}
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate text-muted-foreground text-sm">
                      {item.description}
                    </TableCell>
                    <TableCell className="font-semibold text-foreground">
                      ${item.price.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {item.ingredients?.map((ing) => {
                          const invItem = inventoryMap.get(ing.ingredient_id);
                          return (
                            <Badge
                              key={ing.ingredient_id}
                              variant="secondary"
                              className="text-xs"
                            >
                              {invItem?.name || ing.ingredient_id}: {ing.quantity}
                              {invItem?.unit ? ` ${invItem.unit}` : ""}
                            </Badge>
                          );
                        })}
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
                          onClick={() => setDeleteConfirm(item.product_id)}
                          title="Delete item"
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No menu items yet. Add your first product to get started.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <MenuFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreate}
        inventoryItems={inventory || []}
      />

      {/* Edit Dialog */}
      {editItem && (
        <MenuFormDialog
          open={!!editItem}
          onOpenChange={(open) => !open && setEditItem(null)}
          onSubmit={handleUpdate}
          inventoryItems={inventory || []}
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
            <DialogTitle>Delete Menu Item</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this menu item? This action cannot
              be undone.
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
