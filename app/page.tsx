"use client";

import React from "react"

import useSWR from "swr";
import {
  DollarSign,
  ShoppingCart,
  BookOpen,
  Warehouse,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/page-header";
import { ordersApi, menuApi, inventoryApi, reportsApi } from "@/lib/api";
import type { Order, MenuItem, InventoryItem } from "@/lib/types";

function StatCard({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  description?: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-foreground">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { data: orders, isLoading: ordersLoading } = useSWR<Order[]>(
    "orders",
    ordersApi.getAll,
    { fallbackData: [] }
  );
  const { data: menuItems, isLoading: menuLoading } = useSWR<MenuItem[]>(
    "menu",
    menuApi.getAll,
    { fallbackData: [] }
  );
  const { data: inventory, isLoading: invLoading } = useSWR<InventoryItem[]>(
    "inventory",
    inventoryApi.getAll,
    { fallbackData: [] }
  );
  const { data: totalSales, isLoading: salesLoading } = useSWR(
    "reports/total-sales",
    reportsApi.getTotalSales
  );
  const { data: popularItems, isLoading: popularLoading } = useSWR(
    "reports/popular-items",
    reportsApi.getPopularItems,
    { fallbackData: [] }
  );

  const openOrders = orders?.filter((o) => o.status === "open") || [];
  const closedOrders = orders?.filter((o) => o.status === "closed") || [];
  const lowStockItems = inventory?.filter((item) => item.quantity < 100) || [];

  const isLoading =
    ordersLoading || menuLoading || invLoading || salesLoading || popularLoading;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Dashboard"
        description="Overview of your coffee shop operations"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          <>
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <Skeleton className="h-4 w-24" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-16" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : (
          <>
            <StatCard
              title="Total Sales"
              value={`$${totalSales?.total_sales?.toFixed(2) || "0.00"}`}
              icon={DollarSign}
              description="All-time revenue"
            />
            <StatCard
              title="Total Orders"
              value={String(orders?.length || 0)}
              icon={ShoppingCart}
              description={`${openOrders.length} open, ${closedOrders.length} closed`}
            />
            <StatCard
              title="Menu Items"
              value={String(menuItems?.length || 0)}
              icon={BookOpen}
              description="Products available"
            />
            <StatCard
              title="Inventory Items"
              value={String(inventory?.length || 0)}
              icon={Warehouse}
              description={
                lowStockItems.length > 0
                  ? `${lowStockItems.length} low stock`
                  : "All stocked"
              }
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            <CardTitle className="text-base">Popular Items</CardTitle>
          </CardHeader>
          <CardContent>
            {popularLoading ? (
              <div className="flex flex-col gap-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : popularItems && popularItems.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Orders</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {popularItems.map((item, idx) => (
                    <TableRow key={item.product_id || idx}>
                      <TableCell className="font-medium text-foreground">
                        {item.name || item.product_id}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="secondary">
                          {item.count || item.quantity || 0}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No data available yet. Create and close orders to see popular
                items.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <AlertCircle className="h-4 w-4 text-destructive" />
            <CardTitle className="text-base">Low Stock Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            {invLoading ? (
              <div className="flex flex-col gap-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : lowStockItems.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ingredient</TableHead>
                    <TableHead className="text-right">Remaining</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lowStockItems.map((item) => (
                    <TableRow key={item.ingredient_id}>
                      <TableCell className="font-medium text-foreground">
                        {item.name}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="destructive">
                          {item.quantity} {item.unit}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-sm text-muted-foreground py-4 text-center">
                All inventory items are well stocked.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {ordersLoading ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : orders && orders.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.slice(0, 5).map((order) => (
                  <TableRow key={order.order_id}>
                    <TableCell className="font-mono text-xs text-foreground">
                      {order.order_id}
                    </TableCell>
                    <TableCell className="text-foreground">
                      {order.customer_name}
                    </TableCell>
                    <TableCell className="text-foreground">
                      {order.items?.length || 0} item
                      {(order.items?.length || 0) !== 1 ? "s" : ""}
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
                    <TableCell className="text-muted-foreground text-xs">
                      {order.created_at
                        ? new Date(order.created_at).toLocaleDateString()
                        : "-"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No orders yet. Create your first order to get started.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
