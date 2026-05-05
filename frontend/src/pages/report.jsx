import { useEffect, useState } from "react";
import axios from "axios";

const baseURL = "http://localhost:5000/api";

export default function Report({ token }) {
  const [allDepartments, setAllDepartments] = useState([]);
  const [allEmployees, setAllEmployees] = useState([]);
  const [allSalaries, setAllSalaries] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState("");
  
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const authToken = token || (typeof window !== "undefined" ? localStorage.getItem("authToken") : null);
  const config = { headers: { Authorization: `Bearer ${authToken}` } };

  useEffect(() => {
    if (!authToken) return;
    fetchReport();
  }, [authToken]);

  const fetchReport = async () => {
    try {
      setLoading(true);
      const [departmentRes, employeeRes, salaryRes] = await Promise.all([
        axios.get(`${baseURL}/getDepartment`, config),
        axios.get(`${baseURL}/getEmployee`, config),
        axios.get(`${baseURL}/getSalaries`, config),
      ]);

      setAllDepartments(departmentRes.data);
      setAllEmployees(employeeRes.data);
      setAllSalaries(salaryRes.data);
    } catch (error) {
      setMessage("Failed to load report data.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-900 border-t-transparent" /></div>;
  }

  const getLocalMonthStr = (dateString) => {
    if (!dateString) return "";
    const d = new Date(dateString);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    return `${yyyy}-${mm}`;
  };

  const filteredEmployees = selectedMonth 
    ? allEmployees.filter(emp => getLocalMonthStr(emp.hiredDate) === selectedMonth)
    : allEmployees;

  const filteredSalaries = selectedMonth
    ? allSalaries.filter(s => getLocalMonthStr(s.month) === selectedMonth)
    : allSalaries;

  const filteredDepartments = selectedMonth
    ? allDepartments.filter(d => getLocalMonthStr(d.createdAt) === selectedMonth)
    : allDepartments;

  const totalNetPay = filteredSalaries.reduce((sum, s) => sum + (Number(s.netSalary) || 0), 0);

  const displayEmployees = filteredEmployees.slice(-5).reverse();
  const displaySalaries = filteredSalaries.slice(-5).reverse();

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">System Report</h1>
          <p className="text-slate-500 mt-1">Consolidated overview of organizational data and recent activity.</p>
        </div>
        <div className="flex items-center gap-4">
          <input 
            type="month" 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(e.target.value)} 
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button onClick={() => window.print()} className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Print Report
          </button>
        </div>
      </header>

      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: selectedMonth ? "New Departments" : "Departments", value: filteredDepartments.length, desc: selectedMonth ? `Created in ${selectedMonth}` : "Operational units" },
          { label: selectedMonth ? "New Staff" : "Total Staff", value: filteredEmployees.length, desc: selectedMonth ? `Hired in ${selectedMonth}` : "Active employees" },
          { label: "Payroll Count", value: filteredSalaries.length, desc: selectedMonth ? `Payments in ${selectedMonth}` : "Total payment records" },
          { label: "Total Salaries", value: `${totalNetPay.toLocaleString()} RWF`, desc: selectedMonth ? `Total net pay in ${selectedMonth}` : "Total net pay all-time" }
        ].map((item, i) => (
          <div key={i} className="glass-card p-6 rounded-3xl">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{item.label}</p>
            <p className="mt-4 text-3xl font-bold text-slate-900">{item.value}</p>
            <p className="mt-2 text-sm text-slate-500">{item.desc}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-8 lg:grid-cols-2">
        <div className="glass-card p-8 rounded-3xl">
          <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-blue-500" />
            {selectedMonth ? `Employees Hired in ${selectedMonth}` : "Recently Registered Employees"}
          </h2>
          <div className="space-y-4">
            {displayEmployees.length === 0 ? (
              <p className="text-sm text-slate-500">No registrations found.</p>
            ) : (
              displayEmployees.map((emp) => (
                <div key={emp._id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 border border-slate-100">
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{emp.firstName} {emp.lastName}</p>
                    <p className="text-xs text-slate-500">{emp.position}</p>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 bg-white px-2 py-1 rounded-md border border-slate-100">
                    {new Date(emp.hiredDate).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="glass-card p-8 rounded-3xl">
          <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500" />
            {selectedMonth ? `Payroll Activities in ${selectedMonth}` : "Recent Payroll Activities"}
          </h2>
          <div className="space-y-4">
            {displaySalaries.length === 0 ? (
              <p className="text-sm text-slate-500">No payments recorded.</p>
            ) : (
              displaySalaries.map((salary) => (
                <div key={salary._id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 border border-slate-100">
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{salary.emplooyeNumber?.firstName || "Unknown"} {salary.emplooyeNumber?.lastName || ""}</p>
                    <p className="text-xs text-slate-500">{new Date(salary.month).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-emerald-600">{Number(salary.netSalary).toLocaleString()} RWF</p>
                    <p className="text-[10px] text-slate-400">Net Transfer</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {message && (
        <div className="p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100 text-sm">
          {message}
        </div>
      )}
    </div>
  );
}

