import { useCallback, useState } from "react";
import { StripeEmbeddedCheckout, type CheckoutIntent } from "@/components/StripeEmbeddedCheckout";

interface CheckoutOptions {
  intent: CheckoutIntent;
  returnUrl?: string | undefined;
}

export function useStripeCheckout() {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<CheckoutOptions | null>(null);

  const openCheckout = useCallback((opts: CheckoutOptions) => {
    setOptions(opts);
    setIsOpen(true);
  }, []);

  const closeCheckout = useCallback(() => {
    setIsOpen(false);
    setOptions(null);
  }, []);

  const checkoutElement =
    isOpen && options ? (
      <StripeEmbeddedCheckout intent={options.intent} returnUrl={options.returnUrl} />
    ) : null;

  return { openCheckout, closeCheckout, isOpen, checkoutElement };
}
