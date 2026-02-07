import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Loader2, ShoppingBag } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useGetProductCatalog, usePlaceOrder, useGetCallerUserProfile } from '@/hooks/useQueries';
import { useInternetIdentity } from '@/hooks/useInternetIdentity';
import RequireAuth from '@/components/auth/RequireAuth';
import { toast } from 'sonner';

function CheckoutForm() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const { cartItems, totalAmount, cartItemCount, clearCart: clearLocalCart } = useCart();
  const { data: products } = useGetProductCatalog();
  const placeOrder = usePlaceOrder();

  const [deliveryNotes, setDeliveryNotes] = useState('');

  const cartWithDetails = cartItems
    .map((item) => {
      const product = products?.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((item) => item !== null);

  const handlePlaceOrder = async () => {
    if (!identity) {
      toast.error('Please sign in to place an order');
      return;
    }

    if (cartItemCount === 0) {
      toast.error('Your cart is empty');
      return;
    }

    try {
      const orderId = await placeOrder.mutateAsync();
      
      // Store delivery notes in sessionStorage for display
      if (deliveryNotes.trim()) {
        sessionStorage.setItem(`order-notes-${orderId}`, deliveryNotes.trim());
      }

      clearLocalCart();
      toast.success('Order placed successfully!');
      navigate({ to: '/order-confirmation/$orderId', params: { orderId: orderId.toString() } });
    } catch (error: any) {
      console.error('Order placement error:', error);
      toast.error(error.message || 'Failed to place order. Please try again.');
    }
  };

  if (cartItemCount === 0) {
    return (
      <div className="container-custom py-12">
        <div className="max-w-md mx-auto text-center">
          <div className="mx-auto w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-6">
            <ShoppingBag className="h-10 w-10 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground mb-6">Add items to your cart before checkout.</p>
          <Button onClick={() => navigate({ to: '/' })}>Start Shopping</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container-custom py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Checkout</h1>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Delivery Information */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Delivery Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input value={userProfile?.name || ''} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input value={userProfile?.phone || 'Not provided'} disabled />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={userProfile?.email || 'Not provided'} disabled />
                </div>

                <div className="space-y-2">
                  <Label>Delivery Address</Label>
                  <Textarea
                    value={userProfile?.address || 'Not provided'}
                    disabled
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Delivery Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="Any special instructions for delivery..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Order Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {cartWithDetails.map((item) => (
                    <div key={Number(item.productId)} className="flex justify-between items-center">
                      <div className="flex gap-3 flex-1">
                        <div className="w-12 h-12 rounded bg-muted flex-shrink-0 overflow-hidden">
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
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{item.product.name}</p>
                          <p className="text-xs text-muted-foreground">
                            Qty: {Number(item.quantity)}
                          </p>
                        </div>
                      </div>
                      <p className="font-semibold">
                        ₹{Number(item.product.price) * Number(item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>₹{totalAmount}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Delivery</span>
                    <span className="text-green-600">FREE</span>
                  </div>
                </div>

                <Separator />

                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-primary">₹{totalAmount}</span>
                </div>

                <Button
                  onClick={handlePlaceOrder}
                  disabled={placeOrder.isPending}
                  className="w-full"
                  size="lg"
                >
                  {placeOrder.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Placing Order...
                    </>
                  ) : (
                    'Place Order'
                  )}
                </Button>

                <p className="text-xs text-muted-foreground text-center">
                  By placing this order, you agree to our terms and conditions.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <RequireAuth message="Please sign in to complete your order">
      <CheckoutForm />
    </RequireAuth>
  );
}
