import React, { useState, useEffect, useRef } from 'react';
import { getResource } from '../services/api';

export default function ResourceModal({ resourceId, onClose }) {
  const [resource, setResource] = useState(null);
  const [objectUrl, setObjectUrl] = useState('');
  const [contentType, setContentType] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const modalRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  useEffect(() => {
    let activeUrl = '';
    const loadResource = async () => {
      try {
        const metadataRes = await getResource(resourceId, false);
        const resourceData = metadataRes.data.resource;
        setResource(resourceData);

        if (resourceData.fileName) {
          const fileRes = await getResource(resourceId, true, true);
          const fetchedContentType = fileRes.headers?.['content-type'] || 'application/octet-stream';
          const blob = new Blob([fileRes.data], { type: fetchedContentType });
          activeUrl = window.URL.createObjectURL(blob);
          setObjectUrl(activeUrl);
          setContentType(fetchedContentType);
        }
      } catch (err) {
        let errorMessage = 'Failed to load resource';
        if (err.response?.data instanceof Blob) {
          try {
            const text = await err.response.data.text();
            const json = JSON.parse(text);
            errorMessage = json.message || errorMessage;
          } catch (e) { /* ignore */ }
        } else if (err.response?.data?.message) {
          errorMessage = err.response.data.message;
        } else if (err.message) {
          errorMessage = err.message;
        }
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };
    if (resourceId) loadResource();

    return () => {
      if (activeUrl) {
        window.URL.revokeObjectURL(activeUrl);
      }
    };
  }, [resourceId]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      modalRef.current?.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 sm:p-6 text-slate-900">
      <div
        ref={modalRef}
        className="relative flex h-full w-full max-w-5xl flex-col rounded-2xl bg-white shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Controls */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
          {/* Fullscreen Button */}
          {contentType && (
            <button
              onClick={toggleFullscreen}
              className="rounded-full p-2 bg-white/80 text-slate-500 shadow-sm backdrop-blur hover:bg-white hover:text-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10l-5 5m0 0l5 5m-5-5h12" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 14l5-5m0 0l-5-5m5 5H8" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                </svg>
              )}
            </button>
          )}

          {/* Close Button */}
          <button
            onClick={onClose}
            className="rounded-full p-2 bg-white/80 text-slate-500 shadow-sm backdrop-blur hover:bg-white hover:text-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
            title="Close (Esc)"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content Viewer */}
        <div className="flex-1 overflow-auto bg-slate-50/50 p-4 sm:p-6 flex items-center justify-center relative">
          {loading ? (
            <div className="flex flex-col items-center gap-3">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600 shadow-sm" />
              <p className="text-sm font-medium text-slate-500">Loading resource...</p>
            </div>
          ) : error ? (
            <div className="rounded-xl bg-red-50 p-6 text-red-700 max-w-md w-full shadow-sm border border-red-100">
              <div className="flex items-center gap-3 mb-2">
                <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
                </svg>
                <p className="font-semibold">Error</p>
              </div>
              <p className="text-sm text-red-600 ml-8">{error}</p>
            </div>
          ) : !objectUrl ? (
            <div className="text-center max-w-lg">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                <svg className="h-8 w-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
                </svg>
              </div>
              <p className="text-lg font-medium text-slate-800">No file attached</p>
              <p className="mt-1 text-sm text-slate-500">This resource might be a link or purely textual reference material.</p>
              {resource?.description && (
                <div className="mt-6 p-5 bg-white rounded-xl shadow-sm border border-slate-100 text-left">
                  <h3 className="font-medium text-slate-800 mb-2 flex items-center gap-2">
                    <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                    </svg>
                    Description
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{resource.description}</p>
                </div>
              )}
            </div>
          ) : contentType.startsWith('image/') ? (
            <div className="h-full w-full flex items-center justify-center bg-slate-100/50 rounded-lg p-4">
              <img src={objectUrl} alt={resource?.title || 'Resource'} className="max-h-full max-w-full rounded-md object-contain shadow-sm bg-white" />
            </div>
          ) : contentType.startsWith('video/') ? (
            <div className="h-full w-full flex items-center justify-center bg-black rounded-lg overflow-hidden shadow-sm">
              <video src={objectUrl} controls className="max-h-full max-w-full" autoPlay>
                Your browser does not support the video tag.
              </video>
            </div>
          ) : contentType === 'application/pdf' ? (
            <iframe src={objectUrl} title={resource?.title || 'PDF Document'} className="h-full w-full rounded-lg shadow-sm border border-slate-200 bg-white" />
          ) : contentType.includes('text/') || contentType === 'application/json' ? (
            <iframe src={objectUrl} title={resource?.title || 'Text Document'} className="h-full w-full bg-white rounded-lg shadow-sm border border-slate-200 p-4" />
          ) : (
            <div className="text-center bg-white p-8 rounded-2xl shadow-sm border border-slate-100 max-w-sm">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-600">
                <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-lg font-medium text-slate-800">Cannot preview this file</p>
              <p className="mt-1 text-sm text-slate-500">File type: <span className="font-mono text-xs">{contentType || 'Unknown'}</span></p>
              <a href={objectUrl} download={resource?.fileName || 'resource'} className="mt-6 inline-flex w-full items-center justify-center gap-2 btn-primary">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download File
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
