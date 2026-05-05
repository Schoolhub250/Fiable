import { useEffect, useState } from "react";
import NavBar from "./NavBar/navbar.jsx";
import Home from "./pages/home.jsx";
import Report from "./pages/report.jsx";
import Department from "./components/Department.jsx";
import Employee from "./components/Employee.jsx";
import Salaries from "./components/Salaries.jsx";
import UserForm from "./components/userForm.jsx";
import Login from "./components/Login.jsx";

export default function App() {
  const [activePage, setActivePage] = useState(() => {
    return localStorage.getItem("activePage") || "login";
  });
  
  const [auth, setAuth] = useState(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("authToken") : null;
    const user = typeof window !== "undefined" ? localStorage.getItem("authUser") : null;
    return { token, user: user ? JSON.parse(user) : null };
  });

  useEffect(() => {
    if (auth.token) {
      if (activePage === "login" || activePage === "signup") {
        setActivePage("home");
      }
      localStorage.setItem("authToken", auth.token);
      localStorage.setItem("authUser", JSON.stringify(auth.user));
    } else {
      localStorage.removeItem("authToken");
      localStorage.removeItem("authUser");
      if (activePage !== "signup") {
        setActivePage("login");
      }
    }
  }, [auth.token]);

  useEffect(() => {
    localStorage.setItem("activePage", activePage);
  }, [activePage]);


  const handleAuthenticated = (token, user) => {
    setAuth({ token, user });
  };

  const handleLogout = () => {
    setAuth({ token: null, user: null });
    setActivePage("login");
  };

  const renderPage = () => {
    if (!auth.token) {
      return activePage === "signup" ? (
        <UserForm onAuthenticated={handleAuthenticated} onShowLogin={() => setActivePage("login")} />
      ) : (
        <Login onAuthenticated={handleAuthenticated} onShowSignup={() => setActivePage("signup")} />
      );
    }

    switch (activePage) {
      case "departments":
        return <Department token={auth.token} />;
      case "employees":
        return <Employee token={auth.token} />;
      case "salaries":
        return <Salaries token={auth.token} />;
      case "report":
        return <Report token={auth.token} />;
      default:
        return <Home user={auth.user} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {auth.token && (
        <NavBar 
          activePage={activePage} 
          onNavigate={setActivePage} 
          onLogout={handleLogout} 
          user={auth.user} 
        />
      )}
      
      <main className={`transition-all duration-300 ${auth.token ? "pt-24 pb-12 px-4 sm:px-6 lg:px-8" : ""}`}>
        {renderPage()}
      </main>

      {auth.token && (
        <footer className="py-8 text-center text-slate-400 text-xs border-t border-slate-100 bg-white">
          <p>&copy; 2026 EPMS Pro • Enterprise Resource Planning System</p>
          <p className="mt-1">All rights reserved. Secure encrypted session.</p>
        </footer>
      )}
    </div>
  );
}


