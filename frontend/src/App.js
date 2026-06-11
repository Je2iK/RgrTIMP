import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Home from './pages/Home';
import Detail from './pages/Detail';
import Form from './pages/Form';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import SafetyStats from './pages/SafetyStats';
import Edit from './pages/Edit';
import AuditLog from './pages/AuditLog';
import AdminPanel from './pages/AdminPanel';

const App = () => {
    const isAuth = useSelector(state => state.auth.isAuth);

    return (
        <Router>
            <Routes>
                <Route path="/users" element={isAuth ? <AdminPanel /> : <Navigate to="/login" />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/" element={isAuth ? <Home /> : <Navigate to="/login" />} />
                <Route path="/detail/:id" element={isAuth ? <Detail /> : <Navigate to="/login" />} />
                <Route path="/add" element={isAuth ? <Form /> : <Navigate to="/login" />} />
                <Route path="/profile" element={isAuth ? <Profile /> : <Navigate to="/login" />} />
                <Route path="/safety-stats" element={isAuth ? <SafetyStats /> : <Navigate to="/login" />} />
                <Route path="/edit/:id" element={isAuth ? <Edit /> : <Navigate to="/login" />} />
                <Route path="/audit-logs" element={isAuth ? <AuditLog /> : <Navigate to="/login" />} />
            </Routes>
        </Router>
    );
};

export default App;
