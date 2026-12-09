import ProductImageUpload from "@/components/admin-view/image-upload";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { addFeatureImage, getFeatureImages } from "@/store/common-slice";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import api from "@/lib/api";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

function AdminDashboard() {
  const [imageFile, setImageFile] = useState([]);
  const [uploadedImageUrl, setUploadedImageUrl] = useState([]);
  const [imageLoadingState, setImageLoadingState] = useState(false);

  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
  });

  const [chartData, setChartData] = useState([]);

  const dispatch = useDispatch();
  const { toast } = useToast();
  const { featureImageList } = useSelector((state) => state.commonFeature);

  useEffect(() => {
    api
      .get("/api/shop/order/dashboard")
      .then(({ data: res }) => {
        if (!res?.success) {
          throw new Error("Failed to load dashboard data");
        }
        setStats({
          totalOrders: res.totalOrders ?? 0,
          totalRevenue: res.totalRevenue ?? 0,
        });

        const salesData = res.salesData || {};
        const formattedData = Object.keys(salesData)
          .sort()
          .map((date) => ({
            date,
            revenue: salesData[date],
          }));

        setChartData(formattedData);
      })
      .catch((error) => {
        console.error("Dashboard request failed:", error);
      });
  }, []);

  function handleUploadFeatureImage() {
    const imageUrl = Array.isArray(uploadedImageUrl)
      ? uploadedImageUrl[0]
      : uploadedImageUrl;

    if (!imageUrl) {
      toast({
        title: "Please upload a feature image first",
        variant: "destructive",
      });
      return;
    }

    dispatch(addFeatureImage(imageUrl)).then((data) => {
      if (data?.payload?.success) {
        dispatch(getFeatureImages());
        setImageFile([]);
        setUploadedImageUrl([]);
        toast({ title: "Feature image uploaded" });
      } else {
        toast({
          title: data?.payload?.message || "Failed to save feature image",
          variant: "destructive",
        });
      }
    });
  }

  useEffect(() => {
    dispatch(getFeatureImages());
  }, [dispatch]);

  return (
    <div className="p-6 space-y-8">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white shadow p-4 rounded">
          <h3>Total Orders</h3>
          <p className="text-xl font-bold">{stats.totalOrders}</p>
        </div>

        <div className="bg-white shadow p-4 rounded">
          <h3>Total Revenue</h3>
          <p className="text-xl font-bold">₹{stats.totalRevenue}</p>
        </div>
      </div>

      <div className="bg-white p-4 shadow rounded">
        <h3 className="mb-4 font-semibold">Sales Chart</h3>

        <div className="w-full h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <CartesianGrid stroke="#ccc" />
              <Line type="monotone" dataKey="revenue" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <ProductImageUpload
        imageFile={imageFile}
        setImageFile={setImageFile}
        uploadedImageUrl={uploadedImageUrl}
        setUploadedImageUrl={setUploadedImageUrl}
        setImageLoadingState={setImageLoadingState}
        imageLoadingState={imageLoadingState}
      />

      <Button
        onClick={handleUploadFeatureImage}
        disabled={
          imageLoadingState ||
          !Array.isArray(uploadedImageUrl) ||
          uploadedImageUrl.length === 0
        }
        className="w-full"
      >
        Upload
      </Button>

      <div className="flex flex-col gap-4">
        {featureImageList?.map((img) => (
          <img
            key={img._id}
            src={img.image}
            alt="Featured store banner"
            className="w-full h-[300px] object-cover rounded"
          />
        ))}
      </div>
    </div>
  );
}

export default AdminDashboard;