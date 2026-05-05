import { useEffect, useState } from "react";
import axios from "axios";

const baseURL = "http://localhost:5000/api";

export default function Home({ user }) {
  const [counts, setCounts] = useState({ departments: 0, employees: 0, salaries: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const token = typeof window !== "undefined" ? localStorage.getItem("authToken") : null;

  useEffect(() => {
    if (!token) {
      setError("Please login to access the system.");
      setLoading(false);
      return;
    }

    const fetchCounts = async () => {
      try {
        setLoading(true);
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const [departmentsRes, employeesRes, salariesRes] = await Promise.all([
          axios.get(`${baseURL}/getDepartment`, config),
          axios.get(`${baseURL}/getEmployee`, config),
          axios.get(`${baseURL}/getSalaries`, config),
        ]);

        setCounts({
          departments: departmentsRes.data.length,
          employees: employeesRes.data.length,
          salaries: salariesRes.data.length,
        });
        setError("");
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load dashboard stats.");
      } finally {
        setLoading(false);
      }
    };

    fetchCounts();
  }, [token]);

  const stats = [
    { 
      label: "Departments", 
      value: counts.departments, 
      icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
      color: "bg-blue-500",
      trend: "+2 this month"
    },
    { 
      label: "Employees", 
      value: counts.employees, 
      icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
      color: "bg-emerald-500",
      trend: "+12% vs last year"
    },
    { 
      label: "Payroll Entries", 
      value: counts.salaries, 
      icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
      color: "bg-indigo-500",
      trend: "Processed for May"
    },
  ];

  if (loading) {
    return (
      <div className="grid gap-6 lg:grid-cols-3 animate-pulse">
        {[1, 2, 3].map(i => <div key={i} className="h-40 bg-slate-200 rounded-3xl" />)}
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Good Day, {user?.username || 'Admin'}</h1>
          <p className="text-slate-500 mt-1">Here's what's happening in your system today.</p>
        </div>
        <div className="flex items-center space-x-2 text-sm font-medium text-slate-600 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>System Online</span>
        </div>
      </header>

      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat, i) => (
          <div key={i} className="glass-card group p-6 rounded-3xl transition-all hover:translate-y-[-4px]">
            <div className="flex items-center justify-between">
              <div className={`${stat.color} p-3 rounded-2xl text-white shadow-lg`}>
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.icon} />
                </svg>
              </div>
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                {stat.trend}
              </span>
            </div>
            <div className="mt-6">
              <p className="text-sm font-medium text-slate-500">{stat.label}</p>
              <p className="text-4xl font-bold text-slate-900 mt-1">{stat.value}</p>
            </div>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="glass-card p-8 rounded-3xl">
          <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {['Add Employee', 'Record Salary', 'New Department', 'Generate Report'].map(action => (
              <button key={action} className="p-4 text-left rounded-2xl border border-slate-100 bg-slate-50 hover:bg-slate-900 hover:text-white transition-all group">
                <p className="font-semibold">{action}</p>
                <p className="text-xs text-slate-500 group-hover:text-slate-400 mt-1">Manage {action.split(' ').pop().toLowerCase()}s</p>
              </button>
            ))}
          </div>
        </section>

        <section className="glass-card p-8 rounded-3xl">
          <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            System Health
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-sm font-medium">Database Connection</span>
              <span className="text-xs font-bold text-emerald-600">Stable</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-sm font-medium">Last Backup</span>
              <span className="text-xs font-bold text-slate-500">2 hours ago</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-sm font-medium">Security Scan</span>
              <span className="text-xs font-bold text-emerald-600">Passed</span>
            </div>
          </div>
        </section>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 rounded-2xl border border-red-100">
          {error}
        </div>
      )}
    </div>
  );
}

