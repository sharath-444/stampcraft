import React, { useRef, useState } from 'react';
import { X, BookmarkPlus, Trash2, Copy, Download, Upload, Sparkles } from 'lucide-react';
import { StampState, VaultItem } from '../types';
import { STARTER_TEMPLATES, StarterTemplate } from '../presets';
import { summarizePayload } from '../payload';

interface Props {
  open: boolean;
  onClose: () => void;
  items: VaultItem[];
  onSaveCurrent: (name: string) => void;
  onLoadItem: (item: VaultItem) => void;
  onDuplicateItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onApplyTemplate: (tpl: StarterTemplate) => void;
  onImportJson: (raw: string) => void;
  currentState: StampState;
}

export const VaultModal: React.FC<Props> = ({
  open,
  onClose,
  items,
  onSaveCurrent,
  onLoadItem,
  onDuplicateItem,
  onDeleteItem,
  onApplyTemplate,
  onImportJson,
  currentState,
}) => {
  const [tab, setTab] = useState<'saved' | 'templates'>('saved');
  const [name, setName] = useState('');
  const importRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCurrent(name.trim() || currentState.stamp.caption.trim() || 'Untitled Stamp');
    setName('');
  };

  const handleExportAll = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stampcraft-vault.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onImportJson(reader.result);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Vault and Templates" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Vault &amp; Templates</h3>
          <button type="button" className="btn btn-icon btn-sm" aria-label="Close vault dialog" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div className="seg">
              <button
                type="button"
                className={`chip ${tab === 'saved' ? 'active' : ''}`}
                onClick={() => setTab('saved')}
              >
                Saved ({items.length})
              </button>
              <button
                type="button"
                className={`chip ${tab === 'templates' ? 'active' : ''}`}
                onClick={() => setTab('templates')}
              >
                <Sparkles size={13} /> Starter Templates
              </button>
            </div>
            {tab === 'saved' && (
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="btn btn-sm" onClick={() => importRef.current?.click()}>
                  <Upload size={13} /> Import JSON
                </button>
                <input ref={importRef} type="file" accept=".json" hidden onChange={handleImportFile} />
                <button type="button" className="btn btn-sm" disabled={items.length === 0} onClick={handleExportAll}>
                  <Download size={13} /> Export JSON
                </button>
              </div>
            )}
          </div>

          {tab === 'saved' && (
            <>
              <form onSubmit={handleSave} style={{ display: 'flex', gap: 8 }}>
                <input
                  className="input"
                  placeholder="Name this stamp (e.g. Studio Wi-Fi)…"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <button type="submit" className="btn btn-pink">
                  <BookmarkPlus size={15} /> Save current
                </button>
              </form>

              {items.length === 0 ? (
                <div className="info-note" style={{ textAlign: 'center', padding: 24 }}>
                  No saved stamps yet! Save your current stamp above to build a reusable collection
                  stored locally in your browser.
                </div>
              ) : (
                <div className="vault-grid">
                  {items.map((item) => (
                    <div key={item.id} className="vault-card">
                      <img
                        src={item.thumbnail}
                        alt={item.name}
                        onClick={() => {
                          onLoadItem(item);
                          onClose();
                        }}
                      />
                      <div>
                        <div className="vault-card-title">{item.name}</div>
                        <div className="vault-card-sub">{summarizePayload(item.state.payload)}</div>
                      </div>
                      <div className="vault-card-actions">
                        <button
                          type="button"
                          className="btn btn-sm btn-pink"
                          style={{ flex: 1 }}
                          onClick={() => {
                            onLoadItem(item);
                            onClose();
                          }}
                        >
                          Load
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-icon"
                          title="Duplicate"
                          onClick={() => onDuplicateItem(item.id)}
                        >
                          <Copy size={12} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-icon"
                          title="Delete"
                          onClick={() => onDeleteItem(item.id)}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'templates' && (
            <div className="vault-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))' }}>
              {STARTER_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  className="tpl-card"
                  onClick={() => {
                    onApplyTemplate(tpl);
                    onClose();
                  }}
                >
                  <span className="tpl-tag">{tpl.tag}</span>
                  <div style={{ fontWeight: 800, fontSize: '0.94rem' }}>{tpl.name}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--soft)', fontWeight: 600 }}>
                    {tpl.state.stamp?.caption || 'Ready to customize'} ·{' '}
                    {tpl.state.stamp?.frame || 'stamp'}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="modal-foot">
          <span style={{ fontSize: '0.76rem', color: 'var(--soft)', fontWeight: 600 }}>
            Saved locally in your browser via localStorage.
          </span>
          <button type="button" className="btn" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
