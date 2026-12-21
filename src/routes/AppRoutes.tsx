import { Routes, Route, useLocation, matchPath } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { PublicLayout } from '../layouts/PublicLayout'
import { AuthLayout } from '../layouts/AuthLayout'
import { DashboardLayout } from '../layouts/DashboardLayout'
import { ProtectedRoute } from '../components/common/ProtectedRoute'
import { GuestRoute } from '../components/common/GuestRoute'

import HomePage from '../pages/public/HomePage'
import CoursesPage from '../pages/public/CoursesPage'
import CourseDetailsPage from '../pages/public/CourseDetailsPage'
import AboutPage from '../pages/public/AboutPage'
import ContactPage from '../pages/public/ContactPage'
import NotFoundPage from '../pages/public/NotFoundPage'
import VerifyCertificatePage from '../pages/public/VerifyCertificatePage'

import LoginPage from '../pages/auth/LoginPage'
import RegisterPage from '../pages/auth/RegisterPage'
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage'
import ResetPasswordPage from '../pages/auth/ResetPasswordPage'

import DashboardPage from '../pages/student/DashboardPage'
import MyCoursesPage from '../pages/student/MyCoursesPage'
import WishlistPage from '../pages/student/WishlistPage'
import CertificatesPage from '../pages/student/CertificatesPage'
import ProfilePage from '../pages/student/ProfilePage'
import LearnPage from '../pages/student/LearnPage'
import QuizPage from '../pages/student/QuizPage'

import CourseBuilderPage from '../pages/instructor/CourseBuilderPage'
import InstructorDashboardPage from '../pages/instructor/InstructorDashboardPage'
import InstructorCoursesPage from '../pages/instructor/InstructorCoursesPage'
import CreateCoursePage from '../pages/instructor/CreateCoursePage'
import EditCoursePage from '../pages/instructor/EditCoursePage'
import CertificateDetailPage from '../pages/student/CertificateDetailPage'
import CategoriesPage from '../pages/public/CategoriesPage'
import InstructorsPage from '../pages/public/InstructorsPage'
import InstructorDetailPage from '../pages/public/InstructorDetailPage'
import { TermsPage, PrivacyPage } from '../pages/public/LegalPages'


/**
 * Tab title per route. The course detail, learn, and quiz pages set their own
 * title from the loaded course/quiz, so they are deliberately absent here;
 * their hook restores the default on unmount and this component then applies
 * the next route's title.
 */
const ROUTE_TITLES: Array<{ path: string; title: string | null }> = [
    { path: '/', title: null },
    { path: '/courses', title: 'Explore Courses' },
    { path: '/categories', title: 'Browse Categories' },
    { path: '/instructors', title: 'Instructors' },
    { path: '/about', title: 'About' },
    { path: '/contact', title: 'Contact' },
    { path: '/terms', title: 'Terms of use' },
    { path: '/privacy', title: 'Privacy' },
    { path: '/verify/:code', title: 'Verify certificate' },
    { path: '/login', title: 'Log in' },
    { path: '/register', title: 'Create account' },
    { path: '/forgot-password', title: 'Forgot password' },
    { path: '/reset-password', title: 'Reset password' },
    { path: '/dashboard', title: 'Dashboard' },
    { path: '/my-courses', title: 'My Courses' },
    { path: '/wishlist', title: 'My Wishlist' },
    { path: '/certificates', title: 'My Certificates' },
    { path: '/certificates/:id', title: 'Certificate' },
    { path: '/profile', title: 'Profile' },
    { path: '/instructor/dashboard', title: 'Instructor Dashboard' },
    { path: '/instructor/courses', title: 'My Courses' },
    { path: '/instructor/courses/create', title: 'Create a new course' },
    { path: '/instructor/courses/:id/edit', title: 'Edit course' },
    { path: '/instructor/courses/:id/builder', title: 'Course builder' },
]

const SELF_TITLED = [
    '/courses/:id',
    '/instructors/:id',
    '/learn/:courseId',
    '/learn/:courseId/quiz/:quizId',
]

function RouteTitles() {
    const { pathname } = useLocation()
    const selfTitled = SELF_TITLED.some((path) => matchPath(path, pathname))
    const matched = ROUTE_TITLES.find(({ path }) => matchPath(path, pathname))
    // Unknown paths render the 404 page; self-titled pages manage their own.
    useDocumentTitle(selfTitled ? false : matched ? matched.title : 'Page not found')
    return null
}

export function AppRoutes() {
    return (
        <>
        <RouteTitles />
        <Routes>
            {/* Public */}
            <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/courses" element={<CoursesPage />} />
                <Route path="/courses/:id" element={<CourseDetailsPage />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/instructors" element={<InstructorsPage />} />
                <Route path="/instructors/:id" element={<InstructorDetailPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/verify/:code" element={<VerifyCertificatePage />} />
                <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Guest-only (login/register/forgot) */}
            <Route element={<GuestRoute />}>
                <Route element={<AuthLayout />}>
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                </Route>
            </Route>

            {/* Reset link from email: reachable whether logged in or not */}
            <Route element={<AuthLayout />}>
                <Route path="/reset-password" element={<ResetPasswordPage />} />
            </Route>

            {/* Protected: student + instructor (any logged-in user) */}
            <Route element={<ProtectedRoute />}>
                <Route element={<DashboardLayout />}>
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/my-courses" element={<MyCoursesPage />} />
                    <Route path="/wishlist" element={<WishlistPage />} />
                    <Route path="/certificates" element={<CertificatesPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/certificates" element={<CertificatesPage />} />
                    <Route path="/certificates/:id" element={<CertificateDetailPage />} />
                </Route>
            </Route>

            {/* Instructor-only */}
            <Route element={<ProtectedRoute requiredRole="instructor" />}>
                <Route element={<DashboardLayout />}>
                    <Route
                        path="/instructor/dashboard"
                        element={<InstructorDashboardPage />}
                    />
                    <Route
                        path="/instructor/courses"
                        element={<InstructorCoursesPage />}
                    />
                    <Route
                        path="/instructor/courses/create"
                        element={<CreateCoursePage />}
                    />
                    <Route
                        path="/instructor/courses/:id/edit"
                        element={<EditCoursePage />}
                    />
                    <Route
                        path="/instructor/courses/:id/builder"
                        element={<CourseBuilderPage />}
                    />
                </Route>
            </Route>

            <Route element={<ProtectedRoute />}>
                <Route path="/learn/:courseId" element={<LearnPage />} />
                <Route path="/learn/:courseId/quiz/:quizId" element={<QuizPage />} />
            </Route>
        </Routes>
        </>
    )
}