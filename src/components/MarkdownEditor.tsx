/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useMemo } from 'react';
import { PromptComponentType, Template } from '../types';
import { Sparkles, Type, Bold, Italic, Code, List, HelpCircle, Save } from 'lucide-react';

interface MarkdownEditorProps {
  type: PromptComponentType;
  title: string;
  icon: React.ReactNode;
  value: string;
  onChange: (val: string) => void;
  templates: Template[];
  onUseTemplate: (template: Template) => void;
  onSaveAsTemplate: (name: string, content: string) => void;
  accentClass: string;
}

export function MarkdownEditor({
  type,
  title,
  icon,
  value,
  onChange,
  templates,
  onUseTemplate,
  onSaveAsTemplate,
  accentClass,
}: MarkdownEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [showTemplates, setShowTemplates] = React.useState(false);
  const [showSaveTplModal, setShowSaveTplModal] = React.useState(false);
  const [newTplName, setNewTplName] = React.useState('');

  // Auto-detect variables matching {{variable_name}}
  const detectedVariables = useMemo(() => {
    const regex = /\{\{([^}]+)\}\}/g;
    const matches: string[] = [];
    let match;
    while ((match = regex.exec(value)) !== null) {
      const varName = match[1].trim();
      if (!matches.includes(varName)) {
        matches.push(varName);
      }
    }
    return matches;
  }, [value]);

  const insertFormatting = (before: string, after: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selection = value.substring(start, end);
    const replacement = before + selection + after;

    const newValue = value.substring(0, start) + replacement + value.substring(end);
    onChange(newValue);

    // Reset cursor position
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + selection.length);
    }, 50);
  };

  const handleSaveTemplate = () => {
    if (!newTplName.trim()) return;
    onSaveAsTemplate(newTplName, value);
    setNewTplName('');
    setShowSaveTplModal(false);
  };

  const filteredTemplates = templates.filter((t) => t.component === type);

  return (
    <div
      id={`editor-section-${type}`}
      className={`bg-[#0E0E10] border border-[#1F1F23] rounded-lg p-5 relative border-l-4 ${accentClass} shadow-md flex flex-col gap-3 transition-all duration-300 hover:border-[#10b981]/55`}
    >
      {/* Editor Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2.5">
          <div className="text-slate-400">{icon}</div>
          <h3 className="font-headline-sm text-lg font-bold text-on-surface capitalize">
            {title}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {filteredTemplates.length > 0 && (
            <button
              onClick={() => setShowTemplates(!showTemplates)}
              className="text-on-surface-variant hover:text-primary transition-colors text-xs font-semibold flex items-center gap-1.5 px-2.5 py-1.5 bg-[#16161A] border border-[#1F1F23] rounded-lg cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              Use Template ({filteredTemplates.length})
            </button>
          )}
          {value.trim() && (
            <button
              onClick={() => {
                setNewTplName(`${title} - Custom ${new Date().toLocaleDateString()}`);
                setShowSaveTplModal(true);
              }}
              className="text-on-surface-variant hover:text-primary transition-colors text-xs font-semibold flex items-center gap-1.5 px-2.5 py-1.5 bg-[#16161A] border border-[#1F1F23] rounded-lg cursor-pointer"
              title="Save current content as template"
            >
              <Save className="w-3.5 h-3.5" />
              Save As Template
            </button>
          )}
        </div>
      </div>

      {/* Templates Dropdown menu */}
      {showTemplates && (
        <div className="bg-[#0E0E10] border border-[#1F1F23] rounded-lg p-3.5 space-y-2.5 animate-fadeIn max-h-60 overflow-y-auto custom-scrollbar">
          <div className="flex justify-between items-center pb-2 border-b border-[#1F1F23]">
            <span className="text-xs font-bold font-mono tracking-wider uppercase text-on-surface-variant">
              Select a {title} template
            </span>
            <button
              onClick={() => setShowTemplates(false)}
              className="text-xs text-rose-400 hover:underline cursor-pointer"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {filteredTemplates.map((tpl) => (
              <div
                key={tpl.id}
                onClick={() => {
                  onUseTemplate(tpl);
                  setShowTemplates(false);
                }}
                className="p-3 bg-[#0A0A0B] hover:bg-[#16161A] border border-[#1F1F23] rounded-lg cursor-pointer transition-colors group flex flex-col justify-between"
              >
                <div>
                  <div className="font-semibold text-sm text-primary group-hover:text-white transition-colors">
                    {tpl.name}
                  </div>
                  <p className="text-xs text-on-surface-variant mt-1 line-clamp-2 font-mono">
                    {tpl.content}
                  </p>
                </div>
                {tpl.variables.length > 0 && (
                  <div className="flex gap-1 flex-wrap mt-2">
                    {tpl.variables.map((v) => (
                      <span
                        key={v}
                        className="text-[10px] bg-violet-950/40 text-violet-300 px-1.5 py-0.5 rounded border border-violet-900"
                      >
                        {v}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Save Template Dialog inline */}
      {showSaveTplModal && (
        <div className="bg-[#0E0E10] border border-[#1F1F23] rounded-lg p-4 space-y-3 animate-fadeIn">
          <h4 className="text-sm font-semibold text-primary">Save as Template</h4>
          <div className="flex gap-2">
            <input
              type="text"
              value={newTplName}
              onChange={(e) => setNewTplName(e.target.value)}
              placeholder="Template name..."
              className="flex-1 bg-[#0A0A0B] border border-[#1F1F23] rounded px-3 py-1.5 text-sm text-white focus:outline-none focus:border-primary"
            />
            <button
              onClick={handleSaveTemplate}
              className="bg-primary hover:bg-opacity-90 text-on-primary text-xs font-semibold px-4 py-1.5 rounded transition-colors cursor-pointer"
            >
              Save
            </button>
            <button
              onClick={() => setShowSaveTplModal(false)}
              className="bg-[#1F1F23] hover:bg-[#222227] text-slate-300 text-xs font-semibold px-3 py-1.5 rounded transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Formatting Toolbar + Text Area */}
      <div className="editor-container border border-[#1F1F23] rounded bg-[#0A0A0B] transition-all duration-200 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center gap-1.5 px-3 py-2 border-b border-[#1F1F23] bg-[#0E0E10] text-on-surface-variant">
          <button
            onClick={() => insertFormatting('**', '**')}
            className="hover:text-on-surface p-1.5 rounded hover:bg-[#16161A] transition-colors cursor-pointer"
            title="Bold"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertFormatting('*', '*')}
            className="hover:text-on-surface p-1.5 rounded hover:bg-[#16161A] transition-colors cursor-pointer"
            title="Italic"
          >
            <Italic className="w-4 h-4" />
          </button>
          <div className="w-px h-4 bg-outline-variant/30 mx-1"></div>
          <button
            onClick={() => insertFormatting('`', '`')}
            className="hover:text-on-surface p-1.5 rounded hover:bg-[#16161A] transition-colors cursor-pointer"
            title="Code Inline"
          >
            <Code className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertFormatting('\n- ', '')}
            className="hover:text-on-surface p-1.5 rounded hover:bg-[#16161A] transition-colors cursor-pointer"
            title="List Bullet"
          >
            <List className="w-4 h-4" />
          </button>
          <div className="w-px h-4 bg-outline-variant/30 mx-1"></div>
          <button
            onClick={() => insertFormatting('{{', '}}')}
            className="hover:text-primary p-1.5 rounded hover:bg-[#16161A] text-violet-400 font-mono font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer"
            title="Inject Variable placeholder"
          >
            <span>{"{{"}</span>
            <span>{"}}"}</span>
          </button>
        </div>

        {/* Input */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent border-none text-on-surface font-mono text-sm p-4 min-h-[120px] focus:ring-0 focus:outline-none resize-y custom-scrollbar"
          placeholder={`Enter Markdown for ${title} here... Use {{variable_name}} to define placeholder parameters.`}
        />
      </div>

      {/* Variables Tag list */}
      <div className="flex gap-2 flex-wrap items-center">
        <span className="text-[11px] font-mono uppercase tracking-wider text-on-surface-variant">
          Detected variables:
        </span>
        {detectedVariables.length === 0 ? (
          <span className="text-xs text-slate-500 italic flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" /> No placeholders found. Type {"{{variable_name}}"} to add.
          </span>
        ) : (
          detectedVariables.map((v) => (
            <span
              key={v}
              className="font-mono text-xs text-violet-300 bg-violet-950/40 border border-violet-800 px-2 py-0.5 rounded cursor-pointer hover:bg-violet-900/30 transition-colors"
              title="Placeholder variable"
            >
              {"{{"}
              {v}
              {"}}"}
            </span>
          ))
        )}
      </div>
    </div>
  );
}
