
import { Minus, Plus, Trash } from "lucide-react";
import { Button } from "../ui/button";
import { useDispatch, useSelector } from "react-redux";
import { deleteCartItem, updateCartQuantity } from "@/store/shop/cart-slice";
import { useToast } from "../ui/use-toast";
import { getEffectivePrice } from "@/lib/utils";

function UserCartItemsContent({ cartItem }) {
  const { isLoading } = useSelector((state) => state.shopCart);
  const { productList } = useSelector((state) => state.shopProducts);
  const dispatch = useDispatch();
  const { toast } = useToast();

  const product = productList.find((p) => p._id === cartItem?.productId);
  const totalStock = cartItem?.totalStock ?? product?.totalStock;
  const currentQty = Number(cartItem?.quantity || 0);
  const unitPrice = getEffectivePrice(cartItem);

  function handleUpdateQuantity(getCartItem, typeOfAction) {
    const nextQty =
      typeOfAction === "plus" ? currentQty + 1 : currentQty - 1;

    if (nextQty < 1) return;

    if (
      typeOfAction === "plus" &&
      typeof totalStock === "number" &&
      nextQty > totalStock
    ) {
      toast({
        title: `Only ${totalStock} quantity available for this item`,
        variant: "destructive",
      });
      return;
    }

    dispatch(
      updateCartQuantity({
        productId: getCartItem?.productId,
        quantity: nextQty,
      })
    ).then((data) => {
      if (data?.payload?.success) {
        toast({
          title: "Cart item is updated successfully",
        });
      } else {
        toast({
          title: data?.payload?.message || "Failed to update cart item",
          variant: "destructive",
        });
      }
    });
  }

  function handleCartItemDelete(getCartItem) {
    dispatch(deleteCartItem({ productId: getCartItem?.productId })).then(
      (data) => {
        if (data?.payload?.success) {
          toast({
            title: "Cart item is deleted successfully",
          });
        } else {
          toast({
            title: data?.payload?.message || "Failed to delete cart item",
            variant: "destructive",
          });
        }
      }
    );
  }

  return (
    <div className="flex items-center space-x-4">
      <img
        src={
          cartItem?.image ||
          product?.images?.[0] ||
          "https://via.placeholder.com/100"
        }
        alt={cartItem?.title || "Product"}
        className="w-20 h-20 rounded object-cover"
      />
      <div className="flex-1">
        <h3 className="font-extrabold">{cartItem?.title}</h3>
        <div className="flex items-center gap-2 mt-1">
          <Button
            type="button"
            variant="outline"
            className="h-8 w-8 rounded-full"
            size="icon"
            disabled={isLoading || currentQty <= 1}
            onClick={() => handleUpdateQuantity(cartItem, "minus")}
          >
            <Minus className="w-4 h-4" />
            <span className="sr-only">Decrease</span>
          </Button>
          <span className="font-semibold">{currentQty}</span>
          <Button
            type="button"
            variant="outline"
            className="h-8 w-8 rounded-full"
            size="icon"
            disabled={
              isLoading ||
              (typeof totalStock === "number" && currentQty >= totalStock)
            }
            onClick={() => handleUpdateQuantity(cartItem, "plus")}
          >
            <Plus className="w-4 h-4" />
            <span className="sr-only">Increase</span>
          </Button>
        </div>
      </div>
      <div className="flex flex-col items-end">
        <p className="font-semibold">
          ₹{(unitPrice * currentQty).toFixed(2)}
        </p>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={isLoading}
          onClick={() => handleCartItemDelete(cartItem)}
          aria-label="Remove item from cart"
        >
          <Trash className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

export default UserCartItemsContent;
