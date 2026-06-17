import { BrowserRouter } from "react-router-dom";
import { useState, useCallback } from "react";
import AdminRoutes from "./Component/Routes/AdminRoutes";
import UserRoutes from "./Component/Routes/UserRoutes";
import useIncomingCall from "./Component/hooks/useIncomingCall";
import IncomingCallModal from "./Component/common/IncomingCallModal";
import { ThemeProvider } from "./Component/User/ThemeCtx";

function App() {
  const [incomingCall, setIncomingCall] = useState(null); // { from, message }

  const handleCall = useCallback((callData) => {
    // Only show for non-admin users
    const role = localStorage.getItem("role");
    if (role !== "ADMIN") {
      setIncomingCall(callData);
    }
  }, []);

  // Listen for browser calls via WebSocket (only when userId exists)
  useIncomingCall({ onCall: handleCall });

  return (
    <BrowserRouter>
      <ThemeProvider>
        {/* Global incoming call modal — appears on top of everything */}
        {incomingCall && (
          <IncomingCallModal
            caller={incomingCall.from}
            onAccept={() => setIncomingCall(null)}
            onDecline={() => setIncomingCall(null)}
          />
        )}

        <div className="min-h-screen transition-colors duration-300"
             style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}>
     
        <AdminRoutes />
        <UserRoutes />
        </div>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;

