import Address from "@/components/shopping-view/address";
import img from "../../assets/account.jpg";
import { useDispatch, useSelector } from "react-redux";
import UserCartItemsContent from "@/components/shopping-view/cart-items-content";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { createNewOrder } from "@/store/shop/order-slice";
import { clearCart } from "@/store/shop/cart-slice";
import { useToast } from "@/components/ui/use-toast";
import api from "@/lib/api";
import { calculateCartTotal } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

function ShoppingCheckout() {
  const { cartItems } = useSelector((state) => state.shopCart);
  const { isLoading } = useSelector((state) => state.shopOrder);
  const { user } = useSelector((state) => state.auth);
  const [currentSelectedAddress, setCurrentSelectedAddress] = useState(null);
  const [isPaymentProcessing, setIsPaymentProcessing] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { toast } = useToast();

  const totalCartAmount = calculateCartTotal(cartItems?.items);

  const loadRazorpay = () =>
    new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const existingScript = document.querySelector(
        'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
      );
      if (existingScript) {
        existingScript.addEventListener("load", () => resolve(true), {
          once: true,
        });
        existingScript.addEventListener("error", () => resolve(false), {
          once: true,
        });
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handleRazorpayPayment = async () => {
    if (isPaymentProcessing || isLoading) return;

    try {
      if (!cartItems?.items?.length) {
        toast({ title: "Cart is empty", variant: "destructive" });
        return;
      }

      if (!currentSelectedAddress) {
        toast({ title: "Please select address", variant: "destructive" });
        return;
      }

      const razorpayKeyId = import.meta.env.VITE_RAZORPAY_KEY_ID;
      if (!razorpayKeyId) {
        toast({
          title: "Razorpay payment key is not configured",
          variant: "destructive",
        });
        return;
      }

      setIsPaymentProcessing(true);
      const sdkLoaded = await loadRazorpay();
      if (!sdkLoaded || !window.Razorpay) {
        setIsPaymentProcessing(false);
        toast({
          title: "Razorpay SDK failed to load",
          variant: "destructive",
        });
        return;
      }

      const res = await dispatch(
        createNewOrder({ addressId: currentSelectedAddress._id })
      ).unwrap();

      const options = {
        key: razorpayKeyId,
        amount: res.amount,
        currency: res.currency || "INR",
        name: "EliteTechShop",
        description: "Order Payment",
        order_id: res.razorpayOrderId,

        handler: async function (response) {
          try {
            const verification = await api.post("/api/shop/order/capture", {
              ...response,
              orderId: res.orderId,
            });

            if (!verification.data?.success) {
              throw new Error(
                verification.data?.message || "Payment verification failed"
              );
            }

            dispatch(clearCart());
            sessionStorage.removeItem("currentOrderId");
            toast({ title: "Payment Successful 🎉" });
            navigate("/shop/payment-success");
          } catch (err) {
            toast({
              title:
                err?.response?.data?.message ||
                err?.message ||
                "Payment done but verification failed",
              variant: "destructive",
            });
          } finally {
            setIsPaymentProcessing(false);
          }
        },

        modal: {
          ondismiss: () => {
            setIsPaymentProcessing(false);
          },
        },

        prefill: {
          name: user?.userName,
          email: user?.email,
          contact: currentSelectedAddress?.phone,
        },

        theme: {
          color: "#000000",
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on("payment.failed", (failureResponse) => {
        setIsPaymentProcessing(false);
        toast({
          title:
            failureResponse?.error?.description || "Payment failed",
          variant: "destructive",
        });
      });
      paymentObject.open();
    } catch (err) {
      setIsPaymentProcessing(false);
      toast({
        title:
          (typeof err === "string" ? err : err?.message) || "Payment failed",
        variant: "destructive",
      });
    }
  };

  const hasCartItems = Boolean(cartItems?.items?.length);

  return (
    <div className="flex flex-col">
      <div className="relative h-[300px] w-full overflow-hidden">
        <img
          src={img}
          alt="Checkout banner"
          className="h-full w-full object-cover"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5 p-5">
        <Address
          selectedId={currentSelectedAddress}
          setCurrentSelectedAddress={setCurrentSelectedAddress}
        />

        <div className="flex flex-col gap-4">
          {hasCartItems ? (
            cartItems.items.map((item) => (
              <UserCartItemsContent
                key={item.productId || item._id}
                cartItem={item}
              />
            ))
          ) : (
            <p className="text-muted-foreground">Your cart is empty.</p>
          )}

          <div className="mt-8 flex justify-between font-bold">
            <span>Total</span>
            <span>₹{totalCartAmount.toFixed(2)}</span>
          </div>

          <Button
            onClick={handleRazorpayPayment}
            disabled={!hasCartItems || isPaymentProcessing || isLoading}
            className="w-full mt-4"
          >
            {isPaymentProcessing || isLoading
              ? "Processing..."
              : "Pay with Razorpay"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ShoppingCheckout;