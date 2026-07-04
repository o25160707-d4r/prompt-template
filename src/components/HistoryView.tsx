/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { Prompt, Project, SendLog } from '../types';
import { Search, Calendar, Folder, Tag, RefreshCw, Send, CheckCircle, XCircle, ChevronRight, Eye } from 'lucide-react';

interface HistoryViewProps {
  prompts: Prompt[];
  projects: Project[];
  sendLogs: SendLog[];
  onRestorePrompt: (prompt: Prompt) => void;
  onDeletePrompt: (id: string) => void;
}

export function HistoryView({
  prompts,
  projects,
  sendLogs,
  onRestorePrompt,
  onDeletePrompt,
}: HistoryViewProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedProjectId, setSelectedProjectId] = React.useState<string>('all');
  const [selectedTag, setSelectedTag] = React.useState<string>('all');
  const [selectedTopic, setSelectedTopic] = React.useState<string>('all');
  const [viewingPrompt, setViewingPrompt] = React.useState<Prompt | null>(null);

  // 1. Gather all tags and topics from existing prompts for filters
  const allTags = useMemo(() => {
    const set = new Set<string>();
    prompts.forEach((p) => p.tags.forEach((t) => set.add(t)));
    return Array.from(set);
  }, [prompts]);

  const allTopics = useMemo(() => {
    const set = new Set<string>();
    prompts.forEach((p) => {
      if (p.topic) set.add(p.topic);
    });
    return Array.from(set);
  }, [prompts]);

  // 2. Filter prompts
  const filteredPrompts = useMemo(() => {
    return prompts.filter((p) => {
      const matchesSearch =
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.context.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.objective.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesProject = selectedProjectId === 'all' || p.projectId === selectedProjectId;
      const matchesTag = selectedTag === 'all' || p.tags.includes(selectedTag);
      const matchesTopic = selectedTopic === 'all' || p.topic === selectedTopic;

      return matchesSearch && matchesProject && matchesTag && matchesTopic;
    });
  }, [prompts, searchTerm, selectedProjectId, selectedTag, selectedTopic]);

  const projectMap = useMemo(() => {
    const map = new Map<string, Project>();
    projects.forEach((proj) => map.set(proj.id, proj));
    return map;
  }, [projects]);

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div>
        <h2 className="font-headline-md text-2xl font-bold text-on-surface">Prompt History & Filters</h2>
        <p className="text-sm text-on-surface-variant">
          Track historical prompt saves, dynamic variables, and filter logs by date, project, tags, and topics.
        </p>
      </div>

      {/* Grid: Left Filters, Right Main content list */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Filter Controls Sidebar Panel */}
        <div className="space-y-4 bg-[#0E0E10] p-5 rounded-xl border border-[#1F1F23] lg:col-span-1">
          <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-primary border-b border-[#1F1F23] pb-2 flex items-center gap-2">
            <Folder className="w-4 h-4" /> Filters Panel
          </h3>

          {/* Project Filter */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-on-surface-variant uppercase flex items-center gap-1.5">
              Project Category
            </label>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="w-full bg-[#0A0A0B] border border-[#1F1F23] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary"
            >
              <option value="all">All Projects</option>
              {projects.map((proj) => (
                <option key={proj.id} value={proj.id}>
                  {proj.name}
                </option>
              ))}
            </select>
          </div>

          {/* Tag Filter */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-on-surface-variant uppercase flex items-center gap-1.5">
              Tag Accent
            </label>
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="w-full bg-[#0A0A0B] border border-[#1F1F23] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary"
            >
              <option value="all">All Tags</option>
              {allTags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </div>

          {/* Topic Filter */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-on-surface-variant uppercase flex items-center gap-1.5">
              Topic / Theme
            </label>
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="w-full bg-[#0A0A0B] border border-[#1F1F23] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary"
            >
              <option value="all">All Topics</option>
              {allTopics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </div>

          {/* Quick reset */}
          <button
            onClick={() => {
              setSelectedProjectId('all');
              setSelectedTag('all');
              setSelectedTopic('all');
              setSearchTerm('');
            }}
            className="w-full mt-2 bg-[#1F1F23] hover:bg-[#222227] text-slate-300 text-xs font-bold py-2 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            Clear Filter Inputs
          </button>
        </div>

        {/* Prompts list column (3 spans) */}
        <div className="lg:col-span-3 space-y-4">
          {/* Search box on top of list */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-on-surface-variant" />
            <input
              type="text"
              placeholder="Search historical saved prompts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#0E0E10] border border-[#1F1F23] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
            />
          </div>

          {/* Active Detail Overlay popup in grid if present */}
          {viewingPrompt && (
            <div className="bg-[#0E0E10] border border-[#1F1F23] p-5 rounded-xl space-y-4 animate-fadeIn relative">
              <div className="flex justify-between items-start border-b border-[#1F1F23] pb-3">
                <div>
                  <span className="text-[10px] font-mono font-bold text-violet-400 uppercase tracking-wider">
                    Detailed View
                  </span>
                  <h3 className="text-lg font-bold text-white mt-0.5">{viewingPrompt.title}</h3>
                </div>
                <button
                  onClick={() => setViewingPrompt(null)}
                  className="text-xs text-rose-400 hover:underline cursor-pointer"
                >
                  Close Viewer
                </button>
              </div>

              {/* 5 columns of text */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#0A0A0B] p-3 rounded border border-[#1F1F23]">
                  <h4 className="text-xs font-bold text-slate-400 uppercase font-mono">1. Context</h4>
                  <p className="text-xs text-on-surface-variant font-mono mt-1 whitespace-pre-wrap">{viewingPrompt.context || 'Empty'}</p>
                </div>
                <div className="bg-[#0A0A0B] p-3 rounded border border-[#1F1F23]">
                  <h4 className="text-xs font-bold text-blue-400 uppercase font-mono">2. Objective</h4>
                  <p className="text-xs text-on-surface-variant font-mono mt-1 whitespace-pre-wrap">{viewingPrompt.objective || 'Empty'}</p>
                </div>
                <div className="bg-[#0A0A0B] p-3 rounded border border-[#1F1F23]">
                  <h4 className="text-xs font-bold text-violet-400 uppercase font-mono">3. Instructions</h4>
                  <p className="text-xs text-on-surface-variant font-mono mt-1 whitespace-pre-wrap">{viewingPrompt.instructions || 'Empty'}</p>
                </div>
                <div className="bg-[#0A0A0B] p-3 rounded border border-[#1F1F23]">
                  <h4 className="text-xs font-bold text-amber-400 uppercase font-mono">4. Constraints</h4>
                  <p className="text-xs text-on-surface-variant font-mono mt-1 whitespace-pre-wrap">{viewingPrompt.constraints || 'Empty'}</p>
                </div>
                <div className="bg-[#0A0A0B] p-3 rounded border border-[#1F1F23] md:col-span-2">
                  <h4 className="text-xs font-bold text-emerald-400 uppercase font-mono">5. Output Format</h4>
                  <p className="text-xs text-on-surface-variant font-mono mt-1 whitespace-pre-wrap">{viewingPrompt.outputFormat || 'Empty'}</p>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t border-[#1F1F23]">
                <button
                  onClick={() => {
                    onRestorePrompt(viewingPrompt);
                    setViewingPrompt(null);
                  }}
                  className="px-4 py-1.5 bg-primary hover:bg-opacity-90 text-on-primary rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Load into Editor
                </button>
              </div>
            </div>
          )}

          {/* List items */}
          <div className="space-y-2.5">
            {filteredPrompts.length === 0 ? (
              <div className="py-12 bg-[#0E0E10] rounded-xl border border-[#1F1F23] text-center text-on-surface-variant/40 flex flex-col items-center justify-center space-y-2">
                <Calendar className="w-9 h-9 stroke-[1.2]" />
                <p className="text-xs font-mono">No historical prompts match selected criteria.</p>
              </div>
            ) : (
              filteredPrompts.map((p) => {
                const project = p.projectId ? projectMap.get(p.projectId) : null;
                return (
                  <div
                    key={p.id}
                    className="bg-[#0E0E10] border border-[#1F1F23] p-4 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-3 hover:border-[#10b981]/55 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-sm text-on-surface">{p.title}</h4>
                        {project && (
                          <span
                            className="text-[9px] font-bold font-mono px-2 py-0.5 rounded-full"
                            style={{
                              backgroundColor: `${project.color}15`,
                              color: project.color,
                              border: `1px solid ${project.color}30`,
                            }}
                          >
                            {project.name}
                          </span>
                        )}
                        {p.topic && (
                          <span className="text-[9px] font-mono text-blue-300 bg-blue-950/40 border border-blue-900 px-1.5 py-0.5 rounded">
                            {p.topic}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-on-surface-variant line-clamp-1 max-w-xl font-mono">
                        {[p.context, p.objective, p.instructions]
                          .filter(Boolean)
                          .join(' | ')}
                      </p>
                      <div className="flex gap-1.5 items-center flex-wrap pt-1">
                        <span className="text-[10px] text-slate-500 font-mono">
                          {new Date(p.updatedAt).toLocaleDateString()} {new Date(p.updatedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                        <div className="h-3 w-px bg-outline-variant/30"></div>
                        {p.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[9px] bg-[#0A0A0B] border border-[#1F1F23] text-slate-400 px-1.5 py-0.2 rounded"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                      <button
                        onClick={() => setViewingPrompt(p)}
                        className="bg-[#0A0A0B] hover:bg-[#1F1F23] text-on-surface-variant hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 border border-[#1F1F23] transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                      <button
                        onClick={() => onRestorePrompt(p)}
                        className="bg-[#0A0A0B] hover:bg-primary/20 text-primary px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 border border-primary/20 transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Load
                      </button>
                      <button
                        onClick={() => onDeletePrompt(p.id)}
                        className="text-xs text-rose-500 hover:text-rose-400 px-1.5 py-1 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Send Logs (Tích hợp gửi đi lịch sử) */}
          <div className="pt-6 border-t border-[#1F1F23]">
            <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-primary mb-3 flex items-center gap-2">
              <Send className="w-4 h-4 text-emerald-400" /> Remote Dispatch Logs ({sendLogs.length})
            </h3>
            {sendLogs.length === 0 ? (
              <p className="text-xs text-slate-500 italic bg-[#0E0E10] p-4 rounded-xl border border-[#1F1F23]">
                No API dispatches recorded yet. Transmitted triggers will produce system records here.
              </p>
            ) : (
              <div className="bg-[#0E0E10] border border-[#1F1F23] rounded-xl overflow-hidden divide-y divide-[#1F1F23]">
                {sendLogs.map((log) => (
                  <div key={log.id} className="p-3 flex items-center justify-between text-xs font-mono">
                    <div className="flex items-center gap-3">
                      {log.status === 'success' ? (
                        <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                      <div>
                        <span className="font-bold text-white">{log.title}</span>
                        <span className="text-slate-500 mx-1.5">to</span>
                        <span className="bg-[#0A0A0B] border border-[#1F1F23] px-1.5 py-0.5 rounded text-[10px] uppercase text-violet-300">
                          {log.target}
                        </span>
                      </div>
                    </div>
                    <div className="text-right text-slate-500 text-[10px]">
                      {new Date(log.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
