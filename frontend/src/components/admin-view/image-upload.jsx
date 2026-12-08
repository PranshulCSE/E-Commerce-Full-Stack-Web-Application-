import { UploadCloudIcon, XIcon } from "lucide-react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { useCallback, useEffect, useId, useRef } from "react";
import { Button } from "../ui/button";
import api from "@/lib/api";
import { Skeleton } from "../ui/skeleton";
import { useToast } from "../ui/use-toast";

const MAX_UPLOAD_FILES = 5;

function ProductImageUpload({
  imageFile,
  setImageFile,
  imageLoadingState,
  uploadedImageUrl,
  setUploadedImageUrl,
  setImageLoadingState,
  isEditMode,
}) {
  const inputRef = useRef(null);
  const inputId = useId();
  const { toast } = useToast();

  const normalizedUrls = Array.isArray(uploadedImageUrl)
    ? uploadedImageUrl
    : uploadedImageUrl
      ? [uploadedImageUrl]
      : [];

  function handleSelectedFiles(fileList) {
    if (isEditMode) return;
    const files = Array.from(fileList || []).filter((file) =>
      file.type?.startsWith("image/")
    );
    if (files.length === 0) {
      toast({
        title: "Please select valid image files",
        variant: "destructive",
      });
      return;
    }
    if (files.length > MAX_UPLOAD_FILES) {
      toast({
        title: `You can upload up to ${MAX_UPLOAD_FILES} images at once`,
        variant: "destructive",
      });
    }
    setImageFile(files.slice(0, MAX_UPLOAD_FILES));
  }

  function handleImageFileChange(event) {
    handleSelectedFiles(event.target.files);
  }

  function handleDragOver(event) {
    event.preventDefault();
  }

  function handleDrop(event) {
    event.preventDefault();
    handleSelectedFiles(event.dataTransfer.files);
  }

  function handleRemoveImage() {
    setImageFile([]);
    setUploadedImageUrl([]);
    if (inputRef.current) inputRef.current.value = "";
  }

  const uploadImageToCloudinary = useCallback(async () => {
    if (!Array.isArray(imageFile) || imageFile.length === 0) return;

    setImageLoadingState(true);

    try {
      const data = new FormData();

      imageFile.forEach((file) => {
        data.append("my_file", file);
      });

      const response = await api.post(
        "/api/admin/products/upload-image",
        data
      );

      if (response?.data?.success && Array.isArray(response.data.images)) {
        setUploadedImageUrl(response.data.images);
      } else {
        toast({
          title: response?.data?.message || "Image upload failed",
          variant: "destructive",
        });
      }
    } catch (err) {
      toast({
        title: err?.response?.data?.message || "Image upload failed",
        variant: "destructive",
      });
    } finally {
      setImageLoadingState(false);
      setImageFile([]);
      if (inputRef.current) inputRef.current.value = "";
    }
  }, [imageFile, setImageFile, setImageLoadingState, setUploadedImageUrl, toast]);

  useEffect(() => {
    if (Array.isArray(imageFile) && imageFile.length > 0) {
      uploadImageToCloudinary();
    }
  }, [imageFile, uploadImageToCloudinary]);

  return (
    <div className="w-full mt-4 max-w-md mx-auto">
      <Label className="text-lg font-semibold mb-2 block">
        Upload Images
      </Label>

      <div
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-lg p-4 ${
          isEditMode ? "opacity-60" : ""
        }`}
      >
        <Input
          id={inputId}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          ref={inputRef}
          onChange={handleImageFileChange}
          disabled={isEditMode}
        />

        {normalizedUrls.length > 0 ? (
          <div className="grid grid-cols-3 gap-2">
            {normalizedUrls.map((img, i) => (
              <img
                key={`${img}-${i}`}
                src={img}
                alt={`Uploaded product ${i + 1}`}
                className="w-full h-24 object-cover rounded"
              />
            ))}

            {!isEditMode && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 bg-black/60 text-white hover:bg-black"
                onClick={handleRemoveImage}
                aria-label="Remove uploaded images"
              >
                <XIcon className="w-4 h-4" />
              </Button>
            )}
          </div>
        ) : imageLoadingState ? (
          <Skeleton className="h-32 bg-gray-100" />
        ) : (
          <Label
            htmlFor={inputId}
            className={`flex flex-col items-center justify-center h-32 cursor-pointer ${
              isEditMode ? "cursor-not-allowed" : ""
            }`}
          >
            <UploadCloudIcon className="w-10 h-10 text-muted-foreground mb-2" />
            <span>Drag & drop or click to upload images</span>
          </Label>
        )}
      </div>
    </div>
  );
}

export default ProductImageUpload;