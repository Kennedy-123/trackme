  export const extractSessionId = (link: string): string | null => {
    try {
      const url = new URL(link);
      const sessionId = url.pathname.split("/").pop();
      return sessionId || null;
    } catch {
      return null;
    }
  };