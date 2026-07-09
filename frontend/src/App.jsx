import React, { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import WhatsAppFloat from "./components/WhatsAppFloat.jsx";
import Home from "./pages/Home.jsx";
import Shop from "./pages/Shop.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import Cart from "./pages/Cart.jsx";
import Contact from "./pages/Contact.jsx";
import { api } from "./api.js";

export default function App() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    api.getSettings().then(setSettings).catch(() => {});
  }, []);

  return (
    <>
      <Header settings={settings} />
      <Routes>
        <Route path="/" element={<Home settings={settings} />} />
        <Route path="/shop" element={<Shop settings={settings} />} />
        <Route path="/product/:slug" element={<ProductDetail settings={settings} />} />
        <Route path="/cart" element={<Cart settings={settings} />} />
        <Route path="/contact" element={<Contact settings={settings} />} />
      </Routes>
      <Footer settings={settings} />
      <WhatsAppFloat whatsappNumber={settings?.whatsapp_number} />
    </>
  );
}
