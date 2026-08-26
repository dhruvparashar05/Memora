import React from "react";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { MeetingProvider } from "./context/MeetingContext";
import AppRoutes from "./routes/AppRoutes";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MeetingProvider>
          <AppRoutes />
        </MeetingProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
