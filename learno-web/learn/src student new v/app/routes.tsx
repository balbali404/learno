import { createBrowserRouter } from "react-router";
import { DashboardLayout } from "./components/DashboardLayout";
import { DashboardPage } from "./pages/DashboardPage";
import { MyLessonsPage } from "./pages/MyLessonsPage";
import { ProgressPage } from "./pages/ProgressPage";
import { SettingsPage } from "./pages/SettingsPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: DashboardLayout,
    children: [
      { index: true, Component: DashboardPage },
      { path: "lessons", Component: MyLessonsPage },
      { path: "progress", Component: ProgressPage },
      { path: "settings", Component: SettingsPage },
    ],
  },
]);