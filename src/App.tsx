import LocationShareUI from "./components/Dashboard";
import { Toaster } from "react-hot-toast";

function App() {
  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />
      <LocationShareUI />
    </>
  );
}

export default App;
