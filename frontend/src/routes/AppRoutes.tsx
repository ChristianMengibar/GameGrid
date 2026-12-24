import { Routes, Route } from 'react-router-dom';

import MainLayout from '../layouts/MainLayout';

import HomePage from '../pages/HomePage';
import PlatformPage from '../pages/PlatformPage';
import WishlistPage from '../pages/WishlistPage';
import SettingsPage from '../pages/SettingsPage';
import NotFoundPage from '../pages/NotFoundPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />

        <Route
          path="platform/:platformId"
          element={<PlatformPage />}
        />

        <Route
          path="wishlist"
          element={<WishlistPage />}
        />

        <Route
          path="settings"
          element={<SettingsPage />}
        />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}