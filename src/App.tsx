import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { HomePage } from "./pages/HomePage";
import { LessonPage } from "./pages/LessonPage";
import { PlaygroundPage } from "./pages/PlaygroundPage";
import { ToolsPage } from "./pages/ToolsPage";
import { TunerPage } from "./pages/TunerPage";
import { ProfileProvider } from "./profile";

export function App() {
  return (
    <ProfileProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/playground" element={<PlaygroundPage />} />
          <Route path="/tools" element={<ToolsPage />} />
          <Route path="/tools/tuner" element={<TunerPage />} />
          <Route path="/lesson/:lessonId/:step" element={<LessonPage />} />
          <Route path="/lesson/:lessonId" element={<LessonRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ProfileProvider>
  );
}

function LessonRedirect() {
  return <Navigate to="1" replace />;
}
