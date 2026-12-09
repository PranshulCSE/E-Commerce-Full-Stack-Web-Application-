import { useEffect, useState } from "react";
import CommonForm from "../common/form";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { addressFormControls } from "@/config";
import { useDispatch, useSelector } from "react-redux";
import {
  addNewAddress,
  deleteAddress,
  editAddress,
  fetchAllAddresses,
} from "@/store/shop/address-slice";
import AddressCard from "./address-card";
import { useToast } from "../ui/use-toast";

const initialAddressFormData = {
  address: "",
  city: "",
  phone: "",
  pincode: "",
  notes: "",
};

function Address({ setCurrentSelectedAddress, selectedId }) {
  const [formData, setFormData] = useState(initialAddressFormData);
  const [currentEditedId, setCurrentEditedId] = useState(null);
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { addressList, isLoading } = useSelector((state) => state.shopAddress);
  const { toast } = useToast();

  function handleManageAddress(event) {
    event.preventDefault();

    if ((addressList?.length || 0) >= 3 && currentEditedId === null) {
      setFormData(initialAddressFormData);
      toast({
        title: "You can add max 3 addresses",
        variant: "destructive",
      });

      return;
    }

    const action =
      currentEditedId !== null
        ? editAddress({
            addressId: currentEditedId,
            formData,
          })
        : addNewAddress(formData);

    dispatch(action).then((data) => {
      if (data?.payload?.success) {
        dispatch(fetchAllAddresses());
        setCurrentEditedId(null);
        setFormData(initialAddressFormData);
        toast({
          title:
            currentEditedId !== null
              ? "Address updated successfully"
              : "Address added successfully",
        });
      } else {
        toast({
          title: data?.payload?.message || "Failed to save address",
          variant: "destructive",
        });
      }
    });
  }

  function handleDeleteAddress(getCurrentAddress) {
    dispatch(deleteAddress({ addressId: getCurrentAddress._id })).then(
      (data) => {
        if (data?.payload?.success) {
          dispatch(fetchAllAddresses());
          if (currentEditedId === getCurrentAddress._id) {
            setCurrentEditedId(null);
            setFormData(initialAddressFormData);
          }
          if (
            selectedId?._id === getCurrentAddress._id &&
            setCurrentSelectedAddress
          ) {
            setCurrentSelectedAddress(null);
          }
          toast({
            title: "Address deleted successfully",
          });
        } else {
          toast({
            title: data?.payload?.message || "Failed to delete address",
            variant: "destructive",
          });
        }
      }
    );
  }

  function handleEditAddress(getCuurentAddress) {
    setCurrentEditedId(getCuurentAddress?._id);
    setFormData({
      address: getCuurentAddress?.address || "",
      city: getCuurentAddress?.city || "",
      phone: getCuurentAddress?.phone || "",
      pincode: getCuurentAddress?.pincode || "",
      notes: getCuurentAddress?.notes || "",
    });
  }

  function isFormValid() {
    return ["address", "city", "phone", "pincode"].every(
      (key) => typeof formData[key] === "string" && formData[key].trim() !== ""
    );
  }

  useEffect(() => {
    if (user?.id) {
      dispatch(fetchAllAddresses());
    }
  }, [dispatch, user?.id]);

  return (
    <Card>
      <div className="mb-5 p-3 grid grid-cols-1 sm:grid-cols-2  gap-2">
        {addressList && addressList.length > 0
          ? addressList.map((singleAddressItem) => (
              <AddressCard
                key={singleAddressItem._id}
                selectedId={selectedId}
                handleDeleteAddress={handleDeleteAddress}
                addressInfo={singleAddressItem}
                handleEditAddress={handleEditAddress}
                setCurrentSelectedAddress={setCurrentSelectedAddress}
              />
            ))
          : null}
      </div>
      <CardHeader>
        <CardTitle>
          {currentEditedId !== null ? "Edit Address" : "Add New Address"}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <CommonForm
          formControls={addressFormControls}
          formData={formData}
          setFormData={setFormData}
          buttonText={currentEditedId !== null ? "Edit" : "Add"}
          onSubmit={handleManageAddress}
          isBtnDisabled={isLoading || !isFormValid()}
        />
      </CardContent>
    </Card>
  );
}

export default Address;
