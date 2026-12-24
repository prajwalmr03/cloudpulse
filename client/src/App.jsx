import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';

function Home() {
  if (!localStorage.getItem('token')) return <Navigate to="/login" replace />;
  return <h1>You are logged in</h1>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Home />} />
    </Routes>
  );
}