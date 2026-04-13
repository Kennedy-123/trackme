import { useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";

interface VerifyTrackingLinkResponse {
  valid: boolean;
  sessionId: string;
  expiresAt: string;
}

export const useVerifyTrackingLink = () => {
  const [data, setData] = useState<VerifyTrackingLinkResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const API_URL = import.meta.env.VITE_API_URL;

  const verifyTrackingLink = async (sessionId: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.post<VerifyTrackingLinkResponse>(
        `${API_URL}/verify-tracking-link`,
        { sessionId }
      );

      setData(response.data);
      toast.success("Tracking link is valid!");
      return response.data;
    } catch {
      const errorMessage = "Failed to verify tracking link";
      
      setError(errorMessage);
      toast.error(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    verifyTrackingLink,
    data,
    loading,
    error,
  };
};
