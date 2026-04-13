interface ShareLocationResponse {
  sessionId: string;
  link: string;
}

interface TrackingData {
  sessionId: string;
  trackingLink: string;
  expiry: number;
}

export const createHandleGenerateLink = (
  selectedDuration: string,
  shareLocation: (duration: number) => Promise<ShareLocationResponse | null>,
  setTrackingData: (data: TrackingData) => void,
  startTrackingFn: (sessionId: string, role: "sender" | "viewer") => void
) => {
  return async () => {
    const res = await shareLocation(parseInt(selectedDuration));

    if (!res) return;

    // Calculate expiry time (duration in minutes converted to ms)
    const expiryTime = Date.now() + parseInt(selectedDuration) * 60 * 1000;

    // Store tracking data in state
    setTrackingData({
      sessionId: res.sessionId,
      trackingLink: res.link,
      expiry: expiryTime,
    });

    // Start tracking
    startTrackingFn(res.sessionId, "sender");
  };
};
