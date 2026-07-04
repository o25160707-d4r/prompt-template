/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Prompt, Template, Project, Collection } from '../types';
import { LayoutDashboard, Edit, Sparkles, Folder, Lock, ArrowRight, Layers, Sliders } from 'lucide-react';

interface DashboardViewProps {
  prompts: Prompt[];
  templates: Template[];
  projects: Project[];
  collections: Collection[];
  onNavigate: (view: 'builder' | 'templates' | 'history' | 'projects' | 'collections' | 'settings') => void;
}

export function DashboardView({
  prompts,
  templates,
  projects,
  collections,
  onNavigate,
}: DashboardViewProps) {
  const customTemplates = templates.filter((t) => !t.isPreset);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#0E0E10] via-[#16161A] to-[#0E0E10] border border-[#1F1F23] p-6 rounded-2xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1 z-10">
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            Welcome to <span className="text-primary font-mono">PromptArchitect</span>
          </h2>
          <p className="text-xs text-on-surface-variant font-mono max-w-xl">
            Design production-grade prompts using the structured 5-component paradigm. Package variables, secure collections locally, and export prompts instantly.
          </p>
        </div>
        <button
          onClick={() => onNavigate('builder')}
          className="bg-primary hover:bg-opacity-90 text-on-primary text-xs font-bold px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 shrink-0 z-10 cursor-pointer"
        >
          <Edit className="w-3.5 h-3.5" /> Start Designing Prompts
        </button>
      </div>

      {/* Grid: Stat Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0E0E10] border border-[#1F1F23] p-5 rounded-xl flex items-center justify-between hover:border-[#10b981]/55 transition-colors">
          <div className="space-y-1">
            <span className="text-[10px] font-bold font-mono text-slate-500 uppercase tracking-wider">
              Total Prompts
            </span>
            <div className="text-2xl font-bold text-white font-mono">{prompts.length}</div>
          </div>
          <Layers className="w-8 h-8 text-blue-400 stroke-[1.5]" />
        </div>

        <div className="bg-[#0E0E10] border border-[#1F1F23] p-5 rounded-xl flex items-center justify-between hover:border-[#10b981]/55 transition-colors">
          <div className="space-y-1">
            <span className="text-[10px] font-bold font-mono text-slate-500 uppercase tracking-wider">
              Templates Saved
            </span>
            <div className="text-2xl font-bold text-white font-mono">{templates.length}</div>
          </div>
          <Sparkles className="w-8 h-8 text-violet-400 stroke-[1.5]" />
        </div>

        <div className="bg-[#0E0E10] border border-[#1F1F23] p-5 rounded-xl flex items-center justify-between hover:border-[#10b981]/55 transition-colors">
          <div className="space-y-1">
            <span className="text-[10px] font-bold font-mono text-slate-500 uppercase tracking-wider">
              Logical Projects
            </span>
            <div className="text-2xl font-bold text-white font-mono">{projects.length}</div>
          </div>
          <Folder className="w-8 h-8 text-emerald-400 stroke-[1.5]" />
        </div>

        <div className="bg-[#0E0E10] border border-[#1F1F23] p-5 rounded-xl flex items-center justify-between hover:border-[#10b981]/55 transition-colors">
          <div className="space-y-1">
            <span className="text-[10px] font-bold font-mono text-slate-500 uppercase tracking-wider">
              Vaults Created
            </span>
            <div className="text-2xl font-bold text-white font-mono">
              {collections.filter((c) => c.isPrivate).length}
            </div>
          </div>
          <Lock className="w-8 h-8 text-amber-400 stroke-[1.5]" />
        </div>
      </div>

      {/* Structured Prompt Builder Flow description (The 5 Components) */}
      <div className="bg-[#0E0E10] border border-[#1F1F23] p-6 rounded-2xl space-y-4">
        <div className="border-b border-[#1F1F23] pb-3">
          <h3 className="text-sm font-bold text-primary font-mono uppercase tracking-wider flex items-center gap-2">
            <Sliders className="w-4 h-4 text-primary" /> The 5-Component Prompt Specification
          </h3>
          <p className="text-xs text-on-surface-variant font-mono mt-1">
            Ensure complete task alignment for complex language agents using our rigorous blueprint approach:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-[#0A0A0B] p-4 rounded-xl border border-l-4 border-l-[#64748b] border-[#1F1F23] space-y-1">
            <div className="text-xs font-bold text-white font-mono">1. Context</div>
            <p className="text-[11px] text-slate-400">Establish background, environment, and AI persona behavior bounds.</p>
          </div>

          <div className="bg-[#0A0A0B] p-4 rounded-xl border border-l-4 border-l-[#3b82f6] border-[#1F1F23] space-y-1">
            <div className="text-xs font-bold text-blue-400 font-mono">2. Objective</div>
            <p className="text-[11px] text-slate-400">Describe precise technical goal or primary task execution output.</p>
          </div>

          <div className="bg-[#0A0A0B] p-4 rounded-xl border border-l-4 border-l-[#8b5cf6] border-[#1F1F23] space-y-1">
            <div className="text-xs font-bold text-violet-400 font-mono">3. Instructions</div>
            <p className="text-[11px] text-slate-400">Layout incremental execution logic steps and code pathways.</p>
          </div>

          <div className="bg-[#0A0A0B] p-4 rounded-xl border border-l-4 border-l-[#f59e0b] border-[#1F1F23] space-y-1">
            <div className="text-xs font-bold text-amber-400 font-mono">4. Constraints</div>
            <p className="text-[11px] text-slate-400">Enforce bounds such as memory, security, or strict dependency lists.</p>
          </div>

          <div className="bg-[#0A0A0B] p-4 rounded-xl border border-l-4 border-l-[#10b981] border-[#1F1F23] space-y-1">
            <div className="text-xs font-bold text-emerald-400 font-mono">5. Output Format</div>
            <p className="text-[11px] text-slate-400">Specify expected payload schema, formatting style, or files structure.</p>
          </div>
        </div>
      </div>

      {/* Quick Actions Router */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          onClick={() => onNavigate('templates')}
          className="bg-[#0E0E10] hover:bg-[#16161A] border border-[#1F1F23] hover:border-[#10b981]/55 p-5 rounded-xl cursor-pointer transition-colors group flex justify-between items-center"
        >
          <div className="space-y-1">
            <h4 className="font-bold text-sm text-white group-hover:text-primary transition-colors flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-violet-400" /> Explore Template Library
            </h4>
            <p className="text-xs text-on-surface-variant font-mono">
              Leverage preset boilerplate components with customizable placeholder parameters.
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-primary group-hover:translate-x-1 transition-all" />
        </div>

        <div
          onClick={() => onNavigate('collections')}
          className="bg-[#0E0E10] hover:bg-[#16161A] border border-[#1F1F23] hover:border-[#10b981]/55 p-5 rounded-xl cursor-pointer transition-colors group flex justify-between items-center"
        >
          <div className="space-y-1">
            <h4 className="font-bold text-sm text-white group-hover:text-primary transition-colors flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-amber-400" /> Secure Storage Vaults
            </h4>
            <p className="text-xs text-on-surface-variant font-mono">
              Control access to sensitive corporate prompts using password-protected collections.
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-primary group-hover:translate-x-1 transition-all" />
        </div>
      </div>
    </div>
  );
}
