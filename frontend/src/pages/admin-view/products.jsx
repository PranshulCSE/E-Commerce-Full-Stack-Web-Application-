import ProductImageUpload from "@/components/admin-view/image-upload";
import AdminProductTile from "@/components/admin-view/product-tile";
import CommonForm from "@/components/common/form";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/use-toast";
import { addProductFormElements } from "@/config";
import {
  addNewProduct,
  deleteProduct,
  editProduct,
  fetchAllProducts,
} from "@/store/admin/products-slice";
import { Fragment, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

const initialFormData = {
  images: [],
  title: "",
  description: "",
  category: "",
  brand: "",
  price: "",
  salePrice: "",
  totalStock: "",
  averageReview: 0,
};

function AdminProducts() {
  const [openCreateProductsDialog, setOpenCreateProductsDialog] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [imageFile, setImageFile] = useState([]);
  const [uploadedImageUrl, setUploadedImageUrl] = useState([]);
  const [imageLoadingState, setImageLoadingState] = useState(false);
  const [currentEditedId, setCurrentEditedId] = useState(null);

  const { productList, isLoading } = useSelector(
    (state) => state.adminProducts
  );
  const dispatch = useDispatch();
  const { toast } = useToast();

  function handleImagesChange(urlsOrUpdater) {
    setUploadedImageUrl((prev) => {
      const next =
        typeof urlsOrUpdater === "function"
          ? urlsOrUpdater(prev)
          : urlsOrUpdater;
      setFormData((prevForm) => ({
        ...prevForm,
        images: Array.isArray(next) ? next : [],
      }));
      return next;
    });
  }

  useEffect(() => {
    if (currentEditedId !== null) {
      setUploadedImageUrl(formData.images || []);
    }
    // Only seed uploadedImageUrl when entering/changing edit target
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentEditedId]);

  function resetDialogState() {
    setFormData(initialFormData);
    setImageFile([]);
    setUploadedImageUrl([]);
    setOpenCreateProductsDialog(false);
    setCurrentEditedId(null);
  }

  async function onSubmit(event) {
    event.preventDefault();

    const finalFormData = {
      ...formData,
      images: uploadedImageUrl,
      price: Number(formData.price),
      salePrice:
        formData.salePrice === "" || formData.salePrice === undefined
          ? 0
          : Number(formData.salePrice),
      totalStock: Number(formData.totalStock),
    };

    const action =
      currentEditedId !== null
        ? editProduct({ id: currentEditedId, formData: finalFormData })
        : addNewProduct(finalFormData);

    const data = await dispatch(action);
    if (data?.payload?.success) {
      toast({
        title:
          currentEditedId !== null
            ? "Product updated successfully"
            : "Product added successfully",
      });
      dispatch(fetchAllProducts());
      resetDialogState();
    } else {
      toast({
        title: data?.payload?.message || "Failed to save product",
        variant: "destructive",
      });
    }
  }

  function handleDelete(productId) {
    dispatch(deleteProduct(productId)).then((data) => {
      if (data?.payload?.success) {
        toast({ title: "Product deleted successfully" });
        dispatch(fetchAllProducts());
      } else {
        toast({
          title: data?.payload?.message || "Failed to delete product",
          variant: "destructive",
        });
      }
    });
  }

  function isFormValid() {
    const hasPrice =
      formData.price !== "" &&
      formData.price !== null &&
      Number.isFinite(Number(formData.price)) &&
      Number(formData.price) >= 0;
    const hasStock =
      formData.totalStock !== "" &&
      formData.totalStock !== null &&
      Number.isFinite(Number(formData.totalStock)) &&
      Number(formData.totalStock) >= 0;

    return (
      !imageLoadingState &&
      !isLoading &&
      Array.isArray(uploadedImageUrl) &&
      uploadedImageUrl.length > 0 &&
      Boolean(formData.title?.trim()) &&
      Boolean(formData.description?.trim()) &&
      Boolean(formData.category?.trim()) &&
      Boolean(formData.brand?.trim()) &&
      hasPrice &&
      hasStock
    );
  }

  useEffect(() => {
    dispatch(fetchAllProducts());
  }, [dispatch]);

  return (
    <Fragment>
      <div className="mb-5 w-full flex justify-end">
        <Button onClick={() => setOpenCreateProductsDialog(true)}>
          Add New Product
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
        {productList?.map((productItem) => (
          <AdminProductTile
            key={productItem._id}
            setFormData={setFormData}
            setOpenCreateProductsDialog={setOpenCreateProductsDialog}
            setCurrentEditedId={setCurrentEditedId}
            product={productItem}
            handleDelete={handleDelete}
          />
        ))}
      </div>

      <Sheet
        open={openCreateProductsDialog}
        onOpenChange={(open) => {
          if (!open) {
            resetDialogState();
          } else {
            setOpenCreateProductsDialog(true);
          }
        }}
      >
        <SheetContent side="right" className="overflow-auto">
          <SheetHeader>
            <SheetTitle>
              {currentEditedId !== null ? "Edit Product" : "Add New Product"}
            </SheetTitle>
          </SheetHeader>

          <ProductImageUpload
            imageFile={imageFile}
            setImageFile={setImageFile}
            uploadedImageUrl={uploadedImageUrl}
            setUploadedImageUrl={handleImagesChange}
            setImageLoadingState={setImageLoadingState}
            imageLoadingState={imageLoadingState}
            isEditMode={false}
          />

          <div className="py-6">
            <CommonForm
              onSubmit={onSubmit}
              formData={formData}
              setFormData={setFormData}
              buttonText={currentEditedId !== null ? "Edit" : "Add"}
              formControls={addProductFormElements}
              isBtnDisabled={!isFormValid()}
            />
          </div>
        </SheetContent>
      </Sheet>
    </Fragment>
  );
}

export default AdminProducts;