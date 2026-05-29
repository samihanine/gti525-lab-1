import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout.jsx";
import HomePage from "./pages/HomePage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import NetworkPage from "./pages/NetworkPage.jsx";
import StatisticsPage from "./pages/StatisticsPage.jsx";
import PoiPage from "./pages/PoiPage.jsx";
import AssistantPage from "./pages/AssistantPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="a-propos" element={<AboutPage />} />
        <Route path="reseau-cyclable" element={<NetworkPage />} />
        <Route path="statistiques" element={<StatisticsPage />} />
        <Route path="points-interet" element={<PoiPage />} />
        <Route path="assistant" element={<AssistantPage />} />
      </Route>
    </Routes>
  );
}
