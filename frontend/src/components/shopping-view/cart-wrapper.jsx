import { useNavigate } from "react-router-dom";
import { Button } from "../ui/button";
import {
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "../ui/sheet";
import UserCartItemsContent from "./cart-items-content";
import { calculateCartTotal } from "@/lib/utils";

function UserCartWrapper({ cartItems, setOpenCartSheet }) {
  const navigate = useNavigate();

  const totalCartAmount = calculateCartTotal(cartItems);
  const hasItems = Array.isArray(cartItems) && cartItems.length > 0;

  return (
    <SheetContent className="sm:max-w-md overflow-y-auto">
      <SheetHeader>
        <SheetTitle>Your Cart</SheetTitle>
        <SheetDescription className="sr-only">
          Review items in your shopping cart and proceed to checkout
        </SheetDescription>
      </SheetHeader>

      <div className="mt-8 space-y-4">
        {hasItems ? (
          cartItems.map((item) => (
            <UserCartItemsContent
              key={item.productId || item._id}
              cartItem={item}
            />
          ))
        ) : (
          <p className="text-center text-gray-500">Your cart is empty</p>
        )}
      </div>

      <div className="mt-8 space-y-4">
        <div className="flex justify-between">
          <span className="font-bold">Total</span>
          <span className="font-bold">₹{totalCartAmount.toFixed(2)}</span>
        </div>
      </div>

      <Button
        disabled={!hasItems}
        onClick={() => {
          navigate("/shop/checkout");
          setOpenCartSheet(false);
        }}
        className="w-full mt-6"
      >
        Checkout
      </Button>
    </SheetContent>
  );
}

export default UserCartWrapper;
