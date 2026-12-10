import { useMemo, useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";

import { fetchAllFilteredProducts } from "@/store/shop/products-slice";
import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";
import { getFeatureImages } from "@/store/common-slice";
import { fetchRecommendations } from "../../store/shop/recommendation-slice";
import { Laptop, Monitor, Usb, Tablet } from "lucide-react";
import { validateStockAddition } from "@/lib/utils";

import bannerOne from "../../assets/b1.jpg";
import bannerTwo from "../../assets/b2.jpg";
import bannerThree from "../../assets/b3.jpg";

const categoriesWithIcon = [
  { id: "computer", label: "Computer", icon: Monitor },
  { id: "laptop", label: "Laptop", icon: Laptop },
  { id: "MacBook", label: "MacBook", icon: Laptop },
  { id: "accessories", label: "Accessories", icon: Usb },
  { id: "Tablet", label: "Tablet", icon: Tablet },
];

const brandsWithIcon = [
  { id: "dell", label: "Dell" },
  { id: "hp", label: "HP" },
  { id: "lenovo", label: "Lenovo" },
  { id: "asus", label: "ASUS" },
  { id: "apple", label: "Apple" },
  { id: "acer", label: "Acer" },
  { id: "msi", label: "MSI" },
];

function ShoppingHome() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const { productList } = useSelector((state) => state.shopProducts);
  const { cartItems } = useSelector((state) => state.shopCart);
  const { featureImageList: apiFeatureImages } = useSelector(
    (state) => state.commonFeature
  );
  const { user } = useSelector((state) => state.auth);
  const { items: recommendations, loading } = useSelector(
    (state) => state.recommendations
  );

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { toast } = useToast();

  const featureImageList = useMemo(
    () =>
      apiFeatureImages?.length
        ? apiFeatureImages
        : [{ image: bannerOne }, { image: bannerTwo }, { image: bannerThree }],
    [apiFeatureImages]
  );

  const activeSlideIndex =
    featureImageList.length > 0 ? currentSlide % featureImageList.length : 0;

  useEffect(() => {
    dispatch(fetchAllFilteredProducts({ filterParams: {}, sortParams: "" }));
    dispatch(getFeatureImages());
  }, [dispatch]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % featureImageList.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [featureImageList.length]);

  useEffect(() => {
    if (user?.id) {
      dispatch(fetchRecommendations());
    }
  }, [dispatch, user?.id]);

  const handleGetProductDetails = (productId) => {
    navigate(`/shop/product/${productId}`);
  };

  const handleCategoryClick = (categoryId) => {
    sessionStorage.removeItem("filters");
    navigate(`/shop/listing?category=${encodeURIComponent(categoryId)}`);
  };

  const handleBrandClick = (brandId) => {
    sessionStorage.removeItem("filters");
    navigate(`/shop/listing?brand=${encodeURIComponent(brandId)}`);
  };

  const handleAddtoCart = (productId, totalStock) => {
    if (!user?.id) {
      return toast({ title: "Please login first", variant: "destructive" });
    }

    const stockCheck = validateStockAddition(cartItems, productId, 1, totalStock);
    if (!stockCheck.ok) {
      return toast({ title: stockCheck.message, variant: "destructive" });
    }

    dispatch(addToCart({ productId, quantity: 1 })).then((res) => {
      if (res?.payload?.success) {
        dispatch(fetchCartItems());
        toast({ title: "Product added to cart" });
      } else {
        toast({
          title: res?.payload?.message || "Failed to add product to cart",
          variant: "destructive",
        });
      }
    });
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* HERO */}
      <div className="relative w-full h-[500px] overflow-hidden">
        {featureImageList.map((slide, index) => (
          <img
            key={slide._id || index}
            src={slide.image}
            alt={`Featured banner ${index + 1}`}
            className={`absolute w-full h-full object-cover transition-opacity duration-700 ${
              index === activeSlideIndex ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
      </div>

      {/* RECOMMENDATIONS */}
      <section className="py-10 px-6">
        <h2 className="text-2xl font-bold mb-6">
          {recommendations.length > 0
            ? "Recommended for You 🎯"
            : "Trending Products 🔥"}
        </h2>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {recommendations.map((product) => (
              <div
                key={product._id}
                className="bg-white p-3 rounded shadow hover:shadow-lg transition"
              >
                <img
                  src={product.images?.[0] || "https://via.placeholder.com/150"}
                  alt={product.title || "Recommended product"}
                  onClick={() => handleGetProductDetails(product._id)}
                  className="w-full h-40 object-cover rounded cursor-pointer"
                />

                <h4 className="mt-2 text-sm font-semibold">{product.title}</h4>

                <p className="text-green-600 font-bold">
                  ₹{product.salePrice > 0 ? product.salePrice : product.price}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CATEGORY */}
      <section className="py-10 bg-white">
        <h2 className="text-2xl font-bold text-center mb-6">
          Shop by Category
        </h2>

        <div className="flex justify-center gap-8 flex-wrap">
          {categoriesWithIcon.map((cat) => (
            <div
              key={cat.id}
              onClick={() => handleCategoryClick(cat.id)}
              className="flex flex-col items-center cursor-pointer group"
            >
              <div className="p-4 bg-gray-100 rounded-full shadow group-hover:bg-pink-500 transition">
                <cat.icon className="w-8 h-8 group-hover:text-white" />
              </div>
              <p className="mt-2 text-sm font-medium">{cat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* BRANDS */}
      <section className="py-10">
        <h2 className="text-2xl font-bold text-center mb-6">Top Brands</h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-6 px-6">
          {brandsWithIcon.map((brand) => (
            <div
              key={brand.id}
              onClick={() => handleBrandClick(brand.id)}
              className="bg-white shadow-md rounded-xl p-4 text-center hover:shadow-lg transition cursor-pointer"
            >
              <p className="font-semibold">{brand.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8">Products</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {productList?.map((product) => {
              const isOutOfStock = (product?.totalStock ?? 0) <= 0;
              const hasSalePrice = Number(product?.salePrice) > 0;

              return (
                <div
                  key={product._id}
                  className="bg-white rounded-xl shadow-md hover:shadow-xl transition p-3"
                >
                  <img
                    src={
                      product.images?.[0] || "https://via.placeholder.com/150"
                    }
                    alt={product.title || "Product"}
                    onClick={() => handleGetProductDetails(product._id)}
                    className="h-48 w-full object-cover rounded-lg cursor-pointer"
                  />

                  <h3 className="mt-2 font-semibold">{product.title}</h3>

                  <div className="flex items-center gap-2">
                    <p
                      className={`font-bold ${
                        hasSalePrice
                          ? "line-through text-gray-400 text-sm"
                          : "text-pink-500"
                      }`}
                    >
                      ₹{product.price}
                    </p>
                    {hasSalePrice ? (
                      <p className="text-green-600 font-bold">
                        ₹{product.salePrice}
                      </p>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() =>
                      handleAddtoCart(product._id, product.totalStock)
                    }
                    className={`w-full mt-2 py-2 rounded text-white ${
                      isOutOfStock
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-black"
                    }`}
                  >
                    {isOutOfStock ? "Out Of Stock" : "Add to Cart"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

export default ShoppingHome;