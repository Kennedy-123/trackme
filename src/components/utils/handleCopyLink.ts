import { toast } from "react-hot-toast";

interface TrackingData {
  sessionId: string;
  trackingLink: string;
  expiry: number;
}

export const createHandleCopyLink = (
  trackingData: TrackingData | null,
  setCopied: (copied: boolean) => void
) => {
  return () => {
    const linkToCopy =
      trackingData?.trackingLink ||
      `${import.meta.env.VITE_PLACEHOLDER_API_URL}/session/abc123`;
    navigator.clipboard.writeText(linkToCopy);
    toast.success("Link copied to clipboard!");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
};
