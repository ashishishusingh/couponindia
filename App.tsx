import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Marketplace from './pages/Marketplace';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import Scanner from './pages/Scanner';
import Chatbot from './components/Chatbot';
import { FirebaseProvider, useFirebase } from './context/FirebaseContext';
import RoleSelection from './components/RoleSelection';

function OnboardingWrapper({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useFirebase();

  if (loading) return null;
  
  // Show role selection if user is logged in but hasn't picked categories
  const showOnboarding = user && profile && !profile.preferredCategories;

  return (
    <>
      {showOnboarding && <RoleSelection />}
      {children}
    </>
  );
}

export default function App() {
  return (
    <FirebaseProvider>
      <Router>
        <OnboardingWrapper>
          <div className="min-h-screen bg-neutral-50 font-sans text-neutral-900 selection:bg-emerald-100 selection:text-emerald-900">
            <Navbar />
            <main>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/marketplace" element={<Marketplace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/scanner" element={<Scanner />} />
              </Routes>
            </main>
            <Footer />
            <Chatbot />
          </div>
        </OnboardingWrapper>
      </Router>
    </FirebaseProvider>
  );
}
