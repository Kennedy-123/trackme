import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";

interface ActiveSessionsProps {
  sessionId: string;
  onStop: () => void;
}

export function ActiveSessions({ sessionId, onStop }: ActiveSessionsProps) {
  return (
    <Card className="rounded-2xl bg-gray-900 border border-gray-800 shadow-xl">
      <CardContent>
        <h2 className="text-lg font-semibold mb-2 text-gray-200">
          Active Sharing Sessions
        </h2>

        <div className="flex justify-between items-center border-b border-gray-800 py-2">
          <span className="text-gray-300">Session #{sessionId}</span>

          <Button
            size="sm"
            onClick={onStop}
            className="bg-red-500 hover:bg-red-600 text-white hover:cursor-pointer"
          >
            Stop
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
