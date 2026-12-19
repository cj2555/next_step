import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import TaskTypes from "./pages/TaskTypes";
import PracticeTasks from "./pages/PracticeTasks";
import TaskPractice from "./pages/TaskPractice";
import Dashboard from "./pages/Dashboard";
import MyCourses from "./pages/MyCourses";
import StudyCentre from "./pages/StudyCentre";
import MockTests from "./pages/MockTests";
import MockTestPage from "./pages/MockTestPage";
import TeacherStudent from "./pages/TeacherStudent";
import VocabBooks from "./pages/VocabBooks";
import VocabularyWords from "./pages/VocabularyWords";
import VIPCentre from "./pages/VIPCentre";
import HelpQA from "./pages/HelpQA";
import ContactUs from "./pages/ContactUs";
import Settings from "./pages/Settings";
import Guide from "./pages/Guide";
import ZenPracticePage from "./pages/ZenPracticePage";
import ZenPracticeSessionPage from "./pages/ZenPracticeSessionPage";
import ZenPracticeResultsPage from "./pages/ZenPracticeResultsPage";
import ShadowingPage from "./pages/ShadowingPage";
import { ProtectedRoute } from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/auth" element={<Auth />} />
          <Route path="/" element={<ProtectedRoute><Index /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Index /></ProtectedRoute>} />
          <Route path="/my-courses" element={<ProtectedRoute><MyCourses /></ProtectedRoute>} />
          <Route path="/study-centre" element={<ProtectedRoute><StudyCentre /></ProtectedRoute>} />
          <Route path="/mock-tests" element={<ProtectedRoute><MockTests /></ProtectedRoute>} />
          <Route path="/mock-test/:testId" element={<MockTestPage />} />
          <Route path="/teacher-student" element={<ProtectedRoute><TeacherStudent /></ProtectedRoute>} />
          <Route path="/vocab-books" element={<ProtectedRoute><VocabBooks /></ProtectedRoute>} />
          <Route path="/vocab-books/:bookId" element={<ProtectedRoute><VocabularyWords /></ProtectedRoute>} />
          <Route path="/vip-centre" element={<ProtectedRoute><VIPCentre /></ProtectedRoute>} />
          <Route path="/help-qa" element={<ProtectedRoute><HelpQA /></ProtectedRoute>} />
          <Route path="/contact-us" element={<ProtectedRoute><ContactUs /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="/task-types/:skillCategoryId" element={<ProtectedRoute><TaskTypes /></ProtectedRoute>} />
          <Route path="/practice-tasks/:taskTypeId" element={<ProtectedRoute><PracticeTasks /></ProtectedRoute>} />
          <Route path="/practice-tasks/:taskTypeId/task/:taskId" element={<ProtectedRoute><TaskPractice /></ProtectedRoute>} />
          <Route path="/guide" element={<ProtectedRoute><Guide /></ProtectedRoute>} />
          <Route path="/guide/:section" element={<ProtectedRoute><Guide /></ProtectedRoute>} />
          <Route path="/zen-practice" element={<ProtectedRoute><ZenPracticePage /></ProtectedRoute>} />
          <Route path="/zen-practice/session" element={<ProtectedRoute><ZenPracticeSessionPage /></ProtectedRoute>} />
          <Route path="/zen-practice/results" element={<ProtectedRoute><ZenPracticeResultsPage /></ProtectedRoute>} />
          <Route path="/shadowing" element={<ProtectedRoute><ShadowingPage /></ProtectedRoute>} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>

      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
