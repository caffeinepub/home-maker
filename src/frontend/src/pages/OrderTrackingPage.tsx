import { useParams, useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Package, CheckCircle2, Clock, Truck, Home, ArrowLeft } from 'lucide-react';
import { useGetOrder, useGetProductCatalog } from '@/hooks/useQueries';
import RequireAuth from '@/components/auth/RequireAuth';
import { OrderStatus } from '@/backend';

function OrderTracking() {
  const navigate = useNavigate();
  const { orderId } = useParams({ from: '/orders/$orderId' });
  const { data: order, isLoading, error } = useGetOrder(BigInt(orderId));
  const { data: products } = useGetProductCatalog();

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

  const getStatusSteps = (currentStatus: OrderStatus) => {
    const steps = [
      { status: OrderStatus.placed, label: 'Order Placed', icon: CheckCircle2 },
      { status: OrderStatus.processing, label: 'Processing', icon: Package },
      { status: OrderStatus.outForDelivery, label: 'Out for Delivery', icon: Truck },
      { status: OrderStatus.completed, label: 'Delivered', icon: Home },
    ];

    const statusOrder = [
      OrderStatus.placed,
      OrderStatus.processing,
      OrderStatus.outForDelivery,
      OrderStatus.completed,
    ];

    const currentIndex = statusOrder.indexOf(currentStatus);

    return steps.map((step, index) => ({
      ...step,
      isCompleted: index <= currentIndex,
      isCurrent: index === currentIndex,
    }));
  };

  if (isLoading) {
    return (
      <div className="container-custom py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container-custom py-12">
        <div className="max-w-md mx-auto text-center">
          <p className="text-destructive mb-4">Failed to load order details.</p>
          <Button onClick={() => navigate({ to: '/orders' })} variant="outline">
            Back to Orders
          </Button>
        </div>
      </div>
    );
  }

  const statusSteps = getStatusSteps(order.status);
  const deliveryNotes = sessionStorage.getItem(`order-notes-${orderId}`);

  const orderItems = order.items
    .map((item) => {
      const product = products?.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((item) => item !== null);

  return (
    <div className="container-custom py-8">
      <div className="max-w-4xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate({ to: '/orders' })}
          className="mb-6 gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Orders
        </Button>

        <div className="space-y-6">
          {/* Order Header */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-2xl">Order #{Number(order.id)}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Placed on {formatDate(order.createdAt)}
                  </p>
                </div>
                {getStatusBadge(order.status)}
              </div>
            </CardHeader>
          </Card>

          {/* Order Status Timeline */}
          {order.status !== OrderStatus.cancelled && (
            <Card>
              <CardHeader>
                <CardTitle>Order Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {statusSteps.map((step, index) => {
                    const Icon = step.icon;
                    return (
                      <div key={step.status} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              step.isCompleted
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted text-muted-foreground'
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          {index < statusSteps.length - 1 && (
                            <div
                              className={`w-0.5 h-12 ${
                                step.isCompleted ? 'bg-primary' : 'bg-muted'
                              }`}
                            />
                          )}
                        </div>
                        <div className="flex-1 pb-8">
                          <p
                            className={`font-medium ${
                              step.isCompleted ? 'text-foreground' : 'text-muted-foreground'
                            }`}
                          >
                            {step.label}
                          </p>
                          {step.isCurrent && (
                            <p className="text-sm text-muted-foreground mt-1">
                              <Clock className="h-3 w-3 inline mr-1" />
                              In progress
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {orderItems.map((item) => (
                  <div key={Number(item.productId)} className="flex gap-4">
                    <div className="w-16 h-16 rounded-md bg-muted flex-shrink-0 overflow-hidden">
                      <img
                        src={
                          item.product.imageUrl ||
                          '/assets/generated/catalog-item-placeholder.dim_512x512.png'
                        }
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src =
                            '/assets/generated/catalog-item-placeholder.dim_512x512.png';
                        }}
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{item.product.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Qty: {Number(item.quantity)} × ₹{Number(item.product.price)}
                      </p>
                    </div>
                    <p className="font-semibold">
                      ₹{Number(item.product.price) * Number(item.quantity)}
                    </p>
                  </div>
                ))}

                <Separator />

                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-primary">₹{Number(order.totalAmount)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Notes */}
          {deliveryNotes && (
            <Card>
              <CardHeader>
                <CardTitle>Delivery Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{deliveryNotes}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export default function OrderTrackingPage() {
  return (
    <RequireAuth message="Please sign in to view order details">
      <OrderTracking />
    </RequireAuth>
  );
}
