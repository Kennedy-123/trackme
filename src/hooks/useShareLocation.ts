import { useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";

interface ShareLocationResponse {
  sessionId: string;
  link: string;
  duration: number; // in minutes
}

export const useShareLocation = () => {
  const [data, setData] = useState<ShareLocationResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const API_URL = import.meta.env.VITE_API_URL;

  const shareLocation = async (duration: number) => {
    try {
      setLoading(true);

      const response = await axios.post<ShareLocationResponse>(
        `${API_URL}/share-my-location`,
        { duration },
      );

      setData(response.data);

      const trackingData = {
        sessionId: response.data.sessionId,
        trackingLink: response.data.link,
      };

      localStorage.setItem(
        "trackingData",
        JSON.stringify(trackingData),
      );
      //sessionId for later use
      toast.success("Tracking link generated successfully!");

      return response.data; // useful for chaining
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Something went wrong");
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    shareLocation,
    data,
    loading,
  };
};
