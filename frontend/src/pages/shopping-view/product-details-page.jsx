import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchProductDetails,
  setProductDetails,
} from "@/store/shop/products-slice";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getReviews, addReview, clearReviews } from "@/store/shop/review-slice";
import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";
import { useToast } from "@/components/ui/use-toast";
import { validateStockAddition } from "@/lib/utils";

function ProductDetailsPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { toast } = useToast();

  const { productDetails, isDetailsLoading } = useSelector(
    (state) => state.shopProducts || {}
  );
  const { cartItems } = useSelector((state) => state.shopCart || {});
  const { reviews, isSubmitting: isReviewSubmitting } = useSelector(
    (state) => state.shopReview || {}
  );
  const { user } = useSelector((state) => state.auth);

  const [rating, setRating] = useState(1);
  const [reviewMessage, setReviewMessage] = useState("");
  const [selectedImage, setSelectedImage] = useState("");
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setQty(1);
    setSelectedImage("");
    setReviewMessage("");
    setRating(1);

    if (id) {
      dispatch(fetchProductDetails(id));
      dispatch(getReviews(id));
    }

    return () => {
      dispatch(setProductDetails());
      dispatch(clearReviews());
    };
  }, [id, dispatch]);

  useEffect(() => {
    if (productDetails?.images?.length > 0) {
      setSelectedImage(productDetails.images[0]);
    } else {
      setSelectedImage("");
    }
  }, [productDetails]);

  function handleAddReview() {
    if (!user?.id) {
      toast({ title: "Please login first", variant: "destructive" });
      return;
    }

    if (!reviewMessage.trim()) {
      toast({
        title: "Please write a review message",
        variant: "destructive",
      });
      return;
    }

    dispatch(
      addReview({
        productId: id,
        reviewMessage: reviewMessage.trim(),
        reviewValue: Number(rating),
      })
    ).then((res) => {
      if (res?.payload?.success) {
        toast({ title: "Review added successfully" });
        setReviewMessage("");
        setRating(1);
        dispatch(getReviews(id));
        dispatch(fetchProductDetails(id));
      } else {
        toast({
          title: res?.payload?.message || "Failed to add review",
          variant: "destructive",
        });
      }
    });
  }

  async function addCurrentProductToCart(redirectToCheckout) {
    if (!user?.id) {
      toast({ title: "Please login first", variant: "destructive" });
      return;
    }

    const stockCheck = validateStockAddition(
      cartItems,
      productDetails._id,
      qty,
      productDetails.totalStock
    );
    if (!stockCheck.ok) {
      toast({ title: stockCheck.message, variant: "destructive" });
      return;
    }

    const res = await dispatch(
      addToCart({
        productId: productDetails._id,
        quantity: qty,
      })
    );

    if (res?.payload?.success) {
      await dispatch(fetchCartItems());
      if (redirectToCheckout) {
        navigate("/shop/checkout");
      } else {
        toast({ title: "Product added to cart" });
      }
    } else {
      toast({
        title: res?.payload?.message || "Failed to add product to cart",
        variant: "destructive",
      });
    }
  }

  if (isDetailsLoading) return <h1 className="p-6">Loading...</h1>;
  if (!productDetails) return <h1 className="p-6">No Product Found</h1>;

  const isOutOfStock = (productDetails.totalStock ?? 0) <= 0;
  const hasSalePrice = Number(productDetails.salePrice) > 0;
  const avgStars = Math.max(
    0,
    Math.min(5, Math.round(productDetails.averageReview || 0))
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="grid md:grid-cols-2 gap-12 items-start">
        {/* LEFT - IMAGE */}
        <div className="w-full flex flex-col items-center">
          <div className="bg-white rounded-xl shadow w-full h-[420px] flex items-center justify-center overflow-hidden">
            <img
              src={selectedImage || "https://via.placeholder.com/400"}
              alt={productDetails.title || "Product"}
              className="max-h-full max-w-full object-contain"
            />
          </div>

          <div className="flex gap-3 mt-5 flex-wrap justify-center">
            {productDetails.images?.map((img, index) => (
              <div
                key={`${img}-${index}`}
                onClick={() => setSelectedImage(img)}
                className={`p-[2px] rounded-lg cursor-pointer ${
                  selectedImage === img
                    ? "border-2 border-pink-500"
                    : "border border-gray-200"
                }`}
              >
                <img
                  src={img}
                  alt={`${productDetails.title || "Product"} thumbnail ${index + 1}`}
                  className="w-20 h-20 object-cover rounded-lg"
                />
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT - DETAILS */}
        <div className="space-y-5">
          <h1 className="text-3xl font-bold">{productDetails.title}</h1>

          <p className="text-gray-500">{productDetails.description}</p>

          {/* RATING */}
          <div className="flex items-center gap-2">
            <div className="text-yellow-500 text-lg">
              {"★".repeat(avgStars)}
              <span className="text-gray-300">
                {"★".repeat(5 - avgStars)}
              </span>
            </div>
            <span className="text-gray-500 text-sm">
              ({reviews?.length || 0} ratings)
            </span>
          </div>

          {/* PRICE */}
          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold text-green-600">
              ₹{hasSalePrice ? productDetails.salePrice : productDetails.price}
            </span>

            {hasSalePrice ? (
              <span className="line-through text-gray-400">
                ₹{productDetails.price}
              </span>
            ) : null}
          </div>

          {/* STOCK */}
          <p
            className={`text-sm ${
              isOutOfStock ? "text-red-600" : "text-green-600"
            }`}
          >
            {isOutOfStock
              ? "Out of Stock"
              : `In Stock (${productDetails.totalStock})`}
          </p>

          {/* QUANTITY */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              disabled={qty <= 1 || isOutOfStock}
              onClick={() => setQty((prev) => Math.max(1, prev - 1))}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              -
            </button>

            <span>{qty}</span>

            <button
              type="button"
              disabled={isOutOfStock || qty >= productDetails.totalStock}
              onClick={() =>
                setQty((prev) => Math.min(productDetails.totalStock, prev + 1))
              }
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              +
            </button>
          </div>

          {/* BUTTONS */}
          <div className="flex gap-4">
            <Button
              disabled={isOutOfStock}
              onClick={() => addCurrentProductToCart(false)}
              className="flex-1"
            >
              Add to Cart
            </Button>
            <Button
              disabled={isOutOfStock}
              onClick={() => addCurrentProductToCart(true)}
              variant="outline"
              className="flex-1"
            >
              Buy Now
            </Button>
          </div>

          {/* FEATURES */}
          <div className="text-sm text-gray-600 space-y-2">
            <p>✔ Free Delivery</p>
            <p>✔ 7 Days Replacement</p>
            <p>✔ Secure Payment</p>
          </div>

          {/* GIVE RATING & REVIEW */}
          <div className="mt-6 border-t pt-4 space-y-3">
            <h3 className="font-semibold">Write a Review</h3>

            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  type="button"
                  key={num}
                  onClick={() => setRating(num)}
                  className={`cursor-pointer text-2xl bg-transparent border-0 p-0 ${
                    rating >= num ? "text-yellow-500" : "text-gray-300"
                  }`}
                  aria-label={`Rate ${num} stars`}
                >
                  ★
                </button>
              ))}
            </div>

            <Textarea
              value={reviewMessage}
              onChange={(event) => setReviewMessage(event.target.value)}
              placeholder="Write a review..."
              rows={3}
            />

            <Button
              disabled={isReviewSubmitting || !reviewMessage.trim()}
              onClick={handleAddReview}
            >
              {isReviewSubmitting ? "Submitting..." : "Submit Review"}
            </Button>
          </div>

          {/* EXISTING REVIEWS */}
          <div className="mt-6 border-t pt-4 space-y-3">
            <h3 className="font-semibold">Customer Reviews</h3>
            {reviews?.length > 0 ? (
              <div className="space-y-3 max-h-72 overflow-y-auto">
                {reviews.map((rev) => (
                  <div key={rev._id} className="border rounded p-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm">
                        {rev.userName}
                      </span>
                      <span className="text-yellow-500 text-sm">
                        {"★".repeat(rev.reviewValue || 0)}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {rev.reviewMessage}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No reviews yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailsPage;