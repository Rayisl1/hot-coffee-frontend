export interface OrderItem {
  product_id: string;
  quantity: number;
}

export interface Order {
  order_id: string;
  customer_name: string;
  items: OrderItem[];
  status: string;
  created_at: string;
}

export interface MenuItemIngredient {
  ingredient_id: string;
  quantity: number;
}

export interface MenuItem {
  product_id: string;
  name: string;
  description: string;
  price: number;
  ingredients: MenuItemIngredient[];
}

export interface InventoryItem {
  ingredient_id: string;
  name: string;
  quantity: number;
  unit: string;
}

export interface TotalSalesReport {
  total_sales: number;
}

export interface PopularItem {
  product_id: string;
  name?: string;
  count?: number;
  quantity?: number;
}

export type PopularItemsReport = PopularItem[];
