import ProductFilter from "@/components/shopping-view/filter";
import ShoppingProductTile from "@/components/shopping-view/product-tile";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/components/ui/use-toast";
import { sortOptions } from "@/config";
import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";
import { fetchAllFilteredProducts } from "@/store/shop/products-slice";
import { validateStockAddition } from "@/lib/utils";
import { ArrowUpDownIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams, useNavigate } from "react-router-dom";

function createSearchParamsHelper(filterParams) {
  const queryParams = new URLSearchParams();

  for (const [key, value] of Object.entries(filterParams || {})) {
    if (Array.isArray(value) && value.length > 0) {
      queryParams.set(key, value.join(","));
    }
  }

  return queryParams;
}

function parseFiltersFromParams(categoryParam, brandParam) {
  const nextFilters = {};
  if (categoryParam) {
    nextFilters.category = categoryParam
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);
  }
  if (brandParam) {
    nextFilters.brand = brandParam
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return nextFilters;
}

function ShoppingListing() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { productList, isLoading } = useSelector(
    (state) => state.shopProducts
  );
  const { cartItems } = useSelector((state) => state.shopCart);
  const { user } = useSelector((state) => state.auth);

  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get("category");
  const brandParam = searchParams.get("brand");

  const [filters, setFilters] = useState(() => {
    if (categoryParam || brandParam) {
      return parseFiltersFromParams(categoryParam, brandParam);
    }
    try {
      return JSON.parse(sessionStorage.getItem("filters")) || {};
    } catch {
      return {};
    }
  });
  const [sort, setSort] = useState("price-lowtohigh");

  const { toast } = useToast();

  function handleSort(value) {
    setSort(value);
  }

  function handleFilter(getSectionId, getCurrentOption) {
    const existingSection = Array.isArray(filters[getSectionId])
      ? filters[getSectionId]
      : [];
    const nextSection = existingSection.includes(getCurrentOption)
      ? existingSection.filter((item) => item !== getCurrentOption)
      : [...existingSection, getCurrentOption];

    const nextFilters = { ...filters };
    if (nextSection.length > 0) {
      nextFilters[getSectionId] = nextSection;
    } else {
      delete nextFilters[getSectionId];
    }

    setFilters(nextFilters);
    sessionStorage.setItem("filters", JSON.stringify(nextFilters));
    setSearchParams(createSearchParamsHelper(nextFilters));
  }

  function handleGetProductDetails(id) {
    navigate(`/shop/product/${id}`);
  }

  function handleAddtoCart(id, stock) {
    if (!user?.id) {
      toast({ title: "Please login first", variant: "destructive" });
      return;
    }

    const stockCheck = validateStockAddition(cartItems, id, 1, stock);
    if (!stockCheck.ok) {
      toast({ title: stockCheck.message, variant: "destructive" });
      return;
    }

    dispatch(
      addToCart({
        productId: id,
        quantity: 1,
      })
    ).then((data) => {
      if (data?.payload?.success) {
        dispatch(fetchCartItems());
        toast({ title: "Product added to cart" });
      } else {
        toast({
          title: data?.payload?.message || "Failed to add product to cart",
          variant: "destructive",
        });
      }
    });
  }

  useEffect(() => {
    if (categoryParam || brandParam) {
      const nextFromUrl = parseFiltersFromParams(categoryParam, brandParam);
      setFilters(nextFromUrl);
      sessionStorage.setItem("filters", JSON.stringify(nextFromUrl));
    } else if (!sessionStorage.getItem("filters")) {
      setFilters({});
    }
  }, [categoryParam, brandParam]);

  useEffect(() => {
    if (sort) {
      dispatch(
        fetchAllFilteredProducts({
          filterParams: filters,
          sortParams: sort,
        })
      );
    }
  }, [dispatch, sort, filters]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-6 p-4 md:p-6">
      <ProductFilter filters={filters} handleFilter={handleFilter} />

      <div className="bg-white w-full rounded-lg shadow-sm">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-lg font-bold">Filtered Products</h2>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline">
                <ArrowUpDownIcon className="h-4 w-4 mr-1" />
                Sort
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent>
              <DropdownMenuRadioGroup value={sort} onValueChange={handleSort}>
                {sortOptions.map((item) => (
                  <DropdownMenuRadioItem key={item.id} value={item.id}>
                    {item.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4">
          {isLoading ? (
            <p>Loading products...</p>
          ) : productList?.length > 0 ? (
            productList.map((item) => (
              <ShoppingProductTile
                key={item._id}
                product={item}
                handleGetProductDetails={handleGetProductDetails}
                handleAddtoCart={handleAddtoCart}
              />
            ))
          ) : (
            <p>No products found</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default ShoppingListing;