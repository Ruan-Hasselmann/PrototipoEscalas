import { AuthProvider } from "./context/AuthContext";
import AppRoutes from "./router/AppRoutes";
import Navbar from "./components/Navbar";
import { BrowserRouter } from "react-router-dom";
import "./styles/global.css";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-container">
          <Navbar />
          <AppRoutes />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
