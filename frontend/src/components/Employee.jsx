import { useEffect, useState } from "react";
import axios from "axios";

const baseURL = "http://localhost:5000/api";

export default function Employee({ token }) {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [formValues, setFormValues] = useState({
    emplooyeNumber: "",
    firstName: "",
    lastName: "",
    position: "",
    address: "",
    telephone: "",
    gender: "",
    hiredDate: "",
    department: "",
  });
  const [message, setMessage] = useState({ text: "", type: "" });
  const [editingEmployee, setEditingEmployee] = useState(null);

  const authToken = token || (typeof window !== "undefined" ? localStorage.getItem("authToken") : null);
  const config = { headers: { Authorization: `Bearer ${authToken}` } };

  useEffect(() => {
    fetchEmployees();
    fetchDepartments();
  }, [authToken]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${baseURL}/getEmployee`, config);
      setEmployees(response.data);
    } catch (error) {
      showMessage("Unable to load employees.", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await axios.get(`${baseURL}/getDepartment`, config);
      setDepartments(response.data);
    } catch (error) {
      console.error("Failed to load departments");
    }
  };

  const showMessage = (text, type = "info") => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 5000);
  };

  const handleChange = (name) => (event) => {
    let value = event.target.value;
    if (name === "telephone") {
      // Only allow digits
      value = value.replace(/\D/g, "");
    }
    setFormValues({ ...formValues, [name]: value });
  };


  const resetForm = () => {
    setFormValues({
      emplooyeNumber: "",
      firstName: "",
      lastName: "",
      position: "",
      address: "",
      telephone: "",
      gender: "",
      hiredDate: "",
      department: "",
    });
    setEditingEmployee(null);
  };


  const handleSubmit = async (event) => {
    event.preventDefault();
    
    // Validate telephone: 078, 079, 072, 073 and 10 digits
    const phoneRegex = /^07[2389][0-9]{7}$/;
    if (!phoneRegex.test(formValues.telephone)) {
      showMessage("Contact must be 10 digits starting with 072, 073, 078, or 079.", "error");
      return;
    }

    const missingField = Object.entries(formValues).find(([key, value]) => key !== "emplooyeNumber" && !value);
    if (missingField) {
      showMessage("Please complete all required fields.", "error");
      return;
    }

    // Check for duplicate telephone number
    const duplicatePhone = employees.find(
      (emp) => emp.telephone === formValues.telephone && (!editingEmployee || emp._id !== editingEmployee._id)
    );
    if (duplicatePhone) {
      showMessage("Phone number already in use by another employee.", "error");
      return;
    }
    try {
      setLoading(true);
      if (editingEmployee) {
        await axios.put(`${baseURL}/updateEmployee/${editingEmployee._id}`, formValues, config);
        showMessage("Employee updated successfully.", "success");
      } else {
        await axios.post(`${baseURL}/createEmployee`, formValues, config);
        showMessage("Employee created successfully.", "success");
      }
      resetForm();
      fetchEmployees();
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to save employee.";
      showMessage(errorMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (employee) => {
    setEditingEmployee(employee);
    setFormValues({
      emplooyeNumber: employee.emplooyeNumber,
      firstName: employee.firstName,
      lastName: employee.lastName,
      position: employee.position,
      address: employee.address,
      telephone: employee.telephone,
      gender: employee.gender,
      hiredDate: employee.hiredDate ? employee.hiredDate.slice(0, 10) : "",
      department: employee.department?._id || employee.department || "",
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to remove this employee?")) return;
    try {
      await axios.delete(`${baseURL}/deleteEmployee/${id}`, config);
      showMessage("Employee removed.", "success");
      fetchEmployees();
    } catch (error) {
      showMessage("Unable to delete employee.", "error");
    }
  };

  const filteredEmployees = employees.filter(e => 
    `${e.firstName} ${e.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.emplooyeNumber?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Employees</h1>
          <p className="text-slate-500 mt-1">Manage your workforce directory and profiles.</p>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Form Section */}
        <section className="lg:col-span-1">
          <div className="glass-card p-6 rounded-3xl sticky top-24">
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
              </div>
              {editingEmployee ? "Edit Profile" : "Register Employee"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {editingEmployee && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 ml-1">Employee ID (System Generated)</label>
                  <input type="text" value={formValues.emplooyeNumber} disabled className="input-field py-2 text-sm bg-slate-50 opacity-70 cursor-not-allowed" />
                </div>
              )}
              
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 ml-1">Position</label>
                <input type="text" placeholder="Manager" value={formValues.position} onChange={handleChange("position")} className="input-field py-2 text-sm" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 ml-1">First Name</label>
                  <input type="text" placeholder="John" value={formValues.firstName} onChange={handleChange("firstName")} className="input-field py-2 text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 ml-1">Last Name</label>
                  <input type="text" placeholder="Doe" value={formValues.lastName} onChange={handleChange("lastName")} className="input-field py-2 text-sm" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 ml-1">Address</label>
                <input type="text" placeholder="123 Main St" value={formValues.address} onChange={handleChange("address")} className="input-field py-2 text-sm" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 ml-1">Telephone</label>
                  <input 
                    type="tel" 
                    placeholder="078..." 
                    maxLength="10"
                    value={formValues.telephone} 
                    onChange={handleChange("telephone")} 
                    className="input-field py-2 text-sm" 
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Must be 10 digits (078/079/072/073)</p>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 ml-1">Gender</label>
                  <select value={formValues.gender} onChange={handleChange("gender")} className="input-field py-2 text-sm appearance-none">
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 ml-1">Department</label>
                <select 
                  value={formValues.department} 
                  onChange={handleChange("department")} 
                  className="input-field py-2 text-sm"
                  required
                >
                  <option value="">Select Department</option>
                  {departments.map((dept) => (
                    <option key={dept._id} value={dept._id}>{dept.departmentName}</option>
                  ))}
                </select>
                {departments.length === 0 && (
                  <p className="text-[10px] text-rose-500 mt-1 font-medium">
                    ⚠️ No departments found. Please create one first.
                  </p>
                )}
              </div>


              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 ml-1">Hired Date</label>
                <input type="date" value={formValues.hiredDate} onChange={handleChange("hiredDate")} className="input-field py-2 text-sm" />
              </div>

              {message.text && (
                <div className={`p-3 rounded-xl text-xs border animate-in fade-in slide-in-from-top-1 ${
                  message.type === 'error' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                }`}>
                  {message.text}
                </div>
              )}

              <div className="flex flex-col gap-3 pt-4">
                <button disabled={loading} className="btn-primary w-full flex items-center justify-center space-x-2">
                  {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <span>{editingEmployee ? "Update Profile" : "Register Employee"}</span>}
                </button>
                {editingEmployee && (
                  <button type="button" onClick={resetForm} className="text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors">
                    Cancel and reset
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
                placeholder="Search by name or ID..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="text-sm text-slate-500 font-medium">
              {filteredEmployees.length} Personnel
            </div>
          </div>

          <div className="glass-card rounded-3xl overflow-hidden border border-slate-200">
            <div className="table-container">
              <table className="w-full text-left">

                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Employee</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Department</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Hired</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white/50">
                  {filteredEmployees.map((emp) => (
                    <tr key={emp._id} className="group hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold uppercase">
                            {emp.firstName[0]}{emp.lastName[0]}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-slate-900">{emp.firstName} {emp.lastName}</div>
                            <div className="text-xs text-slate-500">{emp.position} • {emp.emplooyeNumber}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-bold px-2 py-1 bg-indigo-50 text-indigo-600 rounded-lg">
                          {emp.department?.departmentName || "General"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-700">{emp.telephone}</div>
                        <div className="text-xs text-slate-500">{emp.address}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        {new Date(emp.hiredDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right space-x-1">
                        <button onClick={() => handleEdit(emp)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button onClick={() => handleDelete(emp._id)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredEmployees.length === 0 && (
                    <tr>
                      <td colSpan="4" className="px-6 py-12 text-center text-slate-400">
                        No employees found matching your criteria.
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

