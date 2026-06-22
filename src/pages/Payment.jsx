import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Button from '../components/Button';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { createOrder } from '../api/orderApi';
import api from '../api/axios';
import styles from '../styles/Payment.module.css';

export default function Payment() {
  const {
    cart,
    subtotal,
    tax,
    total,
    orderType,
    setCompletedOrder,
    clearCart
  } = useCart();

  const navigate = useNavigate();
  const { addToast } = useToast();

  const [loading, setLoading] = useState(false);

  const payWithRazorpay = async () => {
    try {
      setLoading(true);

      // Create restaurant order
      const restaurantOrder = await createOrder({
        orderType,
        items: cart.map(c => ({
          itemName: c.itemName,
          qty: c.qty,
          price: c.price
        })),
        subtotal,
        tax,
        total,
        paymentMethod: 'RAZORPAY',
        table: orderType === 'Dine In'
            ? 'Table 5'
            : 'Counter'
      });

      // Create Razorpay order
      const { data } = await api.post(
          '/payments/create-order',
          {
            amount: total
          }
      );

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY,
        amount: data.amount,
        currency: data.currency,
        order_id: data.id,
        name: 'CounterX',
        description: 'Restaurant Order',
        handler: async function (response) {
          try {
            console.log(response);
            await api.put(`/payments/${restaurantOrder.orderId}/complete/Razorpay`);
            setCompletedOrder({
              id: restaurantOrder.orderId,
              createdAt: new Date().toISOString(),
              type: orderType,
              paymentMethod: 'RAZORPAY',
              items: cart,
              subtotal,
              tax,
              total,
              backendOrder: restaurantOrder,
              razorpayPaymentId: response.razorpay_payment_id
            });
            clearCart();
            navigate('/receipt');
          } catch (err) {
            console.error(err);
            addToast('Payment succeeded but order update failed', 'error');
          }
        },
        prefill: {
          name: 'Customer'
        },
        theme: {
          color: '#0f766e'
        }
      };

      const razorpay =
          new window.Razorpay(options);

      razorpay.on(
          'payment.failed',
          function (response) {
            console.error(response);

            addToast(
                'Payment Failed',
                'error'
            );
          }
      );

      razorpay.open();

    } catch (err) {
      console.error(err);

      addToast(
          'Unable to start payment',
          'error'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
      <div className={styles.page}>
        <Header title="Payment" />

        <div className={styles.content}>
          <div className={styles.amountBanner}>
            <div className={styles.amountLabel}>
              Amount Due
            </div>

            <div className={styles.amountValue}>
              ₹{total.toFixed(2)}
            </div>
          </div>

          <Button
              variant="primary"
              size="lg"
              fullWidth
              loading={loading}
              onClick={payWithRazorpay}
          >
            Pay ₹{total.toFixed(2)}
          </Button>
        </div>
      </div>
  );
}