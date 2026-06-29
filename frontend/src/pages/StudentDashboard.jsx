import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import {
  getResources,
  getResource,
  getInquiries,
  getSessions,
  createInquiry,
  getFacultyList,
  createSessionRequest,
} from '../services/api';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import ResourceModal from '../components/ResourceModal';
import VideoCall from '../components/VideoCall';

function StudentOverview() {
  const [stats, setStats] = useState({ resources: 0, inquiries: 0, sessions: 0 });
  const [recentReplies, setRecentReplies] = useState([]);
  const [nextSession, setNextSession] = useState(null);
  const [recentResources, setRecentResources] = useState([]);
  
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

      const replies = inqOutput.data.inquiries
        .filter(i => i.status === 'closed' || (i.responses && i.responses.length > 0) || i.facultyResponse)
        .slice(0, 2);
      setRecentReplies(replies);

      const upSession = sesOutput.data.sessions
        .filter(s => s.status === 'Approved' || s.status === 'Started')
        .sort((a, b) => new Date(a.preferredSlot) - new Date(b.preferredSlot))[0];
      setNextSession(upSession);

      const docs = resOutput.data.resources.slice(0, 3);
      setRecentResources(docs);
    });
  }, []);

  const data = [
    { name: 'Resources', value: stats.resources, color: '#3b82f6' },
    { name: 'Inquiries', value: stats.inquiries, color: '#10b981' },
    { name: 'Sessions', value: stats.sessions, color: '#f59e0b' },
  ];

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    if (percent === 0) return null;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
    const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);
    return (
      <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight="600">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Welcome back!</h2>
        <div className="flex gap-2">
          <Link to="/student/inquiries" className="btn-primary flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
            Ask a Question
          </Link>
          <Link to="/student/sessions" className="btn-secondary flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            Request Session
          </Link>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="card shadow-md flex flex-col md:col-span-2 relative overflow-hidden bg-gradient-to-br from-indigo-500 to-primary-600 text-white border-0">
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
            <svg className="w-48 h-48" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L1 7l11 5 9-4.09V17h2V7L12 2zM3.27 7L12 3.05 20.73 7 12 10.95 3.27 7zM12 22l-8-4v-6l8 4 8-4v6l-8 4z"/></svg>
          </div>
          <h3 className="text-lg font-bold text-indigo-50 mb-2">Next Steps</h3>
          {nextSession ? (
            <div className="mt-2 bg-white/10 rounded-xl p-5 backdrop-blur-sm border border-white/20 relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="text-2xl font-bold tracking-tight">Meeting with {nextSession.faculty?.name || 'Faculty'}</p>
                <p className="text-indigo-100 mt-1 flex items-center gap-2 font-medium">
                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                   {new Date(nextSession.preferredSlot).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                </p>
              </div>
              {nextSession.status === 'Started' ? (
                 <Link to={`/student/call/${nextSession._id}`} className="px-5 py-2.5 bg-white text-indigo-600 rounded-full font-bold shadow hover:bg-indigo-50 transition-colors whitespace-nowrap">
                   Join Meeting Now
                 </Link>
              ) : (
                 <span className="px-4 py-2 bg-indigo-500/50 rounded-full text-indigo-50 text-sm font-medium border border-indigo-400">
                   Waiting for Faculty...
                 </span>
              )}
            </div>
          ) : (
            <div className="mt-2 text-indigo-100 z-10">
              <p className="font-medium text-lg">You have no upcoming sessions scheduled.</p>
              <Link to="/student/sessions" className="text-white underline mt-1 inline-block hover:text-indigo-200">Request one right now.</Link>
            </div>
          )}
        </div>

        <div className="card shadow-sm flex flex-col justify-center border-l-4 border-l-primary-500 h-full">
          <h3 className="text-lg font-bold text-slate-800 mb-2">Activity Bar</h3>
          <div className="flex-1 min-h-[160px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} innerRadius={40} outerRadius={60} paddingAngle={2} dataKey="value" labelLine={false} label={renderCustomizedLabel}>
                  {data.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <RechartsTooltip wrapperClassName="rounded-md shadow-lg" />
                <Legend verticalAlign="bottom" height={36} iconType="circle"/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="card shadow-md flex flex-col h-[400px]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800">Recent Faculty Responses</h3>
            <Link to="/student/inquiries" className="text-sm font-semibold text-primary-600 hover:text-primary-700">View All</Link>
          </div>
          <div className="flex-1 overflow-y-auto pr-2">
            {recentReplies.length > 0 ? (
              <div className="space-y-4">
                {recentReplies.map(reply => (
                  <div key={reply._id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl relative">
                    <div className="absolute top-0 right-0 p-3">
                       <span className="flex h-3 w-3 relative">
                         <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                         <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                       </span>
                    </div>
                    <p className="font-semibold text-slate-800 pr-6">{reply.title}</p>
                    <div className="mt-3 bg-white p-3 rounded-lg border border-slate-100 shadow-sm">
                      <p className="text-xs text-slate-500 font-medium mb-1 line-clamp-1">{reply.facultyId?.name || 'Faculty'} replied:</p>
                      <p className="text-sm text-slate-700 line-clamp-2">{reply.facultyResponse || (reply.responses && reply.responses[reply.responses.length - 1]?.text) || 'See new responses inside.'}</p>
                    </div>
                    <div className="mt-3 flex justify-end">
                       <Link to="/student/inquiries" className="text-xs font-semibold text-primary-600 hover:text-primary-700">Open Discussion →</Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <svg className="w-16 h-16 text-slate-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                <p className="text-slate-800 font-semibold mb-1">No recent responses</p>
                <p className="text-sm text-slate-500">When faculty replies to your questions, you'll see a preview here.</p>
              </div>
            )}
         </div>
        </div>

        <div className="card shadow-md flex flex-col h-[400px]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800">Recently Uploaded Resources</h3>
            <Link to="/student/resources" className="text-sm font-semibold text-primary-600 hover:text-primary-700">View All</Link>
          </div>
          <div className="flex-1 overflow-y-auto pr-2">
            {recentResources.length > 0 ? (
               <div className="space-y-3">
                 {recentResources.map(doc => (
                    <div key={doc._id} className="group flex items-center justify-between p-3 hover:bg-slate-50 border border-transparent hover:border-slate-200 rounded-xl transition-all cursor-pointer" onClick={() => window.location.href = '/student/resources'}>
                       <div className="flex items-center gap-4 min-w-0">
                         <div className="p-3 bg-red-100 text-red-600 rounded-lg shrink-0">
                           <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                         </div>
                         <div className="min-w-0">
                           <p className="font-semibold text-slate-800 truncate">{doc.title}</p>
                           <p className="text-sm text-slate-500 truncate">{doc.course} • {doc.faculty?.name || 'Faculty'}</p>
                         </div>
                       </div>
                       <div className="shrink-0 text-slate-400 group-hover:text-primary-600 transition-colors ml-4">
                         <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                       </div>
                    </div>
                 ))}
               </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <p className="text-slate-800 font-semibold mb-1">No resources found</p>
                <p className="text-sm text-slate-500">New study materials will appear here when uploaded.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StudentResources() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);
  const [downloadError, setDownloadError] = useState('');
  const [viewerResourceId, setViewerResourceId] = useState(null);
  const navigate = useNavigate();
  useEffect(() => {
    getResources().then((r) => setResources(r.data.resources)).finally(() => setLoading(false));
  }, []);

  const isExternalUrl = (raw) => {
    const v = (raw || '').trim();
    return /^https?:\/\//i.test(v) || /^www\./i.test(v);
  };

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

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-800">Learning resources</h2>
      {downloadError && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{downloadError}</div>
      )}
      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : resources.length === 0 ? (
        <p className="text-slate-500">No resources yet.</p>
      ) : (
        <>
          <ul className="space-y-3">
            {resources.map((r) => (
              <li key={r._id} className="card flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-slate-800">{r.title}</p>
                  <p className="text-sm text-slate-500">
                    {r.type}
                    {r.courseRef && !isExternalUrl(r.courseRef) && ` · ${r.courseRef}`}
                  </p>
                  {r.description && (
                    <p className="mt-1 max-w-[75ch] text-sm text-slate-600">
                      {r.description}
                    </p>
                  )}
                </div>
                <div className="flex flex-col items-end gap-2">
                  {r.fileName && (
                    <button
                      type="button"
                      className="btn-primary text-sm"
                      onClick={() => openResource(r)}
                    >
                      Open
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-secondary text-sm"
                    onClick={() => downloadFile(r)}
                    disabled={downloadingId === r._id}
                  >
                    {downloadingId === r._id ? 'Downloading…' : 'Download'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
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

function StudentInquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [courseRef, setCourseRef] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => getInquiries().then((r) => setInquiries(r.data.inquiries)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  useEffect(() => {
    getFacultyList().then((r) => setFaculty(r.data.faculty || []));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createInquiry({ title, description, courseRef, assignedTo: assignedTo || undefined });
      setTitle('');
      setDescription('');
      setCourseRef('');
      setAssignedTo('');
      setShowForm(false);
      load();
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setAssignedTo('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold text-slate-800">My inquiries</h2>
        <button type="button" className="btn-primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? 'Cancel' : 'New inquiry'}
        </button>
      </div>
      {showForm && (
        <form onSubmit={handleSubmit} className="card space-y-3">
          <div>
            <label className="label">Send to (Faculty)</label>
            <select className="input" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} required>
              <option value="">Select faculty…</option>
              {faculty.map((f) => (
                <option key={f._id} value={f._id}>{f.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Title</label>
            <input className="input" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input min-h-[100px]" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} required />
          </div>
          <div>
            <label className="label">Course (optional)</label>
            <input className="input" placeholder="Course (optional)" value={courseRef} onChange={(e) => setCourseRef(e.target.value)} />
          </div>
          <button type="submit" className="btn-primary" disabled={submitting}>Submit</button>
          <button type="button" className="btn-secondary ml-2" onClick={handleCancelForm}>Cancel</button>
        </form>
      )}
      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : inquiries.length === 0 ? (
        <p className="text-slate-500">No inquiries yet.</p>
      ) : (
        <ul className="space-y-3">
          {inquiries.map((i) => (
            <li key={i._id} className="card">
              <p className="font-medium text-slate-800">{i.title}</p>
              {i.assignedTo?.name && (
                <p className="text-sm text-slate-600">To: {i.assignedTo.name}</p>
              )}
              <p className="text-sm text-slate-600">{i.description}</p>
              <div className="mt-3 flex items-center gap-2">
                <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                  i.status === 'closed' ? 'bg-slate-50 text-slate-600 ring-slate-500/10' : 'bg-blue-50 text-blue-700 ring-blue-700/10'
                }`}>
                  {i.status === 'closed' ? 'Closed' : 'Open'}
                </span>
              </div>
              {i.response?.text && (
                <div className="mt-2 rounded bg-slate-50 p-2 text-sm">
                  <strong>Response:</strong> {i.response.text}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StudentSessions() {
  const [sessions, setSessions] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [instructorId, setInstructorId] = useState('');
  const [preferredSlot, setPreferredSlot] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    getSessions().then((r) => setSessions(r.data.sessions));
    getFacultyList().then((r) => setFaculty(r.data.faculty || []));
  };
  useEffect(() => {
    load();
    setLoading(false);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createSessionRequest({ instructorId, preferredSlot, message });
      setShowForm(false);
      setInstructorId('');
      setPreferredSlot('');
      setMessage('');
      load();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold text-slate-800">Session requests</h2>
        <button type="button" className="btn-primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? 'Cancel' : 'Request session'}
        </button>
      </div>
      {showForm && (
        <form onSubmit={handleSubmit} className="card space-y-3">
          <div>
            <label className="label">Instructor</label>
            <select className="input" value={instructorId} onChange={(e) => setInstructorId(e.target.value)} required>
              <option value="">Select…</option>
              {faculty.map((f) => (
                <option key={f._id} value={f._id}>{f.name} ({f.email})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Preferred date & time</label>
            <input type="datetime-local" className="input" value={preferredSlot} onChange={(e) => setPreferredSlot(e.target.value)} required />
          </div>
          <div>
            <label className="label">Message (optional)</label>
            <textarea className="input" value={message} onChange={(e) => setMessage(e.target.value)} />
          </div>
          <button type="submit" className="btn-primary" disabled={submitting}>Submit request</button>
        </form>
      )}
      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : sessions.length === 0 ? (
        <p className="text-slate-500">No session requests yet.</p>
      ) : (
        <ul className="space-y-3">
          {sessions.map((s) => (
            <li key={s._id} className="card">
              <p className="font-medium">Instructor: {s.instructor?.name}</p>
              <p className="text-sm text-slate-600">Preferred: {new Date(s.preferredSlot).toLocaleString()}</p>
              <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-3">
                <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                  (s.status === 'Approved' || s.status === 'Started') ? 'bg-green-50 text-green-700 ring-green-600/20' :
                  s.status === 'Declined' ? 'bg-red-50 text-red-700 ring-red-600/10' :
                  'bg-yellow-50 text-yellow-800 ring-yellow-600/20'
                }`}>
                  {s.status}
                </span>
                
                {s.status === 'Started' && (
                  <Link to={`/student/call/${s._id}`} className="btn-primary py-1 px-3 text-sm flex items-center justify-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                    Join Video Call
                  </Link>
                )}
              </div>
              {s.facultyNote && <p className="mt-2 text-sm text-slate-600"><strong>Note:</strong> {s.facultyNote}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function StudentDashboard() {
  return (
    <Routes>
      <Route index element={<StudentOverview />} />
      <Route path="resources" element={<StudentResources />} />
      <Route path="inquiries" element={<StudentInquiries />} />
      <Route path="sessions" element={<StudentSessions />} />
      <Route path="call/:sessionId" element={<VideoCall />} />
    </Routes>
  );
}
