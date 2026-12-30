/**
 * ============================================================
 * AceIt.AI - Main App Component (Routing Setup)
 * ============================================================
 */

import { Routes, Route, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ToastProvider } from './components/ui/ToastProvider.jsx';

// Context Providers
import { AuthProvider } from './context/AuthContext.jsx';
import { AdminAuthProvider } from './context/AdminAuthContext.jsx';

// Layout Components
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import AppMotion from './components/AppMotion.jsx';
import StudentShell from './components/StudentShell.jsx';

// Route Guards
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AdminProtectedRoute from './components/AdminProtectedRoute.jsx';

// Public / User Pages
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';
import UploadResume from './pages/UploadResume.jsx';
import ResumeResult from './pages/ResumeResult.jsx';
import ResumeHistory from './pages/ResumeHistory.jsx';
import PremiumPlans from './pages/PremiumPlans.jsx';
import StudentFeedback from './pages/StudentFeedback.jsx';
import ResumeBuilder from './pages/ResumeBuilder.jsx';
import MockInterview from './pages/MockInterview.jsx';
import VoiceInterview from './pages/VoiceInterview.jsx';
import SkillGapAnalyzer from './pages/SkillGapAnalyzer.jsx';
import LearningRoadmap from './pages/LearningRoadmap.jsx';
import CoverLetterGenerator from './pages/CoverLetterGenerator.jsx';
import JobTracker from './pages/JobTracker.jsx';
import CampusPlacements from './pages/CampusPlacements.jsx';
import RecruiterPortal from './pages/RecruiterPortal.jsx';
import AptitudeTest from './pages/AptitudeTest.jsx';
import AnalyticsReports from './pages/AnalyticsReports.jsx';
import AdminPlacements from './admin/AdminPlacements.jsx';
import AdminActivity from './admin/AdminActivity.jsx';
import AdminFeedback from './admin/AdminFeedback.jsx';
import AdminPayments from './admin/AdminPayments.jsx';

// Admin Pages
import AdminLogin from './admin/AdminLogin.jsx';
import AdminDashboard from './admin/AdminDashboard.jsx';
import AdminUsers from './admin/AdminUsers.jsx';
import AdminResumes from './admin/AdminResumes.jsx';

function App() {
    const location = useLocation();
    const isAdminRoute = location.pathname.startsWith('/admin');
    const isAuthRoute = ['/login', '/register'].includes(location.pathname);
    const STUDENT_PREFIXES = ['/dashboard', '/profile', '/resume', '/interview', '/career', '/placement', '/practice', '/analytics', '/premium', '/feedback'];
    const isStudentRoute = STUDENT_PREFIXES.some((prefix) => location.pathname === prefix || location.pathname.startsWith(`${prefix}/`));

    const routesNode = (
                <Routes>
                    {/* ---------------- Public Routes ---------------- */}
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* ---------------- Protected User Routes ---------------- */}
                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute>
                                <Dashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute>
                                <Profile />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/feedback"
                        element={<ProtectedRoute><StudentFeedback /></ProtectedRoute>}
                    />
                    <Route
                        path="/premium"
                        element={
                            <ProtectedRoute>
                                <PremiumPlans />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/resume/builder"
                        element={<ProtectedRoute><ResumeBuilder /></ProtectedRoute>}
                    />
                    <Route
                        path="/interview/mock"
                        element={<ProtectedRoute><MockInterview /></ProtectedRoute>}
                    />
                    <Route
                        path="/interview/voice"
                        element={<ProtectedRoute><VoiceInterview /></ProtectedRoute>}
                    />
                    <Route
                        path="/career/skill-gap"
                        element={<ProtectedRoute><SkillGapAnalyzer /></ProtectedRoute>}
                    />
                    <Route
                        path="/career/roadmap"
                        element={<ProtectedRoute><LearningRoadmap /></ProtectedRoute>}
                    />
                    <Route
                        path="/resume/cover-letter"
                        element={<ProtectedRoute><CoverLetterGenerator /></ProtectedRoute>}
                    />
                    <Route
                        path="/placement/tracker"
                        element={<ProtectedRoute><JobTracker /></ProtectedRoute>}
                    />
                    <Route
                        path="/placement/campus"
                        element={<ProtectedRoute><CampusPlacements /></ProtectedRoute>}
                    />
                    <Route
                        path="/placement/recruiter"
                        element={<ProtectedRoute><RecruiterPortal /></ProtectedRoute>}
                    />
                    <Route
                        path="/practice/aptitude"
                        element={<ProtectedRoute><AptitudeTest /></ProtectedRoute>}
                    />
                    <Route
                        path="/analytics"
                        element={<ProtectedRoute><AnalyticsReports /></ProtectedRoute>}
                    />
                    <Route
                        path="/resume/upload"
                        element={
                            <ProtectedRoute>
                                <UploadResume />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/resume/result/:id"
                        element={
                            <ProtectedRoute>
                                <ResumeResult />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/resume/history"
                        element={
                            <ProtectedRoute>
                                <ResumeHistory />
                            </ProtectedRoute>
                        }
                    />

                    {/* ---------------- Admin Routes ---------------- */}
                    <Route path="/admin/login" element={<AdminLogin />} />
                    <Route path="/admin/feedback" element={<AdminProtectedRoute><AdminFeedback /></AdminProtectedRoute>} />
                    <Route path="/admin/payments" element={<AdminProtectedRoute><AdminPayments /></AdminProtectedRoute>} />
                    <Route path="/admin/placements" element={<AdminProtectedRoute><AdminPlacements /></AdminProtectedRoute>} />
                    <Route path="/admin/activity" element={<AdminProtectedRoute><AdminActivity /></AdminProtectedRoute>} />
                    <Route
                        path="/admin/dashboard"
                        element={
                            <AdminProtectedRoute>
                                <AdminDashboard />
                            </AdminProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/users"
                        element={
                            <AdminProtectedRoute>
                                <AdminUsers />
                            </AdminProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/resumes"
                        element={
                            <AdminProtectedRoute>
                                <AdminResumes />
                            </AdminProtectedRoute>
                        }
                    />

                    {/* ---------------- 404 Fallback ---------------- */}
                    <Route path="*" element={<NotFound />} />
                </Routes>
    );

    return (
        <MotionConfig reducedMotion="user">
        <ToastProvider>
        <AuthProvider>
            <AdminAuthProvider>
                <AppMotion />
                {!isAdminRoute && !isAuthRoute && <Navbar />}

                {isStudentRoute ? (
                    <StudentShell>
                        <div key={location.pathname} className="ace-page-stage">
                            {routesNode}
                        </div>
                    </StudentShell>
                ) : (
                    routesNode
                )}

                {!isAdminRoute && !isAuthRoute && <Footer />}
            </AdminAuthProvider>
        </AuthProvider>
        </ToastProvider>
        </MotionConfig>
    );
}

export default App;
