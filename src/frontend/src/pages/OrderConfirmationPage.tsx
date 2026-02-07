import { useNavigate, useParams } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';

export default function OrderConfirmationPage() {
  const navigate = useNavigate();
  const { orderId } = useParams({ from: '/order-confirmation/$orderId' });

  return (
    <div className="container-custom py-12">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader className="text-center pb-6">
            <div className="mx-auto w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mb-4">
              <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-500" />
            </div>
            <CardTitle className="text-2xl">Order Placed Successfully!</CardTitle>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="text-center space-y-2">
              <p className="text-muted-foreground">Your order has been confirmed</p>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-muted">
                <span className="text-sm text-muted-foreground">Order ID:</span>
                <span className="font-mono font-semibold text-lg">#{orderId}</span>
              </div>
            </div>

            <div className="bg-accent/10 rounded-lg p-4 space-y-2">
              <p className="text-sm font-medium">What's next?</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• We're preparing your order</li>
                <li>• You'll receive updates on your order status</li>
                <li>• Expected delivery: Within 30-60 minutes</li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={() => navigate({ to: '/orders/$orderId', params: { orderId } })}
                className="flex-1 gap-2"
                size="lg"
              >
                <Package className="h-4 w-4" />
                Track Order
              </Button>
              <Button
                onClick={() => navigate({ to: '/' })}
                variant="outline"
                className="flex-1 gap-2"
                size="lg"
              >
                Continue Shopping
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
