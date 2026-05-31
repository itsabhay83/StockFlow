import { useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Customers from "./pages/Customers";
import Dashboard from "./pages/Dashboard";
import Orders from "./pages/Orders";
import Products from "./pages/Products";

const titles = { "/": "Dashboard", "/products": "Products", "/customers": "Customers", "/orders": "Orders" };
export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  return (
    <div className="min-h-screen">
      <Sidebar open={sidebarOpen} close={() => setSidebarOpen(false)} />
      <div className="md:ml-64">
        <Navbar title={titles[location.pathname] || "StockFlow"} openSidebar={() => setSidebarOpen(true)} />
        <main className="p-5 md:p-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
