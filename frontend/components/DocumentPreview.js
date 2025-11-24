// frontend/components/DocumentPreview.js
"use client";
export default function DocumentPreview({ url, onClose }) {
  // url already includes API endpoint. For images use img; for pdf use iframe
  const ext = url.split('.').pop().toLowerCase();
  const isImage = ['jpg','jpeg','png','gif','webp'].includes(ext);
  const isPdf = ext === 'pdf';

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/60">
      <div className="bg-slate-900 p-3 rounded shadow max-w-5xl w-full mx-4">
        <div className="flex justify-between items-center mb-2">
          <div className="text-white font-medium">Preview</div>
          <button onClick={onClose} className="text-sm bg-slate-700 px-2 py-1 rounded text-white">Close</button>
        </div>

        <div className="bg-black">
          {isPdf ? (
            <iframe src={url} style={{ width: '100%', height: '70vh' }} />
          ) : isImage ? (
            <img src={url} alt="preview" style={{ width: '100%', height: 'auto' }} />
          ) : (
            <div className="text-slate-300 p-4">Cannot preview this file type. <a href={url} className="text-sky-400">Download</a></div>
          )}
        </div>
      </div>
    </div>
  );
}
