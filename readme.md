# Hot Coffee - Management System

A modern, full-featured coffee shop management dashboard built with React, Next.js, Vite, TypeScript, Axios, and shadcn/ui. Manage orders, menu items, and inventory with real-time API integration.

## Features

### 📊 Dashboard
- Overview statistics (total sales, orders count, menu items, inventory)
- Popular items table showing top-performing products
- Low stock alerts for inventory management
- Recent orders tracking

### 🛒 Orders Management
- View all orders with filtering (All, Open, Closed)
- Create new orders with product selection from menu
- Edit existing orders
- Close/complete orders
- Delete orders with confirmation
- Real-time order status tracking

### 🍕 Menu Management
- Full CRUD operations for menu items
- Add/edit/delete menu items with descriptions and pricing
- Ingredient management linked to inventory
- Track ingredients per menu item
- Organize menu by product type

### 📦 Inventory Management
- Track all inventory items with stock levels
- Visual stock status indicators (Out of Stock, Low, Medium, Good, Full)
- Update stock quantities
- Add/edit/delete inventory items
- View low-stock alerts on dashboard

## Tech Stack

- **Frontend Framework**: Next.js 16 with React 19
- **UI Components**: shadcn/ui
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Data Fetching**: SWR (for caching and real-time updates)
- **Language**: TypeScript
- **Notifications**: Sonner (toast notifications)

## Getting Started

### Prerequisites
- Node.js 18+ installed
- Go backend running (see Configuration section)
- pnpm package manager

### Installation

1. **Install dependencies**:
```bash
pnpm install
```

2. **Configure environment variables**:
Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

3. **Run development server**:
```bash
pnpm dev
```

The application will be available at `http://localhost:3000`

## Configuration

### API Base URL
The application connects to your Go backend via the `NEXT_PUBLIC_API_URL` environment variable.

**Default**: `http://localhost:8080`

To connect to a different backend:
```env
NEXT_PUBLIC_API_URL=https://your-backend-url.com
```

All API endpoints are configured in `lib/api.ts` and will automatically use your configured base URL.

## Project Structure

```
app/
├── page.tsx                 # Dashboard page
├── orders/
│   └── page.tsx            # Orders management
├── menu/
│   └── page.tsx            # Menu management
├── inventory/
│   └── page.tsx            # Inventory management
├── layout.tsx              # Root layout with sidebar
└── globals.css             # Global styles & design tokens

components/
├── app-sidebar.tsx         # Navigation sidebar
├── page-header.tsx         # Page header component
└── ui/                     # shadcn/ui components

lib/
├── api.ts                  # Axios API client with all endpoints
├── types.ts                # TypeScript interfaces
└── utils.ts                # Utility functions

styles/
└── Warm coffee color theme with responsive design
```

## API Integration

### Available API Endpoints

The `lib/api.ts` file provides these methods:

**Orders**:
- `getOrders()` - Fetch all orders
- `createOrder(data)` - Create new order
- `updateOrder(id, data)` - Update order
- `closeOrder(id)` - Close/complete order
- `deleteOrder(id)` - Delete order

**Menu Items**:
- `getMenuItems()` - Fetch all menu items
- `createMenuItem(data)` - Create menu item
- `updateMenuItem(id, data)` - Update menu item
- `deleteMenuItem(id)` - Delete menu item

**Inventory**:
- `getInventoryItems()` - Fetch all inventory
- `createInventoryItem(data)` - Create inventory item
- `updateInventoryItem(id, data)` - Update inventory item
- `deleteInventoryItem(id)` - Delete inventory item

**Reports**:
- `getReports()` - Fetch dashboard reports (sales, items, alerts)

### Data Types

See `lib/types.ts` for all TypeScript interfaces:
- `Order` - Order data structure
- `MenuItem` - Menu item with ingredients
- `InventoryItem` - Inventory tracking
- `Reports` - Dashboard statistics

## Design System

The application uses a warm, coffee-inspired color palette:
- **Primary**: Warm brown (`#6B3A1F` - coffee)
- **Secondary**: Cream/tan tones
- **Accent**: Warm orange for highlights
- **Success**: Green for positive actions
- **Warning**: Orange for alerts

All colors are defined as design tokens in `app/globals.css` and can be customized in `tailwind.config.ts`.

## Features Highlights

### Real-time Updates
- Uses SWR for automatic data revalidation
- Toast notifications for all operations
- Optimistic UI updates

### Data Validation
- TypeScript for type safety
- Form validation on create/edit operations
- Error handling and user feedback

### Responsive Design
- Mobile-first design approach
- Sidebar navigation collapses on mobile
- Tables are fully responsive

### Accessibility
- Semantic HTML structure
- ARIA labels and roles
- Keyboard navigation support

## Development

### Add a New Page
1. Create a new folder in `app/` directory
2. Add `page.tsx` file
3. Import and use components
4. Add navigation to sidebar in `components/app-sidebar.tsx`

### Modify API Endpoints
1. Edit `lib/api.ts` to change endpoint URLs or methods
2. Update `lib/types.ts` if data structure changes
3. Components will automatically use updated API

### Customize Styling
1. Edit design tokens in `app/globals.css`
2. Update Tailwind config in `tailwind.config.ts` if needed
3. Use Tailwind classes in components

## Troubleshooting

### Backend Connection Issues
- Ensure Go backend is running on configured port
- Check `NEXT_PUBLIC_API_URL` environment variable
- Verify CORS is enabled on backend
- Check browser console for API error messages

### Data Not Loading
- Check API endpoint URLs in `lib/api.ts`
- Verify backend returns correct JSON structure
- Check TypeScript types in `lib/types.ts` match backend response

### Styling Issues
- Clear `.next` cache: `rm -rf .next`
- Restart dev server
- Check Tailwind CSS is properly configured

## Building for Production

```bash
pnpm build
pnpm start
```

The application will be optimized and ready for deployment.

## License

MIT License - feel free to use this project for your coffee shop management needs!
