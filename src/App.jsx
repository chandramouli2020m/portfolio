import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import PublicPortfolio from './pages/PublicPortfolio.jsx';
import ResumePage from './pages/ResumePage.jsx';
import AdminPage from './pages/AdminPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicPortfolio />} />
        <Route path="/resume" element={<ResumePage />} />
        <Route path="/cv" element={<Navigate to="/resume" replace />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
