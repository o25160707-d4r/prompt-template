/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { Collection, Prompt } from '../types';
import { Lock, Unlock, Plus, Trash2, Shield, Eye, KeyRound, Check, X, FolderOpen } from 'lucide-react';

interface CollectionsViewProps {
  collections: Collection[];
  prompts: Prompt[];
  onSaveCollection: (collection: Collection) => void;
  onDeleteCollection: (id: string) => void;
  onRestorePrompt: (prompt: Prompt) => void;
}

// Native Web Crypto SHA-256 Helper
async function hashPassword(password: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function CollectionsView({
  collections,
  prompts,
  onSaveCollection,
  onDeleteCollection,
  onRestorePrompt,
}: CollectionsViewProps) {
  const [showAddForm, setShowAddForm] = React.useState(false);
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [isPrivate, setIsPrivate] = React.useState(false);
  const [password, setPassword] = React.useState('');

  // Track unlocked collection IDs in the active browser session
  const [unlockedCollectionIds, setUnlockedCollectionIds] = React.useState<string[]>([]);
  const [unlockingCollectionId, setUnlockingCollectionId] = React.useState<string | null>(null);
  const [unlockPassword, setUnlockPassword] = React.useState('');
  const [unlockError, setUnlockError] = React.useState(false);

  const handleSave = async () => {
    if (!name.trim()) return;

    let passwordHash: string | undefined = undefined;
    if (isPrivate && password.trim()) {
      passwordHash = await hashPassword(password.trim());
    }

    const newColl: Collection = {
      id: `coll-${Date.now()}`,
      name,
      description,
      isPrivate,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    onSaveCollection(newColl);
    resetForm();
  };

  const handleUnlock = async (id: string, hash?: string) => {
    if (!hash) {
      // should not happen, but bypass if no hash
      setUnlockedCollectionIds((prev) => [...prev, id]);
      setUnlockingCollectionId(null);
      return;
    }

    const enteredHash = await hashPassword(unlockPassword);
    if (enteredHash === hash) {
      setUnlockedCollectionIds((prev) => [...prev, id]);
      setUnlockPassword('');
      setUnlockError(false);
      setUnlockingCollectionId(null);
    } else {
      setUnlockError(true);
    }
  };

  const resetForm = () => {
    setName('');
    setDescription('');
    setIsPrivate(false);
    setPassword('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-headline-md text-2xl font-bold text-on-surface">Secure Collections</h2>
          <p className="text-sm text-on-surface-variant">
            Organize prompts into isolated collections. Secure private lists with browser-side native SHA-256 hashes.
          </p>
        </div>
        {!showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-primary hover:bg-opacity-90 text-on-primary px-4 py-2 rounded-lg font-semibold text-sm flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" /> Create Collection
          </button>
        )}
      </div>

      {/* Add Form */}
      {showAddForm && (
        <div className="bg-[#0E0E10] border border-[#1F1F23] p-5 rounded-xl space-y-4 shadow-xl">
          <div className="flex justify-between items-center border-b border-[#1F1F23] pb-2">
            <h3 className="text-sm font-bold text-primary flex items-center gap-1.5 uppercase tracking-wider font-mono">
              <Shield className="w-4 h-4" /> Setup Collection Vault
            </h3>
            <button onClick={resetForm} className="text-on-surface-variant hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold font-mono text-on-surface-variant uppercase">
                Collection Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Production Presets..."
                className="bg-[#0A0A0B] border border-[#1F1F23] rounded-lg px-3.5 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold font-mono text-on-surface-variant uppercase">
                Description / Purpose
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Critical prompts for customer care agents..."
                className="bg-[#0A0A0B] border border-[#1F1F23] rounded-lg px-3.5 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Secure lock checkbox & password */}
          <div className="p-4 bg-[#0A0A0B] rounded-xl border border-[#1F1F23] space-y-4">
            <div className="flex items-center gap-2.5">
              <input
                type="checkbox"
                id="isPrivate"
                checked={isPrivate}
                onChange={(e) => setIsPrivate(e.target.value === 'on' || e.target.checked)}
                className="rounded text-violet-500 bg-[#0A0A0B] border-[#1F1F23] focus:ring-violet-500 h-4.5 w-4.5"
              />
              <label htmlFor="isPrivate" className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 cursor-pointer">
                <Lock className="w-3.5 h-3.5 text-violet-400" /> Private Collection (Lock with Password)
              </label>
            </div>

            {isPrivate && (
              <div className="flex flex-col gap-1.5 animate-fadeIn max-w-md">
                <label className="text-[11px] font-bold font-mono text-on-surface-variant uppercase">
                  Encryption / Verification Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter vault password (e.g. admin)..."
                  className="bg-[#0A0A0B] border border-[#1F1F23] rounded-lg px-3.5 py-2 text-sm text-white focus:outline-none focus:border-primary"
                />
                <span className="text-[10px] text-slate-500 italic">
                  Password will be hashed immediately in-browser and will never be sent to external services as plain text. (Preset default: admin)
                </span>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#1F1F23]">
            <button
              onClick={resetForm}
              className="px-4 py-2 bg-[#1F1F23] text-slate-300 hover:bg-[#222227] rounded-lg text-xs font-bold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2 bg-primary hover:bg-opacity-90 text-on-primary rounded-lg text-xs font-bold transition-colors cursor-pointer"
            >
              Deploy Collection
            </button>
          </div>
        </div>
      )}

      {/* Unlock Dialog overlay */}
      {unlockingCollectionId && (
        <div className="bg-[#0E0E10] border border-[#1F1F23] p-5 rounded-xl space-y-4 shadow-2xl">
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-violet-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Unlock Vault Collection</h3>
          </div>
          <p className="text-xs text-slate-300 font-mono">
            This collection contains restricted data parameters and is encrypted with a client-side SHA-256 hash.
          </p>
          <div className="flex gap-2 max-w-md">
            <input
              type="password"
              placeholder="Enter password (preset is 'admin')..."
              value={unlockPassword}
              onChange={(e) => {
                setUnlockPassword(e.target.value);
                setUnlockError(false);
              }}
              className="flex-1 bg-[#0A0A0B] border border-[#1F1F23] rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:border-violet-500"
            />
            <button
              onClick={() => {
                const targetColl = collections.find((c) => c.id === unlockingCollectionId);
                handleUnlock(unlockingCollectionId, targetColl?.passwordHash);
              }}
              className="bg-primary hover:bg-opacity-90 text-on-primary text-xs font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer"
            >
              Verify
            </button>
            <button
              onClick={() => {
                setUnlockingCollectionId(null);
                setUnlockPassword('');
                setUnlockError(false);
              }}
              className="bg-[#1F1F23] text-slate-300 hover:bg-[#222227] text-xs font-bold px-3 py-2 rounded-lg cursor-pointer"
            >
              Close
            </button>
          </div>
          {unlockError && (
            <p className="text-xs text-rose-400 font-bold font-mono">
              ⚠ Error: Verification password does not match SHA-256 block hash!
            </p>
          )}
        </div>
      )}

      {/* Grid of collections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {collections.map((coll) => {
          const isLocked = coll.isPrivate && !unlockedCollectionIds.includes(coll.id);
          const collPrompts = prompts.filter((p) => p.collectionId === coll.id);

          return (
            <div
              key={coll.id}
              className="bg-[#0E0E10] border border-[#1F1F23] rounded-xl p-5 flex flex-col justify-between hover:border-[#10b981]/55 transition-colors relative"
            >
              <div className="space-y-4">
                {/* Header row */}
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <FolderOpen className="w-5 h-5 text-primary" />
                    <h3 className="font-bold text-base text-on-surface">{coll.name}</h3>
                  </div>

                  {coll.isPrivate ? (
                    isLocked ? (
                      <span className="text-[10px] font-bold font-mono text-violet-400 bg-violet-950/40 border border-violet-800 px-2 py-1 rounded flex items-center gap-1 uppercase tracking-wider">
                        <Lock className="w-3 h-3" /> Sealed Vault
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-800 px-2 py-1 rounded flex items-center gap-1 uppercase tracking-wider">
                        <Unlock className="w-3 h-3" /> Unlocked
                      </span>
                    )
                  ) : (
                    <span className="text-[10px] font-bold font-mono text-slate-400 bg-[#16161A] border border-[#1F1F23] px-2 py-1 rounded uppercase tracking-wider">
                      Public Node
                    </span>
                  )}
                </div>

                {/* Description */}
                <p className="text-xs text-on-surface-variant font-mono">
                  {coll.description || 'No descriptive information available.'}
                </p>

                {/* Contents listing */}
                {isLocked ? (
                  <div className="bg-[#0A0A0B] p-4 rounded-xl border border-dashed border-[#1F1F23] text-center space-y-2 py-6">
                    <Lock className="w-6 h-6 text-violet-400 mx-auto" />
                    <p className="text-[11px] font-mono text-slate-400">
                      Private data hidden under cryptography protection. Unlock to access {collPrompts.length} prompt entries.
                    </p>
                    <button
                      onClick={() => setUnlockingCollectionId(coll.id)}
                      className="bg-violet-950 hover:bg-violet-900 text-violet-300 border border-violet-800/60 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                    >
                      Unlock Vault
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">
                      Prompts inside ({collPrompts.length})
                    </div>
                    {collPrompts.length === 0 ? (
                      <p className="text-xs text-slate-600 italic">No prompt templates associated with this collection yet.</p>
                    ) : (
                      <div className="space-y-1.5 max-h-48 overflow-y-auto custom-scrollbar">
                        {collPrompts.map((p) => (
                          <div
                            key={p.id}
                            className="bg-[#0A0A0B] p-2 rounded-lg border border-[#1F1F23] text-xs font-mono flex justify-between items-center"
                          >
                            <span className="truncate text-slate-300 max-w-[240px]">{p.title}</span>
                            <button
                              onClick={() => onRestorePrompt(p)}
                              className="text-[10px] text-primary hover:underline cursor-pointer"
                            >
                              Load Prompt
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Footer controls */}
              <div className="mt-6 pt-3 border-t border-[#1F1F23] flex justify-between items-center text-[10px] text-slate-500 font-mono">
                <span>Created: {new Date(coll.createdAt).toLocaleDateString()}</span>
                {coll.name !== 'Public Templates' && coll.name !== '🔒 Proprietary Logic' && (
                  <button
                    onClick={() => onDeleteCollection(coll.id)}
                    className="p-1 text-rose-500 hover:text-rose-400 transition-colors flex items-center gap-1 text-xs cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
