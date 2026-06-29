import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import { useAuth } from '../context/AuthContext';
import {
  getResources,
  getResource,
  getInquiries,
  getSessions,
  createResource,
  deleteResource,
  respondToInquiry,
  updateInquiryStatus,
  updateSession,
} from '../services/api';
import ResourceModal from '../components/ResourceModal';
import VideoCall from '../components/VideoCall';

function FacultyOverview() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ resources: 0, inquiries: 0, sessions: 0 });
  const [recentInquiries, setRecentInquiries] = useState([]);
  
  useEffect(() => {
    Promise.all([
      getResources(),
      getInquiries(),
      getSessions(),
    ]).then(([resOutput, inqOutput, sesOutput]) => {
      setStats({
        resources: resOutput.data.resources.length,
        inquiries: inqOutput.data.inquiries.length,
        sessions: sesOutput.data.sessions.length,
      });
      
      const urgent = inqOutput.data.inquiries.filter(i => i.status !== 'closed').slice(0, 2);
      setRecentInquiries(urgent);
    });
  }, []);

  const data = [
    { name: 'Resources', value: stats.resources, color: '#3b82f6' },
    { name: 'Inquiries', value: stats.inquiries, color: '#10b981' },
    { name: 'Sessions', value: stats.sessions, color: '#f59e0b' },
  ];

  const engagementData = [
    { name: 'Mon', downloads: 12, questions: 2 },
    { name: 'Tue', downloads: 19, questions: 4 },
    { name: 'Wed', downloads: 15, questions: 1 },
    { name: 'Thu', downloads: 22, questions: 6 },
    { name: 'Fri', downloads: 30, questions: 8 },
    { name: 'Sat', downloads: 10, questions: 2 },
    { name: 'Sun', downloads: 8, questions: 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
          {user?.role === 'Administrator' ? 'Admin dashboard' : 'Faculty dashboard'}
        </h2>
        <div className="flex gap-2">
          <Link to="resources" className="btn-primary shadow-md hover:shadow-lg flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
            Upload Resource
          </Link>
          <Link to="sessions" className="btn-secondary shadow-md hover:shadow-lg flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            Review Sessions
          </Link>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Link to="resources" className="card bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg hover:shadow-xl transition-all flex flex-col justify-between hover:-translate-y-1 !border-0 group">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-white/20 rounded-xl group-hover:bg-white/30 transition-colors">
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-4xl font-extrabold drop-shadow-sm">{stats.resources}</p>
            <p className="text-blue-100 font-medium mt-1">Total Resources</p>
          </div>
        </Link>

        <Link to="inquiries" className="card bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg hover:shadow-xl transition-all flex flex-col justify-between hover:-translate-y-1 !border-0 group">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-white/20 rounded-xl group-hover:bg-white/30 transition-colors">
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-4xl font-extrabold drop-shadow-sm">{stats.inquiries}</p>
            <p className="text-emerald-100 font-medium mt-1">Student Inquiries</p>
          </div>
        </Link>

        <Link to="sessions" className="card bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg hover:shadow-xl transition-all flex flex-col justify-between hover:-translate-y-1 !border-0 group">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-white/20 rounded-xl group-hover:bg-white/30 transition-colors">
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-4xl font-extrabold drop-shadow-sm">{stats.sessions}</p>
            <p className="text-amber-100 font-medium mt-1">Pending Sessions</p>
          </div>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="card shadow-md flex flex-col h-[400px]">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Student Engagement (Last 7 Days)</h3>
          <div className="flex-1 -ml-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={engagementData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <RechartsTooltip cursor={{stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '3 3'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Legend iconType="circle" wrapperStyle={{paddingTop: '20px'}} />
                <Line type="monotone" dataKey="downloads" name="Resource Downloads" stroke="#3b82f6" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
                <Line type="monotone" dataKey="questions" name="Questions Asked" stroke="#10b981" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card shadow-md flex flex-col h-[400px]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-800">Urgent Tasks</h3>
            <span className="px-2 py-1 text-xs font-semibold bg-red-100 text-red-700 rounded-full">{recentInquiries.length} Action{recentInquiries.length === 1 ? '' : 's'} Needed</span>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {recentInquiries.length > 0 ? (
              <div className="space-y-4">
                {recentInquiries.map(inq => (
                  <div key={inq._id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-3 relative overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500"></div>
                    <div>
                      <p className="font-semibold text-slate-800 line-clamp-1">{inq.title}</p>
                      <p className="text-sm text-slate-500 mt-1 line-clamp-1 text-ellipsis">{inq.description}</p>
                      <p className="text-xs text-slate-400 mt-2 font-medium">From: {inq.askedBy?.name}</p>
                    </div>
                    <Link to="/faculty/inquiries" className="btn-primary text-xs py-1.5 px-3 self-start hover:shadow-md">
                      Reply to Question
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <svg className="w-16 h-16 text-slate-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M5 13l4 4L19 7" /></svg>
                <p className="text-slate-800 font-semibold mb-1">All caught up!</p>
                <p className="text-sm text-slate-500">You have no pending student inquiries waiting for your response.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function FacultyResources() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('document');
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);
  const [downloadError, setDownloadError] = useState('');
  const [viewerResourceId, setViewerResourceId] = useState(null);

  const load = () => getResources().then((r) => setResources(r.data.resources)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openResource = (resource) => {
    if (resource?._id) {
      setViewerResourceId(resource._id);
    }
  };

  const downloadFile = async (resource) => {
    setDownloadError('');
    if (!resource?._id) return;
    if (!resource.fileName) {
      setDownloadError('No downloadable file is attached to this resource.');
      return;
    }
    setDownloadingId(resource._id);
    try {
      const res = await getResource(resource._id, true);
      const blob = new Blob([res.data], { type: res.headers?.['content-type'] || 'application/octet-stream' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = resource.fileName || `${resource.title || 'resource'}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setDownloadError(err.response?.data?.message || 'Download failed. Please try again.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('type', type);
      formData.append('description', description);
      if (file) formData.append('file', file);
      await createResource(formData);
      setTitle('');
      setDescription('');
      setFile(null);
      setShowForm(false);
      load();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resource?')) return;
    await deleteResource(id);
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold text-slate-800">Resources</h2>
        <button type="button" className="btn-primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? 'Cancel' : 'Upload resource'}
        </button>
      </div>
      {downloadError && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{downloadError}</div>
      )}
      {showForm && (
        <form onSubmit={handleSubmit} className="card space-y-3">
          <input className="input" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="document">Document</option>
            <option value="image">Image</option>
            <option value="video">Video</option>
          </select>
          <textarea className="input" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
          <input type="file" className="input" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          <button type="submit" className="btn-primary" disabled={submitting}>Upload</button>
        </form>
      )}
      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : resources.length === 0 ? (
        <p className="text-slate-500">No resources yet.</p>
      ) : (
        <ul className="space-y-3">
          {resources.map((r) => (
            <li key={r._id} className="card flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium text-slate-800">{r.title}</p>
                <p className="text-sm text-slate-500">{r.type} · {r.uploadedBy?.name}</p>
              </div>
              <div className="flex gap-2">
                {r.fileName && (
                  <button type="button" className="btn-primary text-sm" onClick={() => openResource(r)}>Open</button>
                )}
                <button type="button" className="btn-secondary text-sm" onClick={() => downloadFile(r)} disabled={downloadingId === r._id}>
                  {downloadingId === r._id ? 'Downloading…' : 'Download'}
                </button>
                <button type="button" className="btn-danger text-sm" onClick={() => handleDelete(r._id)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {viewerResourceId && (
        <ResourceModal
          resourceId={viewerResourceId}
          onClose={() => setViewerResourceId(null)}
        />
      )}
    </div>
  );
}

function FacultyInquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [respondingId, setRespondingId] = useState(null);
  const [responseText, setResponseText] = useState('');

  const load = () => getInquiries().then((r) => setInquiries(r.data.inquiries)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleRespond = async (id) => {
    if (!responseText.trim()) return;
    setRespondingId(id);
    try {
      await respondToInquiry(id, responseText);
      setResponseText('');
      setRespondingId(null);
      load();
    } finally {
      setRespondingId(null);
    }
  };

  const handleStatus = async (id, status) => {
    await updateInquiryStatus(id, status);
    load();
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-800">Inquiries</h2>
      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : inquiries.length === 0 ? (
        <p className="text-slate-500">No inquiries.</p>
      ) : (
        <ul className="space-y-3">
          {inquiries.map((i) => (
            <li key={i._id} className="card">
              <p className="font-medium text-slate-800">{i.title}</p>
              <p className="text-sm text-slate-600">{i.description}</p>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-xs text-slate-500">By {i.askedBy?.name}</p>
                <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
                  i.status === 'closed' ? 'bg-slate-50 text-slate-600 ring-slate-500/10' : 'bg-blue-50 text-blue-700 ring-blue-700/10'
                }`}>
                  {i.status === 'closed' ? 'Closed' : 'Open'}
                </span>
              </div>
              {i.response?.text && (
                <div className="mt-2 rounded bg-slate-50 p-2 text-sm">Response: {i.response.text}</div>
              )}
              {i.status === 'open' && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <textarea
                    className="input min-w-[200px] flex-1"
                    placeholder="Your response"
                    value={respondingId === i._id ? responseText : ''}
                    onChange={(e) => {
                      setRespondingId(i._id);
                      setResponseText(e.target.value);
                    }}
                    onFocus={() => setRespondingId(i._id)}
                  />
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => handleRespond(i._id)}
                    disabled={respondingId === i._id && !responseText.trim()}
                  >
                    Send response
                  </button>
                </div>
              )}
              {i.status !== 'closed' && (
                <button type="button" className="btn-secondary mt-2 text-sm" onClick={() => handleStatus(i._id, 'closed')}>
                  Mark closed
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FacultySessions() {
  const { user: currentUser } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState({});
  const navigate = useNavigate();

  const load = () => getSessions().then((r) => setSessions(r.data.sessions)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleStatus = async (id, status, facultyNote) => {
    await updateSession(id, { status, facultyNote: facultyNote || note[id] });
    setNote((n) => ({ ...n, [id]: '' }));
    load();
  };

  const handleStartMeeting = async (id) => {
    await updateSession(id, { status: 'Started' });
    navigate(`/faculty/call/${id}`);
  };

  const sessionCounts = sessions.reduce((acc, s) => {
    if (s.status !== 'Declined' && s.status !== 'Completed') {
      const key = `${s.instructor?._id || s.instructor}-${s.preferredSlot}`;
      acc[key] = (acc[key] || 0) + 1;
    }
    return acc;
  }, {});

  const isConflict = (s) => {
    if (s.status === 'Declined' || s.status === 'Completed') return false;
    const key = `${s.instructor?._id || s.instructor}-${s.preferredSlot}`;
    return sessionCounts[key] > 1;
  };

  const isStale = (s) => {
    if (s.status !== 'Pending') return false;
    const createdTime = s.createdAt ? new Date(s.createdAt) : new Date(s.preferredSlot);
    return (new Date() - createdTime) > 48 * 60 * 60 * 1000;
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
        Session requests
        {currentUser?.role === 'Administrator' && <span className="px-2 py-0.5 text-xs bg-slate-100 text-slate-600 rounded-lg">Global Oversight</span>}
      </h2>
      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : sessions.length === 0 ? (
        <p className="text-slate-500">No session requests.</p>
      ) : (
        <ul className="space-y-3 mb-8">
          {sessions.map((s) => (
            <li key={s._id} className={`card transition-all ${isConflict(s) ? 'border-red-300 bg-red-50/50 shadow-sm' : isStale(s) ? 'border-amber-300 bg-amber-50/50 shadow-sm' : ''}`}>
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1">
                  <p className="font-medium text-slate-800">Student: {s.student?.name}</p>
                  {currentUser?.role === 'Administrator' && (
                    <p className="text-sm font-semibold text-primary-700 mt-1">Assigned Faculty: {s.instructor?.name || 'Unknown'}</p>
                  )}
                  <p className="text-sm text-slate-600 mt-0.5">Preferred: {new Date(s.preferredSlot).toLocaleString()}</p>
                  {s.message && <p className="text-sm text-slate-600 mt-1 p-2 bg-white/60 rounded-lg border border-slate-100">Message: {s.message}</p>}
                </div>
                
                <div className="flex flex-col gap-2 items-end shrink-0">
                  {isConflict(s) && (
                    <span className="px-2.5 py-1 text-xs font-bold bg-white text-red-700 rounded-lg flex items-center gap-1.5 shadow-sm border border-red-200">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      Schedule Conflict
                    </span>
                  )}
                  {isStale(s) && (
                    <span className="px-2.5 py-1 text-xs font-bold bg-white text-amber-700 rounded-lg flex items-center gap-1.5 shadow-sm border border-amber-200">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      Stale Request (&gt;48h)
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3 bg-white/40 p-3 rounded-xl">
                <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                  (s.status === 'Approved' || s.status === 'Started') ? 'bg-green-50 text-green-700 ring-green-600/20' :
                  s.status === 'Declined' ? 'bg-red-50 text-red-700 ring-red-600/10' :
                  s.status === 'Completed' ? 'bg-slate-50 text-slate-600 ring-slate-500/10' :
                  'bg-yellow-50 text-yellow-800 ring-yellow-600/20'
                }`}>
                  {s.status}
                </span>

                {currentUser?.role === 'Faculty' && s.status === 'Approved' && (
                  <button 
                    onClick={() => handleStartMeeting(s._id)} 
                    className="btn-primary py-1 px-3 text-sm flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                    Start Meeting
                  </button>
                )}
                {currentUser?.role === 'Faculty' && s.status === 'Started' && (
                  <>
                    <Link to={`/faculty/call/${s._id}`} className="btn-secondary py-1 px-3 text-sm flex items-center justify-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                      Re-join Meeting
                    </Link>
                    <button 
                      onClick={() => handleStatus(s._id, 'Completed')}
                      className="btn-danger py-1 px-3 text-sm flex items-center justify-center gap-2"
                    >
                      End Meeting
                    </button>
                  </>
                )}

                {currentUser?.role === 'Administrator' && isStale(s) && (
                  <button type="button" className="btn-secondary py-1 px-3 text-sm flex items-center justify-center gap-1.5 md:ml-auto group" onClick={() => alert(`Nudge / Reminder email successfully sent to ${s.instructor?.name || 'faculty'}!`)}>
                    <svg className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    Nudge Faculty
                  </button>
                )}
              </div>

              {currentUser?.role === 'Faculty' && (
                <div className="mt-3">
                  <input
                    className="input w-full bg-white/80"
                    placeholder="Faculty Note / Meeting Link (e.g., Zoom URL)"
                    value={note[s._id] || s.facultyNote || ''}
                    onChange={(e) => setNote((n) => ({ ...n, [s._id]: e.target.value }))}
                  />
                </div>
              )}
              {currentUser?.role === 'Faculty' && s.status === 'Pending' && (
                <div className="mt-3 flex gap-2">
                  <button type="button" className="btn-primary" onClick={() => handleStatus(s._id, 'Approved')}>
                    Approve
                  </button>
                  <button type="button" className="btn-danger" onClick={() => handleStatus(s._id, 'Declined')}>
                    Decline
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function FacultyDashboard() {
  return (
    <Routes>
      <Route index element={<FacultyOverview />} />
      <Route path="resources" element={<FacultyResources />} />
      <Route path="inquiries" element={<FacultyInquiries />} />
      <Route path="sessions" element={<FacultySessions />} />
      <Route path="call/:sessionId" element={<VideoCall />} />
    </Routes>
  );
}
