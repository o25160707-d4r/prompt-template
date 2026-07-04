/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Project } from '../types';
import { Folder, Plus, Trash2, Edit2, Check, X } from 'lucide-react';

interface ProjectsViewProps {
  projects: Project[];
  onSaveProject: (project: Project) => void;
  onDeleteProject: (id: string) => void;
}

export function ProjectsView({ projects, onSaveProject, onDeleteProject }: ProjectsViewProps) {
  const [showAddForm, setShowAddForm] = React.useState(false);
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [color, setColor] = React.useState('#3B82F6');
  const [editingId, setEditingId] = React.useState<string | null>(null);

  const colorsList = [
    '#3B82F6', // Blue
    '#8B5CF6', // Purple
    '#EC4899', // Pink
    '#10B981', // Green
    '#F59E0B', // Amber
    '#EF4444', // Red
    '#06B6D4', // Cyan
    '#14B8A6', // Teal
  ];

  const handleSave = () => {
    if (!name.trim()) return;

    const proj: Project = {
      id: editingId || `proj-${Date.now()}`,
      name,
      description,
      color,
      createdAt: new Date().toISOString(),
    };

    onSaveProject(proj);
    resetForm();
  };

  const startEdit = (proj: Project) => {
    setEditingId(proj.id);
    setName(proj.name);
    setDescription(proj.description || '');
    setColor(proj.color);
    setShowAddForm(true);
  };

  const resetForm = () => {
    setName('');
    setDescription('');
    setColor('#3B82F6');
    setEditingId(null);
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-headline-md text-2xl font-bold text-on-surface">Projects Management</h2>
          <p className="text-sm text-on-surface-variant">
            Categorize your prompts into dedicated logical work projects.
          </p>
        </div>
        {!showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-primary hover:bg-opacity-90 text-on-primary px-4 py-2 rounded-lg font-semibold text-sm flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" /> New Project
          </button>
        )}
      </div>

      {/* Add / Edit Form */}
      {showAddForm && (
        <div className="bg-[#0E0E10] border border-[#1F1F23] p-5 rounded-xl space-y-4 shadow-xl">
          <div className="flex justify-between items-center border-b border-[#1F1F23] pb-2">
            <h3 className="text-sm font-bold text-primary flex items-center gap-1.5 uppercase tracking-wider font-mono">
              <Folder className="w-4 h-4" />
              {editingId ? 'Edit Project Config' : 'Create Logical Project'}
            </h3>
            <button onClick={resetForm} className="text-on-surface-variant hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1.5 md:col-span-1">
              <label className="text-[11px] font-bold font-mono text-on-surface-variant uppercase">
                Project Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Chatbot API Integration..."
                className="bg-[#0A0A0B] border border-[#1F1F23] rounded-lg px-3.5 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label className="text-[11px] font-bold font-mono text-on-surface-variant uppercase">
                Description / Purpose
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Dynamic LLM templates for system classifications..."
                className="bg-[#0A0A0B] border border-[#1F1F23] rounded-lg px-3.5 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Color selectors */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold font-mono text-on-surface-variant uppercase">
              Accent Color Node
            </label>
            <div className="flex gap-2 flex-wrap">
              {colorsList.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className="w-8 h-8 rounded-full border-2 transition-all flex items-center justify-center cursor-pointer"
                  style={{
                    backgroundColor: c,
                    borderColor: color === c ? '#ffffff' : 'transparent',
                    boxShadow: color === c ? '0 0 10px rgba(255,255,255,0.4)' : 'none',
                  }}
                >
                  {color === c && <Check className="w-4 h-4 text-white drop-shadow" />}
                </button>
              ))}
            </div>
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
              {editingId ? 'Save Changes' : 'Launch Project'}
            </button>
          </div>
        </div>
      )}

      {/* Grid of existing Projects */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((proj) => (
          <div
            key={proj.id}
            className="bg-[#0E0E10] border border-[#1F1F23] rounded-xl p-5 relative overflow-hidden flex flex-col justify-between hover:border-[#10b981]/55 transition-colors"
          >
            {/* Color Accent Pill */}
            <div
              className="absolute left-0 top-0 h-full w-1.5"
              style={{ backgroundColor: proj.color }}
            ></div>

            <div className="space-y-2">
              <div className="flex justify-between items-start">
                <h3 className="font-bold text-base text-on-surface flex items-center gap-2">
                  <Folder className="w-4 h-4" style={{ color: proj.color }} />
                  {proj.name}
                </h3>
              </div>
              <p className="text-xs text-on-surface-variant font-mono">
                {proj.description || 'No descriptive context provided.'}
              </p>
            </div>

            <div className="flex justify-between items-center mt-5 pt-3 border-t border-[#1F1F23]">
              <span className="text-[10px] font-mono text-slate-500">
                Created: {new Date(proj.createdAt).toLocaleDateString()}
              </span>

              <div className="flex gap-1.5">
                <button
                  onClick={() => startEdit(proj)}
                  className="p-1.5 rounded hover:bg-[#16161A] text-on-surface-variant hover:text-white transition-colors cursor-pointer"
                  title="Edit"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDeleteProject(proj.id)}
                  className="p-1.5 rounded hover:bg-rose-950/30 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
