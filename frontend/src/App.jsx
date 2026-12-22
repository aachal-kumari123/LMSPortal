import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import AppLayout from './layouts/AppLayout'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import InstructorCourses from './pages/InstructorCourses'
import StudentCourses from './pages/StudentCourses'
import StudentCourse from './pages/StudentCourse'
import StudentQuiz from './pages/StudentQuiz'

function Placeholder({ title }) {
  return <div className="p-8"><div className="mx-auto max-w-6xl rounded-2xl border border-slate-200 bg-white p-8"><h1 className="text-2xl font-bold">{title}</h1><p className="mt-2 text-slate-500">This module is available in the next implementation phase.</p></div></div>
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route element={<ProtectedRoute roles={['instructor']} />}>
                <Route path="/instructor" element={<Dashboard role="instructor" />} />
                <Route path="/instructor/courses" element={<InstructorCourses />} />
                <Route path="/instructor/students" element={<Placeholder title="Students" />} />
              </Route>
              <Route element={<ProtectedRoute roles={['student']} />}>
                <Route path="/student" element={<Dashboard role="student" />} />
                <Route path="/student/courses" element={<StudentCourses />} />
                <Route path="/student/course/:courseId" element={<StudentCourse />} />
                <Route path="/student/quiz/:quizId" element={<StudentQuiz />} />
              </Route>
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
