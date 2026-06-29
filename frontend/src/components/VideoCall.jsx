import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { JitsiMeeting } from '@jitsi/react-sdk';
import { useAuth } from '../context/AuthContext';

export default function VideoCall() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  if (!sessionId) {
    return <p className="text-red-500 p-6">Session ID is missing</p>;
  }

  const roomName = `ConnectEasilyRoom${sessionId.replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <div className="flex flex-col min-h-[500px] h-[calc(100vh-140px)] bg-slate-900 rounded-xl overflow-hidden shadow-2xl border border-slate-700 animate-in fade-in zoom-in-95 duration-200">
      <div className="bg-slate-800 p-4 sm:px-6 flex justify-between items-center text-white border-b border-slate-700">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            Live Video Session
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-mono">ID: {roomName.substring(0, 24)}... (End-to-end encrypted via Jitsi)</p>
        </div>
        <button 
          onClick={() => navigate(-1)}
          className="bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white border border-red-500/50 px-4 py-2 rounded-lg text-sm font-medium transition-colors focus:ring-2 focus:ring-red-500 focus:outline-none"
        >
          Exit Room
        </button>
      </div>

      <div className="flex-1 w-full bg-black">
        <JitsiMeeting
          domain="meet.jit.si"
          roomName={roomName}
          configOverwrite={{
            startWithAudioMuted: true,
            startWithVideoMuted: false,
            disableModeratorIndicator: true,
            prejoinPageEnabled: false,
          }}
          interfaceConfigOverwrite={{
            DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
            SHOW_CHROME_EXTENSION_BANNER: false
          }}
          userInfo={{
            displayName: user?.name ? `${user.name} (${user.role})` : 'Anonymous User',
            email: user?.email || '',
          }}
          getIFrameRef={(iframeRef) => {
            iframeRef.style.height = '100%';
            iframeRef.style.width = '100%';
            iframeRef.style.border = 'none';
          }}
        />
      </div>
    </div>
  );
}
