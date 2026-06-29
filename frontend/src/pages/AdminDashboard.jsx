import React, { useState, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUsers, updateUser, getResources, getInquiries, getSessions } from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';

function AdminOverview() {
  const [stats, setStats] = useState({ total: 0, students: 0, faculty: 0, admins: 0 });
  const [config, setConfig] = useState({ registration: true, maintenance: false, maxUpload: "50" });
  const [engagementData, setEngagementData] = useState([]);

  useEffect(() => {
    Promise.all([
      getUsers().catch(() => ({ data: { users: [] } })),
      getResources().catch(() => ({ data: { resources: [] } })),
      getInquiries().catch(() => ({ data: { inquiries: [] } })),
      getSessions().catch(() => ({ data: { sessions: [] } }))
    ]).then(([uRes, rRes, iRes, sRes]) => {
      const users = uRes.data.users || [];
      const resources = rRes.data.resources || [];
      const inquiries = iRes.data.inquiries || [];
      const sessions = sRes.data.sessions || [];

      setStats({
        total: users.length,
        students: users.filter((u) => u.role === 'Student').length,
        faculty: users.filter((u) => u.role === 'Faculty').length,
        admins: users.filter((u) => u.role === 'Administrator').length,
      });

      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const currentMonthIndex = new Date().getMonth();
      
      const last4Months = [];
      for(let i=3; i>=0; i--) {
        let m = currentMonthIndex - i;
        let yearOffset = 0;
        if(m < 0) {
          m += 12;
          yearOffset = -1;
        }
        last4Months.push({
          name: months[m],
          monthNumber: m,
          year: new Date().getFullYear() + yearOffset,
          totalUsers: 0,
          activity: 0
        });
      }

      last4Months.forEach(mObj => {
        mObj.totalUsers = users.filter(u => {
          const ud = new Date(u.createdAt || Date.now());
          if (ud.getFullYear() < mObj.year) return true;
          if (ud.getFullYear() === mObj.year && ud.getMonth() <= mObj.monthNumber) return true;
          return false;
        }).length;

        const rCount = resources.filter(r => { const d = new Date(r.createdAt || Date.now()); return d.getMonth() === mObj.monthNumber && d.getFullYear() === mObj.year; }).length;
        const iCount = inquiries.filter(i => { const d = new Date(i.createdAt || Date.now()); return d.getMonth() === mObj.monthNumber && d.getFullYear() === mObj.year; }).length;
        const sCount = sessions.filter(s => { const d = new Date(s.createdAt || s.preferredSlot || Date.now()); return d.getMonth() === mObj.monthNumber && d.getFullYear() === mObj.year; }).length;

        mObj.activity = rCount + iCount + sCount;
      });

      setEngagementData(last4Months);
    });
  }, []);

  const topFaculty = [
    { name: "Dharma Raj", resources: 12, responseTime: "1.2 hrs" },
    { name: "Dr. Smith", resources: 8, responseTime: "2.4 hrs" },
    { name: "Prof. Alan", resources: 5, responseTime: "5.0 hrs" }
  ];

  const auditLogs = [
    { id: 1, action: "Admin 'Admin User' downloaded System Report", time: "10 min ago" },
    { id: 2, action: "Admin 'Admin User' deactivated 'John Doe'", time: "2 hrs ago" },
    { id: 3, action: "System: Automatic database backup completed", time: "1 day ago" }
  ];

  const handleDownload = () => {
    try {
      let csv = "System Report\n\n";
      csv += "Platform Statistics\n";
      csv += `Total Users,${stats.total}\n`;
      csv += `Students,${stats.students}\n`;
      csv += `Faculty,${stats.faculty}\n`;
      csv += `Administrators,${stats.admins}\n\n`;
      csv += "Monthly Growth (Last 4 Months)\n";
      csv += "Month,Total Users,Active Engagement\n";
      engagementData.forEach(m => {
        csv += `${m.name} ${m.year},${m.totalUsers},${m.activity}\n`;
      });
      
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `platform_report_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Error generating report", err);
      alert("Failed to generate report.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">System Administration</h2>
          <div className="flex items-center gap-2 mt-1">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <span className="text-sm font-semibold text-emerald-600">System Status: Online</span>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/users" className="btn-secondary shadow-sm font-medium">
            Manage Users
          </Link>
          <button onClick={handleDownload} className="btn-primary shadow-sm flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            Download Report
          </button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Engagement Chart */}
        <div className="card shadow-md flex flex-col md:col-span-2 h-[350px]">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Platform Growth</h3>
          <div className="flex-1 -ml-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={engagementData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <RechartsTooltip cursor={{stroke: '#cbd5e1', strokeWidth: 1}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                <Legend iconType="circle" wrapperStyle={{paddingTop: '20px'}} />
                <Line type="monotone" dataKey="totalUsers" name="Total Users" stroke="#8b5cf6" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
                <Line type="monotone" dataKey="activity" name="Active Engagement" stroke="#3b82f6" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* System Settings */}
        <div className="card shadow-md flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 mb-4">System Settings</h3>
          <div className="flex-1 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-800">Allow Registration</p>
                <p className="text-xs text-slate-500">Let new students sign up</p>
              </div>
              <button 
                onClick={() => setConfig({...config, registration: !config.registration})}
                className={`w-12 h-6 rounded-full transition-colors relative ${config.registration ? 'bg-primary-500' : 'bg-slate-300'}`}
              >
                <span className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${config.registration ? 'translate-x-6' : 'translate-x-0'}`}></span>
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-800">Maintenance Mode</p>
                <p className="text-xs text-slate-500">Lock non-admin access</p>
              </div>
              <button 
                onClick={() => setConfig({...config, maintenance: !config.maintenance})}
                className={`w-12 h-6 rounded-full transition-colors relative ${config.maintenance ? 'bg-amber-500' : 'bg-slate-300'}`}
              >
                <span className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${config.maintenance ? 'translate-x-6' : 'translate-x-0'}`}></span>
              </button>
            </div>
            <div>
              <label className="font-semibold text-slate-800 block mb-1">Max Upload Size (MB)</label>
              <input 
                type="number" 
                className="input py-2 bg-slate-50" 
                value={config.maxUpload} 
                onChange={(e) => setConfig({...config, maxUpload: e.target.value})}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Top Contributors */}
        <div className="card shadow-md">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Top Faculty Contributors</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-sm text-slate-500">
                  <th className="pb-2 font-medium">Faculty Name</th>
                  <th className="pb-2 font-medium">Resources</th>
                  <th className="pb-2 font-medium">Avg Response Time</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {topFaculty.map((f, i) => (
                  <tr key={i} className="border-b border-slate-100 last:border-0">
                    <td className="py-3 font-semibold text-slate-800">{f.name}</td>
                    <td className="py-3 text-slate-600">{f.resources} items</td>
                    <td className="py-3 text-emerald-600 font-medium">{f.responseTime}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Logs */}
        <div className="card shadow-md flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Recent Audit Logs</h3>
          <div className="flex-1 space-y-4">
            {auditLogs.map((log) => (
              <div key={log.id} className="flex gap-4 items-start">
                <div className="p-2 bg-slate-100 rounded-full text-slate-500 shrink-0">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800">{log.action}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{log.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedUsers, setSelectedUsers] = useState(new Set());

  const load = () => {
    setLoading(true);
    const params = {};
    if (roleFilter) params.role = roleFilter;
    if (search) params.search = search;
    getUsers(params)
      .then((r) => {
        const fetchedUsers = r.data.users || [];
        // Filter out administrators so they cannot be seen/managed in the UI
        setUsers(fetchedUsers.filter(u => u.role !== 'Administrator'));
      })
      .finally(() => setLoading(false));
  };
  
  useEffect(() => { load(); }, [roleFilter]);
  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [search]);

  const handleToggleActive = async (u) => {
    await updateUser(u._id, { isActive: !u.isActive });
    load();
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) setSelectedUsers(new Set(users.map(u => u._id)));
    else setSelectedUsers(new Set());
  };

  const handleSelect = (id) => {
    const nextList = new Set(selectedUsers);
    if (nextList.has(id)) nextList.delete(id);
    else nextList.add(id);
    setSelectedUsers(nextList);
  };

  const handleBulkDeactivate = async () => {
    if (!window.confirm(`Are you sure you want to toggle activity for ${selectedUsers.size} users?`)) return;
    for (let id of selectedUsers) {
      const user = users.find(u => u._id === id);
      if (user) await updateUser(id, { isActive: !user.isActive });
    }
    setSelectedUsers(new Set());
    load();
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'Student': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Faculty': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'Administrator': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Advanced User Management</h2>
        {selectedUsers.size > 0 && (
          <div className="flex bg-amber-50 p-2 rounded-xl border border-amber-200 items-center gap-4">
            <span className="text-sm font-semibold text-amber-800 ml-2">{selectedUsers.size} selected</span>
            <button onClick={handleBulkDeactivate} className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold rounded-lg transition-colors">
              Toggle Active Status
            </button>
          </div>
        )}
      </div>

      <div className="card shadow-md p-4">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <svg className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <input
              type="text"
              className="input pl-10 py-2.5 bg-slate-50"
              placeholder="Search by name, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="input max-w-[180px] py-2.5 bg-slate-50" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="">All Roles</option>
            <option value="Student">Student</option>
            <option value="Faculty">Faculty</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>
      ) : users.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-16 text-center bg-white rounded-2xl border border-dashed border-slate-300 shadow-sm">
           <svg className="w-16 h-16 text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
           <p className="text-xl font-bold text-slate-700">No users match your criteria.</p>
           <p className="text-slate-500 mt-1 max-w-sm">Try adjusting your filters or search query to find the user you're looking for.</p>
           <button onClick={() => {setSearch(''); setRoleFilter('');}} className="mt-6 text-primary-600 font-semibold hover:underline">Clear all filters</button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="p-4 w-12">
                    <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer" checked={selectedUsers.size === users.length && users.length > 0} onChange={handleSelectAll} />
                  </th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User Details</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Role</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Last Active</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u._id} className={`hover:bg-slate-50/80 transition-colors ${selectedUsers.has(u._id) ? 'bg-primary-50/30' : ''}`}>
                    <td className="p-4">
                       <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer" checked={selectedUsers.has(u._id)} onChange={() => handleSelect(u._id)} />
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-slate-800">{u.name}</p>
                      <p className="text-sm text-slate-500">{u.email}</p>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex px-2.5 py-1 text-xs font-bold rounded-full border ${getRoleBadge(u.role)}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${u.isActive ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                        <span className={`text-sm font-semibold ${u.isActive ? 'text-emerald-700' : 'text-slate-500'}`}>{u.isActive ? 'Active' : 'Inactive'}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="text-sm text-slate-600 font-medium">{u.updatedAt ? new Date(u.updatedAt).toLocaleDateString() : 'Just now'}</p>
                    </td>
                    <td className="p-4">
                      <div className="flex justify-end gap-2">

                        <button
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${u.isActive ? 'border-amber-200 text-amber-700 bg-amber-50 hover:bg-amber-100 hover:border-amber-300' : 'border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 hover:border-emerald-300'}`}
                          onClick={() => handleToggleActive(u)}
                          disabled={currentUser?.id === u._id}
                        >
                          {u.isActive ? 'Deactivate' : 'Reactivate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <Routes>
      <Route index element={<AdminOverview />} />
      <Route path="users" element={<AdminUsers />} />
    </Routes>
  );
}
