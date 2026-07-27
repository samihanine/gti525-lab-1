import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout.jsx";
import HomePage from "./pages/home/HomePage.jsx";
import AboutPage from "./pages/about/AboutPage.jsx";
import NetworkPage from "./pages/network/NetworkPage.jsx";
import StatisticsPage from "./pages/statistics/StatisticsPage.jsx";
import PoiPage from "./pages/poi/PoiPage.jsx";
import AssistantPage from "./pages/assistant/AssistantPage.jsx";
import AuthPage from "./pages/auth/AuthPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="reseau-cyclable" element={<NetworkPage />} />
        <Route path="statistiques" element={<StatisticsPage />} />
        <Route path="points-interet" element={<PoiPage />} />
        <Route path="assistant" element={<AssistantPage />} />
        <Route path="connexion" element={<AuthPage mode="connexion" />} />
        <Route path="inscription" element={<AuthPage mode="inscription" />} />
        <Route path="a-propos" element={<AboutPage />} />
      </Route>
    </Routes>
  );
}
