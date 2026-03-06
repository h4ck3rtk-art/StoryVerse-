'use client';
import { useState, useRef } from 'react';
import { Plus, Trash2, Image as ImageIcon, Type, ChevronUp, ChevronDown, Upload, Loader } from 'lucide-react';
import toast from 'react-hot-toast';

export default function PageEditor({ storyId, pageNumber, initialContent = [], onSave }) {
  const [blocks, setBlocks] = useState(
    initialContent.length > 0 ? initialContent : [{ type: 'text', content: '' }]
  );
  const [saving, setSaving] = useState(false);
  const [uploadingIdx, setUploadingIdx] = useState(null);
  const fileInputRef = useRef(null);
  const [pendingUploadIdx, setPendingUploadIdx] = useState(null);

  const addTextBlock = (afterIdx) => {
    const newBlocks = [...blocks];
    newBlocks.splice(afterIdx + 1, 0, { type: 'text', content: '' });
    setBlocks(newBlocks);
  };

  const addImageBlock = (afterIdx) => {
    const newBlocks = [...blocks];
    newBlocks.splice(afterIdx + 1, 0, { type: 'image', url: '', caption: '' });
    setBlocks(newBlocks);
  };

  const removeBlock = (idx) => {
    if (blocks.length === 1) return;
    setBlocks(blocks.filter((_, i) => i !== idx));
  };

  const moveBlock = (idx, dir) => {
    const newBlocks = [...blocks];
    const target = idx + dir;
    if (target < 0 || target >= newBlocks.length) return;
    [newBlocks[idx], newBlocks[target]] = [newBlocks[target], newBlocks[idx]];
    setBlocks(newBlocks);
  };

  const updateBlock = (idx, updates) => {
    setBlocks(prev => prev.map((b, i) => i === idx ? { ...b, ...updates } : b));
  };

  const handleImageUpload = async (idx, file) => {
    if (!file) return;
    setUploadingIdx(idx);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.url) {
        updateBlock(idx, { url: data.url });
        toast.success('Image uploaded!');
      } else {
        toast.error('Upload failed');
      }
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploadingIdx(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/stories/${storyId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageNumber, pageContent: blocks }),
      });
      if (res.ok) {
        toast.success(`Page ${pageNumber} saved!`);
        onSave?.(blocks);
      } else {
        toast.error('Failed to save');
      }
    } catch {
      toast.error('Error saving page');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-3">
        {blocks.map((block, idx) => (
          <div key={idx} className="group relative">
            {/* Block controls */}
            <div
              className="absolute -left-10 top-2 hidden group-hover:flex flex-col gap-1"
              style={{ zIndex: 10 }}
            >
              <button onClick={() => moveBlock(idx, -1)} disabled={idx === 0}
                className="w-7 h-7 flex items-center justify-center rounded opacity-50 hover:opacity-100 disabled:opacity-20 transition-all"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                <ChevronUp size={12} style={{ color: 'var(--text-muted)' }} />
              </button>
              <button onClick={() => moveBlock(idx, 1)} disabled={idx === blocks.length - 1}
                className="w-7 h-7 flex items-center justify-center rounded opacity-50 hover:opacity-100 disabled:opacity-20 transition-all"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                <ChevronDown size={12} style={{ color: 'var(--text-muted)' }} />
              </button>
            </div>

            {block.type === 'text' ? (
              <div className="relative">
                <textarea
                  value={block.content}
                  onChange={e => updateBlock(idx, { content: e.target.value })}
                  placeholder="Start writing your story... (supports HTML like <b>bold</b>, <i>italic</i>, <h2>heading</h2>, <blockquote>quote</blockquote>)"
                  rows={6}
                  className="input-field resize-none w-full"
                  style={{ fontFamily: 'Crimson Pro, serif', fontSize: '1.05rem', lineHeight: '1.75' }}
                />
                <div className="absolute top-2 right-2 flex items-center gap-1">
                  <span className="text-xs opacity-40" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
                    HTML supported
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-lg overflow-hidden" style={{ border: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
                {block.url ? (
                  <div className="relative">
                    <img src={block.url} alt={block.caption || ''} className="w-full max-h-72 object-cover" />
                    <button
                      onClick={() => updateBlock(idx, { url: '' })}
                      className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center rounded-lg"
                      style={{ background: 'rgba(0,0,0,0.7)' }}
                    >
                      <Trash2 size={12} style={{ color: '#fff' }} />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center py-12 cursor-pointer transition-colors hover:bg-elevated"
                    style={{ color: 'var(--text-muted)' }}>
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={e => handleImageUpload(idx, e.target.files?.[0])}
                    />
                    {uploadingIdx === idx ? (
                      <Loader size={24} className="animate-spin mb-2" />
                    ) : (
                      <Upload size={24} className="mb-2" style={{ color: 'var(--accent)' }} />
                    )}
                    <span className="text-sm font-medium" style={{ fontFamily: 'Outfit, sans-serif' }}>
                      {uploadingIdx === idx ? 'Uploading...' : 'Click to upload image'}
                    </span>
                    <span className="text-xs mt-1">PNG, JPG, GIF up to 10MB</span>
                    <div className="mt-3 flex items-center gap-2 w-full px-4">
                      <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
                      <span className="text-xs">or paste URL</span>
                      <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
                    </div>
                    <input
                      type="text"
                      placeholder="https://..."
                      className="input-field mt-3 mx-4 text-sm"
                      style={{ width: 'calc(100% - 2rem)' }}
                      onClick={e => e.stopPropagation()}
                      onKeyDown={e => {
                        if (e.key === 'Enter') updateBlock(idx, { url: e.target.value });
                      }}
                    />
                  </label>
                )}
                <div className="p-3 border-t" style={{ borderColor: 'var(--border)' }}>
                  <input
                    type="text"
                    placeholder="Image caption (optional)"
                    value={block.caption || ''}
                    onChange={e => updateBlock(idx, { caption: e.target.value })}
                    className="input-field text-sm"
                    style={{ fontSize: '0.85rem' }}
                  />
                </div>
              </div>
            )}

            {/* Add block buttons */}
            <div className="flex items-center gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => addTextBlock(idx)}
                className="flex items-center gap-1 text-xs px-2 py-1 rounded transition-all hover:opacity-80"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}
              >
                <Type size={10} /> Add Text
              </button>
              <button
                onClick={() => addImageBlock(idx)}
                className="flex items-center gap-1 text-xs px-2 py-1 rounded transition-all hover:opacity-80"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}
              >
                <ImageIcon size={10} /> Add Image
              </button>
              {blocks.length > 1 && (
                <button
                  onClick={() => removeBlock(idx)}
                  className="flex items-center gap-1 text-xs px-2 py-1 rounded transition-all hover:opacity-80 ml-auto"
                  style={{ background: 'rgba(224,123,84,0.1)', border: '1px solid rgba(224,123,84,0.2)', color: '#e07b54', fontFamily: 'Outfit, sans-serif' }}
                >
                  <Trash2 size={10} /> Remove
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add initial blocks buttons */}
      <div className="flex gap-2 mt-4">
        <button
          onClick={() => addTextBlock(blocks.length - 1)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all hover:opacity-80"
          style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-secondary)', fontFamily: 'Outfit, sans-serif' }}
        >
          <Plus size={14} style={{ color: 'var(--accent)' }} />
          Add Text Block
        </button>
        <button
          onClick={() => addImageBlock(blocks.length - 1)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all hover:opacity-80"
          style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-secondary)', fontFamily: 'Outfit, sans-serif' }}
        >
          <ImageIcon size={14} style={{ color: 'var(--accent)' }} />
          Add Image Block
        </button>
      </div>

      {/* Save */}
      <div className="mt-6 flex items-center justify-between pt-4" style={{ borderTop: '1px solid var(--border)' }}>
        <p className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'Outfit, sans-serif' }}>
          {blocks.length} block{blocks.length !== 1 ? 's' : ''} on this page
        </p>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm transition-all disabled:opacity-50"
          style={{ background: 'var(--accent)', color: 'var(--bg-primary)', fontFamily: 'Outfit, sans-serif' }}
        >
          {saving ? <Loader size={14} className="animate-spin" /> : null}
          {saving ? 'Saving...' : `Save Page ${pageNumber}`}
        </button>
      </div>
    </div>
  );
}
