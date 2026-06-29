import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getResource } from '../services/api';

export default function ResourceViewer() {
  const { resourceId } = useParams();
  const navigate = useNavigate();
  const [resource, setResource] = useState(null);
  const [objectUrl, setObjectUrl] = useState('');
  const [contentType, setContentType] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadResource = async () => {
      try {
        // First get resource metadata
        const metadataRes = await getResource(resourceId, false);
        const resourceData = metadataRes.data.resource;
        setResource(resourceData);

        // Then get the file content if there's a file
        if (resourceData.fileName) {
          const fileRes = await getResource(resourceId, true, true);
          const fetchedContentType = fileRes.headers?.['content-type'] || 'application/octet-stream';

          const blob = new Blob([fileRes.data], { type: fetchedContentType });
          const url = window.URL.createObjectURL(blob);

          setObjectUrl(url);
          setContentType(fetchedContentType);
        }
      } catch (err) {
        console.error("Resource fetch error:", err);
        console.error("resourceId:", resourceId);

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

    if (resourceId) {
      loadResource();
    }

    return () => {
      if (objectUrl) {
        window.URL.revokeObjectURL(objectUrl);
      }
    };
  }, [resourceId]);

  const handleBack = () => {
    navigate('/student/resources');
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen p-4">
        <div className="mx-auto max-w-4xl">
          <button
            onClick={handleBack}
            className="mb-4 text-sm text-primary-600 hover:text-primary-800"
          >
            ← Back to Resources
          </button>
          <div className="rounded-lg bg-red-50 p-4 text-red-700">
            <p className="font-medium">Error</p>
            <p className="text-sm">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <button
              onClick={handleBack}
              className="mb-2 text-sm text-primary-600 hover:text-primary-800"
            >
              ← Back to Resources
            </button>
            <h1 className="text-2xl font-bold text-slate-900">{resource?.title || 'Resource'}</h1>
            {resource?.description && (
              <p className="mt-1 text-slate-600">{resource.description}</p>
            )}
            <div className="mt-2 flex items-center gap-4 text-sm text-slate-500">
              <span>Type: {resource?.type || 'Unknown'}</span>
              {contentType && <span>Content Type: {contentType}</span>}
              {resource?.courseRef && <span>Course: {resource.courseRef}</span>}
            </div>
          </div>
        </div>

        {/* Content Viewer */}
        <div className="rounded-lg bg-white shadow-lg p-4">
          {!objectUrl ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="text-center">
                <p className="text-lg font-medium text-slate-700">No file attached to this resource</p>
                <p className="mt-2 text-sm text-slate-500">
                  This resource may be a link or reference material.
                </p>
                {resource?.description && (
                  <div className="mt-4 p-4 bg-slate-50 rounded text-left">
                    <h3 className="font-medium text-slate-800 mb-2">Description:</h3>
                    <p className="text-sm text-slate-600">{resource.description}</p>
                  </div>
                )}
              </div>
            </div>
          ) : contentType.startsWith('image/') ? (
            <div className="flex justify-center">
              <img
                src={objectUrl}
                alt={resource?.title || 'Resource'}
                className="max-w-full h-auto rounded border"
              />
            </div>
          ) : contentType.startsWith('video/') ? (
            <div className="aspect-video">
              <video
                src={objectUrl}
                controls
                className="h-full w-full rounded"
              >
                Your browser does not support the video tag.
              </video>
            </div>
          ) : contentType === 'application/pdf' ? (
            <div className="h-[80vh]">
              <iframe
                src={objectUrl}
                title={resource?.title || 'PDF Document'}
                className="h-full w-full rounded border"
              />
            </div>
          ) : contentType.includes('text/') || contentType === 'application/json' ? (
            <div className="h-[80vh] overflow-auto">
              <iframe
                src={objectUrl}
                title={resource?.title || 'Text Document'}
                className="h-full w-full rounded border"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="text-center">
                <p className="text-lg font-medium text-slate-700">Cannot preview this file type</p>
                <p className="mt-2 text-sm text-slate-500">
                  File type: {contentType || 'Unknown'}
                </p>
                <a
                  href={objectUrl}
                  download={resource?.fileName || 'resource'}
                  className="mt-4 inline-block btn-primary"
                >
                  Download File
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
