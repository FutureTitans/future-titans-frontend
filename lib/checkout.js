import { payment } from '@/lib/api';
import { tierLabel } from '@/lib/tiers';

// Shared Razorpay checkout for a self-select tier (digital | extended | premium).
// Used by the plan comparison matrix on the landing CTA, the /student/plans page
// and the dashboard modal, so the flow stays identical everywhere.
export async function startCheckout(
  tierId,
  { user, profile, onSuccess, onError, onDismiss } = {}
) {
  if (typeof window === 'undefined' || typeof window.Razorpay === 'undefined') {
    alert('Payment system is loading. Please wait a moment and try again.');
    onDismiss?.();
    return;
  }

  try {
    const orderData = await payment.initiatePayment(tierId);
    const grantedTier = orderData.tier || tierId;

    const options = {
      key: orderData.keyId,
      amount: orderData.amount,
      currency: orderData.currency,
      name: 'Future Titans',
      description: `Innovation Challenge Access — ${tierLabel(grantedTier)} plan`,
      order_id: orderData.orderId,
      handler: async (response) => {
        const tryVerify = () => payment.verifyPayment(response);
        try {
          await tryVerify();
          onSuccess?.(grantedTier);
        } catch (firstError) {
          console.warn('Payment verify failed, retrying once...', firstError);
          try {
            await new Promise((r) => setTimeout(r, 1500));
            await tryVerify();
            onSuccess?.(grantedTier);
          } catch (retryError) {
            console.error('Payment verification failed after retry:', retryError);
            alert(
              "Payment received. Please refresh in 30 seconds — we're confirming it with the bank."
            );
          }
        }
      },
      prefill: { name: profile?.name || user?.name, email: user?.email },
      theme: { color: '#D4AF37' },
      modal: { ondismiss: () => onDismiss?.() },
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', () => onDismiss?.());
    rzp.open();
  } catch (error) {
    console.error('Payment initiation failed:', error);
    onError?.(error);
    alert('Could not start checkout. Please try again.');
    onDismiss?.();
  }
}
