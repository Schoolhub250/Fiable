import { useEffect, useState } from "react";
import axios from "axios";

const baseURL = "http://localhost:5000/api";

export default function Salaries({ token }) {
  const [employees, setEmployees] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [grossSalary, setGrossSalary] = useState(() => sessionStorage.getItem("salary_gross") || "");
  const [totalDeduction, setTotalDeduction] = useState(() => sessionStorage.getItem("salary_deduction") || "");
  const [month, setMonth] = useState(() => sessionStorage.getItem("salary_month") || "");
  const [employeeId, setEmployeeId] = useState(() => sessionStorage.getItem("salary_emp") || "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [editingSalary, setEditingSalary] = useState(null);

  const authToken = token || (typeof window !== "undefined" ? localStorage.getItem("authToken") : null);
  const config = { headers: { Authorization: `Bearer ${authToken}` } };

  useEffect(() => {
    sessionStorage.setItem("salary_gross", grossSalary);
    sessionStorage.setItem("salary_deduction", totalDeduction);
    sessionStorage.setItem("salary_month", month);
    sessionStorage.setItem("salary_emp", employeeId);
  }, [grossSalary, totalDeduction, month, employeeId]);

  useEffect(() => {
    fetchEmployees();
    fetchSalaries();
  }, [authToken]);


  const fetchEmployees = async () => {
    try {
      const response = await axios.get(`${baseURL}/getEmployee`, config);
      setEmployees(response.data);
    } catch (error) {
      showMessage("Failed to load employee list.", "error");
    }
  };

  const fetchSalaries = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${baseURL}/getSalaries`, config);
      setSalaries(response.data);
    } catch (error) {
      showMessage("Failed to load salaries.", "error");
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (text, type = "info") => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 5000);
  };

  const resetForm = () => {
    setGrossSalary("");
    setTotalDeduction("");
    setMonth("");
    setEmployeeId("");
    setEditingSalary(null);
    sessionStorage.removeItem("salary_gross");
    sessionStorage.removeItem("salary_deduction");
    sessionStorage.removeItem("salary_month");
    sessionStorage.removeItem("salary_emp");
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!grossSalary || !totalDeduction || !month || !employeeId) {
      showMessage("Please complete all salary fields.", "error");
      return;
    }

    if (Number(totalDeduction) > Number(grossSalary)) {
      showMessage("Deduction cannot be more than the gross salary.", "error");
      return;
    }

    const selectedEmp = employees.find(emp => emp._id === employeeId);
    if (selectedEmp && selectedEmp.department && Number(grossSalary) > Number(selectedEmp.department.grossSalary)) {
      showMessage(`Gross salary cannot exceed the department limit of ${selectedEmp.department.grossSalary} RWF.`, "error");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        grossSalary,
        totalDeduction: Number(totalDeduction),
        netSalary, // Include calculated net salary in payload
        month,
        emplooyeNumber: employeeId,
      };

      if (editingSalary) {
        await axios.put(`${baseURL}/updateSalary/${editingSalary._id}`, payload, config);
        showMessage("Salary record updated successfully.", "success");
      } else {
        await axios.post(`${baseURL}/createSalary`, payload, config);
        showMessage("Salary record saved successfully.", "success");
      }
      resetForm();
      fetchSalaries();
    } catch (err) {
      console.error("Salary save error:", err);
      showMessage(err.response?.data?.message || err.message || "Error saving salary record.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (salary) => {
    setEditingSalary(salary);
    setGrossSalary(salary.grossSalary);
    setTotalDeduction(String(salary.totalDeduction));
    setMonth(salary.month);
    setEmployeeId(salary.emplooyeNumber?._id || salary.emplooyeNumber || "");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this salary record?")) return;
    try {
      await axios.delete(`${baseURL}/deleteSalary/${id}`, config);
      showMessage("Salary record deleted.", "success");
      fetchSalaries();
    } catch (err) {
      showMessage("Failed to delete salary record.", "error");
    }
  };

  // Filter salaries based on search query
  const filteredSalaries = salaries.filter(s => {
    const empName = `${s.emplooyeNumber?.firstName || ""} ${s.emplooyeNumber?.lastName || ""}`.toLowerCase();
    return (
      empName.includes(searchQuery.toLowerCase()) ||
      s.month.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  // If a month is selected, include employees who haven't been paid for that month
  const combinedSalaries = month
// Remove duplicate combinedSalaries definition; keep the one after unpaidEmployees.
// Use combinedSalaries for rendering the salary table.

// Adjusted rendering below:


  const handleEmployeeChange = (e) => {
    const id = e.target.value;
    setEmployeeId(id);
    const selectedEmp = employees.find(emp => emp._id === id);
    if (selectedEmp && selectedEmp.department) {
      setGrossSalary("");
      setTotalDeduction(String(selectedEmp.department.fixedDeduction || "0"));
    }
  };  const unpaidEmployees = employees.filter(emp => {
    if (!month) return false;
    const isPaid = salaries.some(s => {
      const sMonth = new Date(s.month).toISOString().slice(0, 7);
      return s.emplooyeNumber?._id === emp._id && sMonth === month;
    });
    return !isPaid;
  });


  const netSalary = Math.max(0, (Number(grossSalary) || 0) - (Number(totalDeduction) || 0));


  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Payroll Management</h1>
          <p className="text-slate-500 mt-1">Process and review staff salary records.</p>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Form Section */}
        <section className="lg:col-span-1">
          <div className="glass-card p-6 rounded-3xl sticky top-24">
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              {editingSalary ? "Update Entry" : "Record Payment"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 ml-1">Employee</label>
                <select value={employeeId} onChange={handleEmployeeChange} className="input-field py-2.5 text-sm appearance-none">

                  <option value="">Select Personnel</option>
                  {employees.map((emp) => (
                    <option key={emp._id} value={emp._id}>{emp.firstName} {emp.lastName} ({emp.emplooyeNumber})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 ml-1">Gross Salary (RWF)</label>
                  <input type="number" placeholder="5000" value={grossSalary} onChange={(e) => setGrossSalary(e.target.value)} className="input-field py-2.5 text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 ml-1">Deductions (Fixed)</label>
                  <input 
                    type="number" 
                    readOnly 
                    value={totalDeduction} 
                    className="input-field py-2.5 text-sm bg-slate-50 cursor-not-allowed opacity-75" 
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 ml-1">Payment Month</label>
                <input 
                  type="month" 
                  value={month} 
                  onChange={(e) => setMonth(e.target.value)} 
                  className="input-field py-2.5 text-sm" 
                  max={new Date().toISOString().slice(0, 7)}
                />


              </div>


              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Estimated Net Pay</p>
                  <p className="text-xl font-bold text-slate-900">{netSalary.toLocaleString()} RWF</p>
                </div>
                <div className="h-8 w-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>

              {message.text && (
                <div className={`p-3 rounded-xl text-xs border animate-in fade-in slide-in-from-top-1 ${
                  message.type === 'error' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                }`}>
                  {message.text}
                </div>
              )}

              <div className="flex flex-col gap-3 pt-2">
                <button disabled={loading} className="btn-primary w-full flex items-center justify-center space-x-2">
                  {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <span>{editingSalary ? "Update Record" : "Confirm Payment"}</span>}
                </button>
                {editingSalary && (
                  <button type="button" onClick={resetForm} className="text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors text-center">
                    Cancel edit
                  </button>
                )}
              </div>
            </form>
          </div>
        </section>

        {/* List Section */}
        <section className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="relative flex-1 max-w-sm">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input 
                type="text" 
                placeholder="Search by employee or month..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
              />
            </div>
          </div>

          {month && unpaidEmployees.length > 0 && (
            <div className="sticky top-24 z-20 mb-4 p-4 bg-amber-50/90 backdrop-blur-md border border-amber-100 rounded-3xl shadow-lg shadow-amber-500/5 animate-in slide-in-from-top-4">
              <h3 className="text-sm font-bold text-amber-800 mb-3 flex items-center gap-2">

                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                Pending Payments for {new Date(month).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
              </h3>
              <div className="flex flex-wrap gap-2">
                {unpaidEmployees.map(emp => (
                  <div key={emp._id} className="bg-white px-3 py-1.5 rounded-xl border border-amber-200 text-xs font-semibold text-amber-700 shadow-sm">
                    {emp.firstName} {emp.lastName}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="glass-card rounded-3xl overflow-hidden border border-slate-200">
            <div className="table-container">
              <table className="w-full text-left">

                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Recipient</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Month</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Net Amount</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white/50">
                  {combinedSalaries.map((s) => (
                    <tr key={s._id} className="group hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-slate-900">{s.emplooyeNumber?.firstName} {s.emplooyeNumber?.lastName}</div>
                        <div className="text-xs text-slate-500">Gross: {s.grossSalary} RWF</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-medium text-slate-600">
                          {new Date(s.month).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                        </span>


                      </td>

                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-indigo-600">{Number(s.netSalary).toLocaleString()} RWF</div>
                        <div className="text-[10px] text-red-400">-{s.totalDeduction} ded.</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right space-x-1">
                        <button onClick={() => handleEdit(s)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button onClick={() => handleDelete(s._id)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredSalaries.length === 0 && (
                    <tr>
                      <td colSpan="4" className="px-6 py-12 text-center text-slate-400 font-medium">
                        No payroll history found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}


