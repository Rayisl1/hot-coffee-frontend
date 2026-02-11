"use client";

import { useState } from "react";
import useSWR from "swr";
import { Plus, Trash2, CheckCircle, Pencil, X } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/page-header";
import { ordersApi, menuApi } from "@/lib/api";
import type { Order, MenuItem, OrderItem } from "@/lib/types";

interface OrderFormData {
  customer_name: string;
  items: OrderItem[];
}

function OrderFormDialog({
  open,
  onOpenChange,
  onSubmit,
  menuItems,
  initialData,
  isEdit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: OrderFormData) => Promise<void>;
  menuItems: MenuItem[];
  initialData?: Order;
  isEdit?: boolean;
}) {
  const [customerName, setCustomerName] = useState(
    initialData?.customer_name || ""
  );
  const [items, setItems] = useState<OrderItem[]>(
    initialData?.items || [{ product_id: "", quantity: 1 }]
  );
  const [loading, setLoading] = useState(false);

  const addItem = () => {
    setItems([...items, { product_id: "", quantity: 1 }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const updateItem = (
    index: number,
    field: keyof OrderItem,
    value: string | number
  ) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  };

  const handleSubmit = async () => {
    if (!customerName.trim()) {
      toast.error("Customer name is required");
      return;
    }
    const validItems = items.filter((i) => i.product_id && i.quantity > 0);
    if (validItems.length === 0) {
      toast.error("At least one valid item is required");
      return;
    }
    setLoading(true);
    try {
      await onSubmit({ customer_name: customerName, items: validItems });
      onOpenChange(false);
      setCustomerName("");
      setItems([{ product_id: "", quantity: 1 }]);
    } catch {
      // error handled by caller
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Order" : "Create New Order"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the order details below."
              : "Fill in the details to create a new order."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="customer_name">Customer Name</Label>
            <Input
              id="customer_name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Enter customer name"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label>Order Items</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addItem}
              >
                <Plus className="mr-1 h-3 w-3" />
                Add Item
              </Button>
            </div>

            {items.map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <Select
                  value={item.product_id}
                  onValueChange={(val) => updateItem(index, "product_id", val)}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    {menuItems.map((mi) => (
                      <SelectItem key={mi.product_id} value={mi.product_id}>
                        {mi.name} (${mi.price.toFixed(2)})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  min="1"
                  className="w-20"
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(index, "quantity", parseInt(e.target.value) || 1)
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeItem(index)}
                  disabled={items.length === 1}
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
            {loading ? "Saving..." : isEdit ? "Update Order" : "Create Order"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function OrdersPage() {
  const {
    data: orders,
    isLoading,
    mutate,
  } = useSWR<Order[]>("orders", ordersApi.getAll, { fallbackData: [] });
  const { data: menuItems } = useSWR<MenuItem[]>("menu", menuApi.getAll, {
    fallbackData: [],
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [editOrder, setEditOrder] = useState<Order | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "open" | "closed">("all");

  const handleCreate = async (data: OrderFormData) => {
    try {
      await ordersApi.create(data);
      toast.success("Order created successfully");
      mutate();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : (err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed to create order";
      toast.error(msg);
      throw err;
    }
  };

  const handleUpdate = async (data: OrderFormData) => {
    if (!editOrder) return;
    try {
      await ordersApi.update(editOrder.order_id, data);
      toast.success("Order updated successfully");
      setEditOrder(null);
      mutate();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : (err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed to update order";
      toast.error(msg);
      throw err;
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await ordersApi.delete(id);
      toast.success("Order deleted successfully");
      setDeleteConfirm(null);
      mutate();
    } catch {
      toast.error("Failed to delete order");
    }
  };

  const handleClose = async (id: string) => {
    try {
      await ordersApi.close(id);
      toast.success("Order closed successfully");
      mutate();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed to close order";
      toast.error(msg);
    }
  };

  const filteredOrders =
    filter === "all"
      ? orders
      : orders?.filter((o) => o.status === filter) || [];

  const menuItemsMap = new Map(
    menuItems?.map((m) => [m.product_id, m]) || []
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Orders" description="Manage customer orders">
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Order
        </Button>
      </PageHeader>

      {/* Filter */}
      <div className="flex items-center gap-2">
        {(["all", "open", "closed"] as const).map((f) => (
          <Button
            key={f}
            variant={filter === f ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(f)}
            className="capitalize"
          >
            {f}
            {f !== "all" && (
              <Badge
                variant="secondary"
                className="ml-1.5 bg-background/20 text-inherit"
              >
                {orders?.filter((o) =>
                  f === "all" ? true : o.status === f
                ).length || 0}
              </Badge>
            )}
          </Button>
        ))}
      </div>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {filter === "all" ? "All" : filter.charAt(0).toUpperCase() + filter.slice(1)} Orders
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : filteredOrders && filteredOrders.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.order_id}>
                    <TableCell className="font-mono text-xs text-foreground">
                      {order.order_id}
                    </TableCell>
                    <TableCell className="font-medium text-foreground">
                      {order.customer_name}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        {order.items?.map((item, idx) => {
                          const menuItem = menuItemsMap.get(item.product_id);
                          return (
                            <span
                              key={idx}
                              className="text-xs text-muted-foreground"
                            >
                              {menuItem?.name || item.product_id} x
                              {item.quantity}
                            </span>
                          );
                        })}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          order.status === "open" ? "default" : "secondary"
                        }
                        className={
                          order.status === "open"
                            ? "bg-success text-success-foreground"
                            : ""
                        }
                      >
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {order.created_at
                        ? new Date(order.created_at).toLocaleString()
                        : "-"}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        {order.status === "open" && (
                          <>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleClose(order.order_id)}
                              title="Close order"
                              className="text-success hover:text-success"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setEditOrder(order)}
                              title="Edit order"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteConfirm(order.order_id)}
                          title="Delete order"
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
              No orders found. Create your first order to get started.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <OrderFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreate}
        menuItems={menuItems || []}
      />

      {/* Edit Dialog */}
      {editOrder && (
        <OrderFormDialog
          open={!!editOrder}
          onOpenChange={(open) => !open && setEditOrder(null)}
          onSubmit={handleUpdate}
          menuItems={menuItems || []}
          initialData={editOrder}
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
            <DialogTitle>Delete Order</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this order? This action cannot be
              undone.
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
