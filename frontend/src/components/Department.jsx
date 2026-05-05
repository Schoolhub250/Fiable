import { useEffect, useState } from "react";
import axios from "axios";

const baseURL = "http://localhost:5000/api";

export default function Department({ token }) {
  const [departments, setDepartments] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentCode, setDepartmentCode] = useState("");
  const [departmentName, setDepartmentName] = useState("");
  const [grossSalary, setGrossSalary] = useState("");
  const [fixedDeduction, setFixedDeduction] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [editingDepartment, setEditingDepartment] = useState(null);

  const authToken = token || (typeof window !== "undefined" ? localStorage.getItem("authToken") : null);
  const config = { headers: { Authorization: `Bearer ${authToken}` } };

  useEffect(() => {
    fetchDepartments();
  }, [authToken]);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${baseURL}/getDepartment`, config);
      setDepartments(response.data);
    } catch (error) {
      showMessage("Failed to load departments.", "error");
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (text, type = "info") => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 5000);
  };

  const resetForm = () => {
    setDepartmentCode("");
    setDepartmentName("");
    setGrossSalary("");
    setFixedDeduction("");
    setEditingDepartment(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!departmentCode || !departmentName || !grossSalary) {
      showMessage("All fields are required.", "error");
      return;
    }

    if (Number(grossSalary) < 0) {
      showMessage("Gross salary cannot be negative.", "error");
      return;
    }

    try {
      setLoading(true);
      const payload = {
        departmentCode,
        departmentName,
        grossSalary,
        fixedDeduction,
      };


      if (editingDepartment) {
        await axios.put(`${baseURL}/updateDepartment/${editingDepartment._id}`, payload, config);
        showMessage("Department updated successfully.", "success");
      } else {
        await axios.post(`${baseURL}/createDepartment`, payload, config);
        showMessage("Department created successfully.", "success");
      }
      resetForm();
      fetchDepartments();
    } catch (err) {
      showMessage(err.response?.data?.message || "Error saving department.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (dept) => {
    setEditingDepartment(dept);
    setDepartmentCode(dept.departmentCode);
    setDepartmentName(dept.departmentName);
    setGrossSalary(dept.grossSalary);
    setFixedDeduction(dept.fixedDeduction || "0");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this department?")) return;
    try {
      await axios.delete(`${baseURL}/deleteDepartment/${id}`, config);
      showMessage("Department deleted.", "success");
      fetchDepartments();
    } catch (err) {
      showMessage("Failed to delete department.", "error");
    }
  };

  const filteredDepartments = departments.filter(d => 
    d.departmentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.departmentCode.toString().includes(searchQuery)
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Departments</h1>
          <p className="text-slate-500 mt-1">Manage organizational units and their compensation structures.</p>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Form Card */}
        <section className="lg:col-span-1">
          <div className="glass-card p-6 rounded-3xl sticky top-24">
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              {editingDepartment ? "Edit Details" : "Add Department"}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">Department Code</label>
                <input
                  type="text"
                  placeholder="e.g. DEPT-101"
                  value={departmentCode}
                  onChange={(e) => setDepartmentCode(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">Department Name</label>
                <input
                  type="text"
                  placeholder="e.g. Marketing"
                  value={departmentName}
                  onChange={(e) => setDepartmentName(e.target.value)}
                  className="input-field"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">Base Gross Salary</label>
                <input
                  type="text"
                  placeholder="e.g. 5000"
                  value={grossSalary}
                  onChange={(e) => setGrossSalary(e.target.value)}
                  className="input-field"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">Fixed Deduction</label>
                <input
                  type="text"
                  placeholder="e.g. 200"
                  value={fixedDeduction}
                  onChange={(e) => setFixedDeduction(e.target.value)}
                  className="input-field"
                />
              </div>

              {message.text && (
                <div className={`p-4 rounded-xl text-sm border animate-in fade-in slide-in-from-top-1 ${
                  message.type === 'error' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                }`}>
                  {message.text}
                </div>
              )}

              <div className="flex flex-col gap-3 pt-2">
                <button 
                  disabled={loading}
                  className="btn-primary w-full flex items-center justify-center space-x-2"
                >
                  {loading ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <span>{editingDepartment ? "Update Department" : "Save Department"}</span>}
                </button>
                {editingDepartment && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-all font-medium"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>
        </section>

        {/* Table Section */}
        <section className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="relative flex-1 max-w-sm">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input 
                type="text" 
                placeholder="Search departments..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="text-sm text-slate-500 font-medium">
              Showing {filteredDepartments.length} departments
            </div>
          </div>

          <div className="glass-card rounded-3xl overflow-hidden border border-slate-200">
            <div className="table-container">
              <table className="w-full text-left">

                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Code</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Department Name</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Gross Salary</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Fixed Deduction</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white/50">
                  {filteredDepartments.map((dept) => (
                    <tr key={dept._id} className="group hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-mono text-xs font-bold px-2 py-1 bg-slate-100 text-slate-600 rounded-md">
                          #{dept.departmentCode}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-slate-900">{dept.departmentName}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        {Number(dept.grossSalary).toLocaleString()} RWF
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-red-500 font-medium">
                        -{Number(dept.fixedDeduction || 0).toLocaleString()} RWF
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                        <button
                          onClick={() => handleEdit(dept)}
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(dept._id)}
                          className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredDepartments.length === 0 && (
                    <tr>
                      <td colSpan="4" className="px-6 py-12 text-center text-slate-500">
                        <div className="flex flex-col items-center">
                          <svg className="w-12 h-12 text-slate-200 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                          </svg>
                          <p className="text-lg font-medium text-slate-400">No departments found</p>
                          <p className="text-sm">Try adjusting your search or add a new unit.</p>
                        </div>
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


