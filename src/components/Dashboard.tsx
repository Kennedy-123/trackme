import { useState, useEffect } from "react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { MapPin, Share2, Shield, Search, Copy, Check } from "lucide-react";
import { useShareLocation } from "../hooks/useShareLocation";
import { useTracking } from "../hooks/useTracking";
import { toast } from "react-hot-toast";
import { socket } from "../socket";
import { ActiveSessions } from "./ActiveSessions";
import { extractSessionId } from "./utils/extractSessionId";
import { createHandleGenerateLink } from "./utils/handleGenerateLink";
import { createHandleCopyLink } from "./utils/handleCopyLink";
import { useVerifyTrackingLink } from "../hooks/useVerifyTrackingLink";

export default function LocationShareUI() {
  const [selectedDuration, setSelectedDuration] = useState("");
  const [copied, setCopied] = useState(false);
  const [trackingLink, setTrackingLink] = useState("");
  const [isTracking, setIsTracking] = useState(false);
  const { shareLocation, loading } = useShareLocation();
  const { startTracking, stopTracking } = useTracking();
  const {verifyTrackingLink} = useVerifyTrackingLink()
  const [trackingData, setTrackingData] = useState<{
    sessionId: string;
    trackingLink: string;
    expiry: number;
  } | null>(null);

  const [liveLocation, setLiveLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  // Always listen for location updates
  useEffect(() => {
    const handleReceiveLocation = ({
      lat,
      lng,
    }: {
      lat: number;
      lng: number;
    }) => {
      setLiveLocation({ lat, lng });
      console.log("Live location updated:", { lat, lng });
    };

    socket.on("receive-location", handleReceiveLocation);

    return () => {
      socket.off("receive-location", handleReceiveLocation);
    };
  }, []);

  // Listen for tracking stopped events only when tracking is active
  useEffect(() => {
    if (isTracking === false) return;

    const handleTrackingStopped = () => {
      toast.success("Tracking session has ended.");
      setIsTracking(false);
      setLiveLocation(null);
    };

    socket.on("tracking-stopped", handleTrackingStopped);

    return () => {
      socket.off("tracking-stopped", handleTrackingStopped);
    };
  }, [isTracking]);

  // Load tracking data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem("trackingData");
    if (!savedData) return;

    const parsed = JSON.parse(savedData);

    // remove if expired
    if (Date.now() > parsed.expiry) {
      localStorage.removeItem("trackingData");
      return;
    }
    setTrackingData(parsed);

    // ✅ use parsed directly (not state)
    if (parsed.sessionId) {
      startTracking(parsed.sessionId, "sender");
      setIsTracking(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save tracking data to localStorage whenever it changes
  useEffect(() => {
    if (trackingData) {
      localStorage.setItem("trackingData", JSON.stringify(trackingData));
    } else {
      localStorage.removeItem("trackingData");
    }
  }, [trackingData]);

  useEffect(() => {
    const handleTrackingExpired = ({ sessionId }: { sessionId: string }) => {
      if (trackingData?.sessionId === sessionId) {
        toast.error("Tracking session has expired.");
        stopTracking(sessionId);
        setTrackingData(null);
        window.location.reload();
      }
    };

    socket.on("trackingExpired", handleTrackingExpired);

    return () => {
      socket.off("trackingExpired", handleTrackingExpired);
    };
  }, [trackingData?.sessionId, stopTracking]);

  const handleGenerateLinkClick = createHandleGenerateLink(
    selectedDuration,
    shareLocation,
    setTrackingData,
    startTracking,
  );

  const handleStopTracking = () => {
    stopTracking(trackingData?.sessionId || "");
    setTrackingData(null);
    setIsTracking(false);
  };

  const handleCopyLink = createHandleCopyLink(trackingData, setCopied);

  const handleTrack = async () => {
    if (!trackingLink.trim()) {
      toast.error("Please paste a tracking link");
      return;
    }

    const session = extractSessionId(trackingLink);
    if (!session) {
      toast.error("Invalid tracking link format");
      return;
    }

    const verificationResult = await verifyTrackingLink(session);
    if (!verificationResult) {
      // Verification failed - error already shown by hook
      return;
    }

    startTracking(session, "viewer", () => {
      setIsTracking(true);
    });
    setTrackingLink(""); // Clear input after successful join
  };

  return (
    <div className="min-h-screen bg-black  p-4 flex flex-col gap-4">
      {/* Header */}
      <div className="flex justify-between items-center px-2">
        <h1 className="text-2xl font-bold text-blue-500">TrackMe</h1>

        <Button
          variant="outline"
          className="border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white"
        >
          <Shield className="mr-2 w-4 h-4 text-blue-400" /> Privacy Safe
        </Button>
      </div>

      {/* Track Someone Section */}
      <Card className="rounded-2xl bg-gray-900 border border-gray-800 shadow-xl">
        <CardContent className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold flex items-center text-gray-200">
            <Search className="mr-2 text-blue-400" /> Track Someone
          </h2>

          <div className="flex gap-2">
            <Input
              placeholder="Paste tracking link here..."
              value={trackingLink}
              onChange={(e) => setTrackingLink(e.target.value)}
              className="flex-1 bg-gray-950 border border-gray-800 text-gray-200 placeholder-gray-500 focus:ring-2 focus:ring-blue-500"
            />
            <Button
              onClick={handleTrack}
              // disabled={isTracking}
              className="bg-blue-500 hover:bg-blue-600 text-white hover:cursor-pointer"
            >
              {isTracking ? "Tracking..." : "Track"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Share Location Card */}
      <Card className="rounded-2xl bg-gray-900 border border-gray-800 shadow-xl">
        <CardContent className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold flex items-center text-gray-200">
            <MapPin className="mr-2 text-blue-400" /> Share My Location
          </h2>

          <div className="flex gap-2">
            <select
              value={selectedDuration}
              onChange={(e) => setSelectedDuration(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-800 bg-gray-950 text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select duration</option>
              <option value="10">10 mins</option>
              <option value="30">30 mins</option>
              <option value="60">1 hr</option>
            </select>
          </div>

          <Button
            className="w-full bg-blue-500 hover:bg-blue-600 text-white"
            disabled={!selectedDuration || loading || trackingData !== null}
            onClick={handleGenerateLinkClick}
          >
            <Share2 className="mr-2 text-white" />{" "}
            {loading ? "Generating..." : "Generate Tracking Link"}
          </Button>

          <div className="flex gap-2">
            <Input
              value={
                trackingData?.trackingLink ||
                "https://trackme.app/session/abc123"
              }
              readOnly
              className="bg-gray-950 border border-gray-800 text-gray-200 placeholder-gray-500 focus:ring-2 focus:ring-blue-500"
            />

            {trackingData?.trackingLink && (
              <Button
                size="sm"
                variant="outline"
                onClick={handleCopyLink}
                className="px-3 text-gray-200 hover:bg-gray-800 hover:cursor-pointer"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-green-400" />
                ) : (
                  <Copy className="w-4 h-4 text-blue-400" />
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Map Preview */}
      <Card className="rounded-2xl bg-gray-900 border border-gray-800 shadow-xl h-100">
        <CardContent className="flex items-center justify-center h-full text-gray-500">
          {!isTracking && "Not tracking"}
          {isTracking && !liveLocation && "Connecting to live location..."}
          {liveLocation && (
            <div className="text-gray-200 text-center">
              <p>Latitude: {liveLocation.lat}</p>
              <p>Longitude: {liveLocation.lng}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Active Sessions */}
      {trackingData?.sessionId && (
        <ActiveSessions
          sessionId={trackingData.sessionId}
          onStop={handleStopTracking}
        />
      )}
    </div>
  );
}
