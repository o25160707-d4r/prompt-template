/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { Copy, Check, Send, Sparkles, Sliders, Globe } from 'lucide-react';
import { IntegrationConfig } from '../types';

interface LivePreviewProps {
  context: string;
  objective: string;
  instructions: string;
  constraints: string;
  outputFormat: string;
  variableValues: Record<string, string>;
  setVariableValues: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  onSend: (target: 'github' | 'gitea' | 'telegram') => void;
  integrationConfig: IntegrationConfig;
}

export function LivePreview({
  context,
  objective,
  instructions,
  constraints,
  outputFormat,
  variableValues,
  setVariableValues,
  onSend,
  integrationConfig,
}: LivePreviewProps) {
  const [copied, setCopied] = React.useState(false);

  // 1. Compute list of unique variables across all 5 sections
  const allDetectedVariables = useMemo(() => {
    const combinedText = `${context} ${objective} ${instructions} ${constraints} ${outputFormat}`;
    const regex = /\{\{([^}]+)\}\}/g;
    const vars: string[] = [];
    let match;
    while ((match = regex.exec(combinedText)) !== null) {
      const name = match[1].trim();
      if (!vars.includes(name)) {
        vars.push(name);
      }
    }
    return vars;
  }, [context, objective, instructions, constraints, outputFormat]);

  // 2. Assemble the full prompt template
  const rawAssembledPrompt = useMemo(() => {
    const sections: string[] = [];

    if (context.trim()) {
      sections.push(`## 1. Context\n${context}`);
    }
    if (objective.trim()) {
      sections.push(`## 2. Objective\n${objective}`);
    }
    if (instructions.trim()) {
      sections.push(`## 3. Instructions\n${instructions}`);
    }
    if (constraints.trim()) {
      sections.push(`## 4. Constraints\n${constraints}`);
    }
    if (outputFormat.trim()) {
      sections.push(`## 5. Output Format\n${outputFormat}`);
    }

    return sections.join('\n\n');
  }, [context, objective, instructions, constraints, outputFormat]);

  // 3. Replace variables with user inputs
  const finalCompiledPrompt = useMemo(() => {
    let result = rawAssembledPrompt;
    Object.entries(variableValues).forEach(([key, val]) => {
      // Escape special characters for regex replacement
      const escapedKey = key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const regex = new RegExp(`\\{\\{\\s*${escapedKey}\\s*\\}\\}`, 'g');
      result = result.replace(regex, val || `{{${key}}}`);
    });
    return result;
  }, [rawAssembledPrompt, variableValues]);

  const handleCopy = () => {
    navigator.clipboard.writeText(finalCompiledPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVariableChange = (name: string, value: string) => {
    setVariableValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const isIntegrationConfigured =
    integrationConfig.githubEnabled ||
    integrationConfig.telegramEnabled ||
    integrationConfig.giteaEnabled;

  return (
    <aside className="w-[420px] border-l border-[#1F1F23] bg-[#0E0E10] flex flex-col shrink-0 hidden xl:flex overflow-hidden">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-[#1F1F23] flex justify-between items-center bg-[#0E0E10]">
        <h3 className="font-headline-sm text-sm font-bold text-on-surface flex items-center gap-2">
          <Sliders className="w-4.5 h-4.5 text-primary" />
          Live Preview
        </h3>
        <div className="flex gap-1.5">
          <button
            onClick={handleCopy}
            className="w-8 h-8 rounded border border-[#1F1F23] flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-[#16161A] transition-colors cursor-pointer"
            title="Copy compiled prompt"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Variables Input Drawer (if any detected) */}
      {allDetectedVariables.length > 0 && (
        <div className="p-4 bg-[#0A0A0B] border-b border-[#1F1F23] space-y-3 shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span className="text-xs font-bold font-mono tracking-wider uppercase text-violet-300">
              Fill Variables Value
            </span>
          </div>
          <div className="space-y-2.5 max-h-40 overflow-y-auto custom-scrollbar">
            {allDetectedVariables.map((v) => (
              <div key={v} className="flex flex-col gap-1">
                <label className="text-[11px] font-mono text-on-surface-variant">
                  {"{{"}
                  {v}
                  {"}}"}
                </label>
                <input
                  type="text"
                  value={variableValues[v] || ''}
                  onChange={(e) => handleVariableChange(v, e.target.value)}
                  placeholder={`Value for ${v}...`}
                  className="bg-[#0A0A0B] border border-[#1F1F23] rounded px-2.5 py-1 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 w-full"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Compiled Text Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-4">
        {finalCompiledPrompt ? (
          <div className="space-y-4">
            <div className="flex justify-between items-center text-[11px] font-mono text-slate-500 border-b border-[#1F1F23] pb-2">
              <span>OUTPUT PREVIEW</span>
              <span>{finalCompiledPrompt.length} chars</span>
            </div>

            {/* Markdown rendered area */}
            <div className="prose prose-invert prose-sm max-w-none text-on-surface-variant bg-black/25 p-4 rounded-lg border border-[#1F1F23]">
              <ReactMarkdown>{finalCompiledPrompt}</ReactMarkdown>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-on-surface-variant/40 space-y-2">
            <Sliders className="w-10 h-10 stroke-[1.2]" />
            <p className="text-xs font-mono">
              Type something in the Prompt Builder inputs to generate a live assembled output view.
            </p>
          </div>
        )}
      </div>

      {/* Integration Direct Dispatch Panel */}
      {finalCompiledPrompt && (
        <div className="p-4 bg-[#0A0A0B] border-t border-[#1F1F23] space-y-2 shrink-0">
          <div className="text-[11px] font-mono text-on-surface-variant uppercase tracking-wider flex items-center gap-1.5 mb-2">
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            Instant Destination Dispatch
          </div>
          {isIntegrationConfigured ? (
            <div className="grid grid-cols-2 gap-2">
              {integrationConfig.githubEnabled && (
                <button
                  onClick={() => onSend('github')}
                  className="bg-[#24292F] text-white hover:bg-[#1a1e22] text-xs font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors border border-[#1F1F23] cursor-pointer"
                >
                  <Send className="w-3 h-3 text-primary" /> GitHub Issue
                </button>
              )}
              {integrationConfig.telegramEnabled && (
                <button
                  onClick={() => onSend('telegram')}
                  className="bg-[#0088CC] text-white hover:bg-[#0077b3] text-xs font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Send className="w-3 h-3" /> Telegram Bot
                </button>
              )}
              {integrationConfig.giteaEnabled && (
                <button
                  onClick={() => onSend('gitea')}
                  className="bg-[#609926] text-white hover:bg-[#508020] text-xs font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Send className="w-3 h-3" /> Gitea Issue
                </button>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic text-center pb-2">
              No remote destinations configured. Enable them in the Settings tab to send prompts instantly.
            </p>
          )}
        </div>
      )}
    </aside>
  );
}
