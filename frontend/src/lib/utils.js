import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function getEffectivePrice(item) {
  const salePrice = Number(item?.salePrice || 0);
  const regularPrice = Number(item?.price || 0);
  return salePrice > 0 ? salePrice : regularPrice;
}

export function calculateCartTotal(items) {
  if (!Array.isArray(items) || items.length === 0) return 0;
  return items.reduce(
    (sum, item) => sum + getEffectivePrice(item) * Number(item?.quantity || 0),
    0
  );
}

export function validateStockAddition(cartItems, productId, addQty, totalStock) {
  if (typeof totalStock === "number" && totalStock <= 0) {
    return { ok: false, message: "This product is out of stock" };
  }
  const items = cartItems?.items || [];
  const existingItem = items.find((item) => item.productId === productId);
  const currentQty = existingItem?.quantity || 0;
  if (typeof totalStock === "number" && currentQty + addQty > totalStock) {
    return {
      ok: false,
      message:
        currentQty > 0
          ? `Only ${totalStock} quantity available (${currentQty} already in cart)`
          : `Only ${totalStock} quantity available`,
    };
  }
  return { ok: true };
}

export function getOrderStatusColor(status) {
  switch (status) {
    case "confirmed":
      return "bg-blue-500";
    case "shipped":
      return "bg-orange-500";
    case "delivered":
      return "bg-green-600";
    case "cancelled":
      return "bg-red-600";
    case "pending":
      return "bg-gray-600";
    default:
      return "bg-black";
  }
}
