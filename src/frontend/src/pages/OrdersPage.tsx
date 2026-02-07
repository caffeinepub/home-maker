import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Package, ChevronRight, ShoppingBag } from 'lucide-react';
import { useGetUserOrders } from '@/hooks/useQueries';
import RequireAuth from '@/components/auth/RequireAuth';
import { OrderStatus } from '@/backend';

function OrdersList() {
  const navigate = useNavigate();
  const { data: orders, isLoading, error } = useGetUserOrders();

  const getStatusBadge = (status: OrderStatus) => {
    const variants: Record<OrderStatus, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
      [OrderStatus.placed]: { variant: 'secondary', label: 'Placed' },
      [OrderStatus.processing]: { variant: 'default', label: 'Processing' },
      [OrderStatus.outForDelivery]: { variant: 'default', label: 'Out for Delivery' },
      [OrderStatus.completed]: { variant: 'outline', label: 'Completed' },
      [OrderStatus.cancelled]: { variant: 'destructive', label: 'Cancelled' },
    };

    const config = variants[status];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="container-custom py-8">
        <div className="max-w-4xl mx-auto space-y-4">
          <Skeleton className="h-10 w-48" />
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-custom py-12">
        <div className="max-w-md mx-auto text-center">
          <p className="text-destructive">Failed to load orders. Please try again.</p>
        </div>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="container-custom py-12">
        <div className="max-w-md mx-auto text-center">
          <div className="mx-auto w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-6">
            <ShoppingBag className="h-10 w-10 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold mb-2">No orders yet</h2>
          <p className="text-muted-foreground mb-6">
            Start shopping to place your first order!
          </p>
          <Button onClick={() => navigate({ to: '/' })}>Start Shopping</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container-custom py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">My Orders</h1>

        <div className="space-y-4">
          {orders.map((order) => (
            <Card
              key={Number(order.id)}
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => navigate({ to: '/orders/$orderId', params: { orderId: order.id.toString() } })}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">Order #{Number(order.id)}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  {getStatusBadge(order.status)}
                </div>
              </CardHeader>

              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Package className="h-4 w-4" />
                    <span>{order.items.length} items</span>
                    <span>•</span>
                    <span className="font-semibold text-foreground">₹{Number(order.totalAmount)}</span>
                  </div>
                  <Button variant="ghost" size="sm" className="gap-1">
                    View Details
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function OrdersPage() {
  return (
    <RequireAuth message="Please sign in to view your orders">
      <OrdersList />
    </RequireAuth>
  );
}
