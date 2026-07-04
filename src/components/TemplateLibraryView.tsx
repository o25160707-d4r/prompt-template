/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { Template, PromptComponentType } from '../types';
import { Search, Sparkles, Plus, Trash2, Edit, Save, X, Eye } from 'lucide-react';

interface TemplateLibraryViewProps {
  templates: Template[];
  onSaveTemplate: (template: Template) => void;
  onDeleteTemplate: (id: string) => void;
}

export function TemplateLibraryView({
  templates,
  onSaveTemplate,
  onDeleteTemplate,
}: TemplateLibraryViewProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [activeTab, setActiveTab] = React.useState<'all' | PromptComponentType>('all');
  const [editingTemplate, setEditingTemplate] = React.useState<Template | null>(null);
  const [showAddModal, setShowAddModal] = React.useState(false);

  // Form states
  const [name, setName] = React.useState('');
  const [component, setComponent] = React.useState<PromptComponentType>(PromptComponentType.CONTEXT);
  const [content, setContent] = React.useState('');

  const filteredTemplates = useMemo(() => {
    return templates.filter((tpl) => {
      const matchesSearch =
        tpl.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tpl.content.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesTab = activeTab === 'all' || tpl.component === activeTab;
      return matchesSearch && matchesTab;
    });
  }, [templates, searchTerm, activeTab]);

  const handleCreate = () => {
    if (!name.trim() || !content.trim()) return;

    // Detect variables automatically
    const regex = /\{\{([^}]+)\}\}/g;
    const vars: string[] = [];
    let match;
    while ((match = regex.exec(content)) !== null) {
      const v = match[1].trim();
      if (!vars.includes(v)) vars.push(v);
    }

    const newTpl: Template = {
      id: `tpl-${Date.now()}`,
      component,
      name,
      content,
      variables: vars,
      isPreset: false,
      createdAt: new Date().toISOString(),
    };

    onSaveTemplate(newTpl);
    resetForm();
  };

  const handleUpdate = () => {
    if (!editingTemplate || !name.trim() || !content.trim()) return;

    // Detect variables automatically
    const regex = /\{\{([^}]+)\}\}/g;
    const vars: string[] = [];
    let match;
    while ((match = regex.exec(content)) !== null) {
      const v = match[1].trim();
      if (!vars.includes(v)) vars.push(v);
    }

    const updated: Template = {
      ...editingTemplate,
      name,
      component,
      content,
      variables: vars,
    };

    onSaveTemplate(updated);
    resetForm();
  };

  const resetForm = () => {
    setName('');
    setContent('');
    setComponent(PromptComponentType.CONTEXT);
    setEditingTemplate(null);
    setShowAddModal(false);
  };

  const startEdit = (tpl: Template) => {
    setEditingTemplate(tpl);
    setName(tpl.name);
    setComponent(tpl.component);
    setContent(tpl.content);
    setShowAddModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Title Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="font-headline-md text-2xl font-bold text-on-surface">Template Library</h2>
          <p className="text-sm text-on-surface-variant">
            Manage reusable templates with dynamic variables for each of the 5 prompt components.
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowAddModal(true);
          }}
          className="bg-primary hover:bg-opacity-90 text-on-primary px-4 py-2 rounded-lg font-semibold text-sm flex items-center gap-2 transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" /> Add Custom Template
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 bg-[#0E0E10] p-4 rounded-xl border border-[#1F1F23]">
        {/* Tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 md:pb-0 custom-scrollbar">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-colors uppercase whitespace-nowrap cursor-pointer ${
              activeTab === 'all'
                ? 'bg-primary text-on-primary'
                : 'bg-[#0A0A0B] text-on-surface-variant hover:bg-[#1F1F23]'
            }`}
          >
            All
          </button>
          {Object.values(PromptComponentType).map((type) => (
            <button
              key={type}
              onClick={() => setActiveTab(type)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-colors uppercase whitespace-nowrap cursor-pointer ${
                activeTab === type
                  ? 'bg-primary text-on-primary'
                  : 'bg-[#0A0A0B] text-on-surface-variant hover:bg-[#1F1F23]'
              }`}
            >
              {type.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-on-surface-variant" />
          <input
            type="text"
            placeholder="Search templates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#0A0A0B] border border-[#1F1F23] rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Templates Add/Edit Modal Inline */}
      {showAddModal && (
        <div className="bg-[#0E0E10] border border-[#1F1F23] rounded-xl p-5 space-y-4 shadow-xl">
          <div className="flex justify-between items-center pb-2 border-b border-[#1F1F23]">
            <h3 className="text-base font-bold text-primary flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              {editingTemplate ? 'Edit Template' : 'Create Custom Template'}
            </h3>
            <button onClick={resetForm} className="text-on-surface-variant hover:text-white cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-on-surface-variant uppercase">
                Template Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Senior Software Architect Persona..."
                className="bg-[#0A0A0B] border border-[#1F1F23] rounded-lg px-3.5 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-primary"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-on-surface-variant uppercase">
                Target Prompt Component
              </label>
              <select
                value={component}
                onChange={(e) => setComponent(e.target.value as PromptComponentType)}
                className="bg-[#0A0A0B] border border-[#1F1F23] rounded-lg px-3.5 py-2 text-sm text-white focus:outline-none focus:border-primary"
              >
                {Object.values(PromptComponentType).map((type) => (
                  <option key={type} value={type}>
                    {type.toUpperCase().replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-on-surface-variant uppercase flex justify-between">
              <span>Template Body (Markdown supported)</span>
              <span className="text-violet-400 font-normal normal-case">
                Tip: Type {"{{variable}}"} to add custom user placeholder bindings!
              </span>
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Type template body. e.g. You are a senior specialist with {{years}} years of experience in {{domain}}..."
              className="bg-[#0A0A0B] border border-[#1F1F23] rounded-lg p-3.5 text-sm text-white font-mono placeholder-slate-600 h-36 focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-[#1F1F23]">
            <button
              onClick={resetForm}
              className="px-4 py-2 bg-[#1F1F23] text-slate-300 hover:bg-[#222227] border border-[#1F1F23] rounded-lg text-sm font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={editingTemplate ? handleUpdate : handleCreate}
              className="px-5 py-2 bg-primary hover:bg-opacity-90 text-on-primary rounded-lg text-sm font-semibold transition-colors cursor-pointer"
            >
              {editingTemplate ? 'Update Template' : 'Create Template'}
            </button>
          </div>
        </div>
      )}

      {/* Grid of Templates */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredTemplates.length === 0 ? (
          <div className="col-span-full py-12 text-center text-on-surface-variant/50 flex flex-col items-center justify-center space-y-2">
            <Search className="w-10 h-10 stroke-[1.2]" />
            <p className="text-sm font-mono">No templates found matching your filter criteria.</p>
          </div>
        ) : (
          filteredTemplates.map((tpl) => {
            // Pick vertical indicator color based on template component type
            let borderColor = 'border-l-[#64748b]';
            if (tpl.component === PromptComponentType.OBJECTIVE) borderColor = 'border-l-[#3b82f6]';
            if (tpl.component === PromptComponentType.INSTRUCTIONS) borderColor = 'border-l-[#8b5cf6]';
            if (tpl.component === PromptComponentType.CONSTRAINTS) borderColor = 'border-l-[#f59e0b]';
            if (tpl.component === PromptComponentType.OUTPUT_FORMAT) borderColor = 'border-l-[#10b981]';

            return (
              <div
                key={tpl.id}
                className={`bg-[#0E0E10] border border-[#1F1F23] border-l-4 ${borderColor} rounded-xl p-5 shadow-md flex flex-col justify-between hover:border-[#10b981]/55 transition-all group`}
              >
                <div className="space-y-3">
                  {/* Top line metadata */}
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold font-mono text-on-surface-variant bg-[#0A0A0B] px-2.5 py-1 rounded-full uppercase tracking-wider border border-[#1F1F23]">
                      {tpl.component.replace('_', ' ')}
                    </span>
                    {tpl.isPreset ? (
                      <span className="text-[9px] font-bold text-violet-400 font-mono tracking-wider bg-violet-950/40 px-2 py-0.5 rounded uppercase border border-violet-900">
                        Preset Gợi Ý
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold text-emerald-400 font-mono tracking-wider bg-emerald-950/40 px-2 py-0.5 rounded uppercase border border-emerald-900">
                        Custom User
                      </span>
                    )}
                  </div>

                  {/* Header Title */}
                  <div>
                    <h4 className="font-bold text-base text-on-surface group-hover:text-primary transition-colors">
                      {tpl.name}
                    </h4>
                  </div>

                  {/* Snippet body */}
                  <div className="bg-[#0A0A0B] border border-[#1F1F23] p-3 rounded-lg text-xs font-mono text-slate-400 line-clamp-4 whitespace-pre-wrap">
                    {tpl.content}
                  </div>
                </div>

                {/* Variables tag and bottom controls */}
                <div className="mt-4 pt-3 border-t border-[#1F1F23] flex justify-between items-center gap-2">
                  <div className="flex gap-1 flex-wrap flex-1">
                    {tpl.variables.length > 0 ? (
                      tpl.variables.map((v) => (
                        <span
                          key={v}
                          className="text-[10px] font-mono text-violet-300 bg-violet-950/20 border border-violet-900/50 px-1.5 py-0.5 rounded"
                        >
                          {v}
                        </span>
                      ))
                    ) : (
                      <span className="text-[10px] text-slate-600 italic">No variables</span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => startEdit(tpl)}
                      className="p-1.5 rounded hover:bg-[#1F1F23] text-on-surface-variant hover:text-white transition-colors cursor-pointer"
                      title="Edit Template"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    {!tpl.isPreset && (
                      <button
                        onClick={() => onDeleteTemplate(tpl.id)}
                        className="p-1.5 rounded hover:bg-rose-950/20 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                        title="Delete Template"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
