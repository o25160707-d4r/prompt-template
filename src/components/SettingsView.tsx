/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from 'react';
import { IntegrationConfig, AppSettings, BackupData } from '../types';
import {
  Settings,
  Github,
  Send,
  Cloud,
  Database,
  Download,
  Upload,
  CheckCircle,
  HelpCircle,
  Trash2,
  RefreshCw,
  Server,
  Terminal,
} from 'lucide-react';

interface SettingsViewProps {
  integrationConfig: IntegrationConfig;
  onSaveIntegrationConfig: (config: IntegrationConfig) => void;
  appSettings: AppSettings;
  onSaveAppSettings: (settings: AppSettings) => void;
  onExportBackup: () => void;
  onImportBackup: (data: BackupData, mode: 'merge' | 'replace') => void;
  onResetAll: () => void;
}

export function SettingsView({
  integrationConfig,
  onSaveIntegrationConfig,
  appSettings,
  onSaveAppSettings,
  onExportBackup,
  onImportBackup,
  onResetAll,
}: SettingsViewProps) {
  const [gitToken, setGitToken] = React.useState(integrationConfig.githubToken || '');
  const [gitOwner, setGitOwner] = React.useState(integrationConfig.githubRepoOwner || '');
  const [gitRepo, setGitRepo] = React.useState(integrationConfig.githubRepoName || '');
  const [gitEnabled, setGitEnabled] = React.useState(integrationConfig.githubEnabled);

  const [tgToken, setTgToken] = React.useState(integrationConfig.telegramToken || '');
  const [tgChatId, setTgChatId] = React.useState(integrationConfig.telegramChatId || '');
  const [tgEnabled, setTgEnabled] = React.useState(integrationConfig.telegramEnabled);

  const [giteaUrl, setGiteaUrl] = React.useState(integrationConfig.giteaUrl || '');
  const [giteaToken, setGiteaToken] = React.useState(integrationConfig.giteaToken || '');
  const [giteaOwner, setGiteaOwner] = React.useState(integrationConfig.giteaRepoOwner || '');
  const [giteaRepo, setGiteaRepo] = React.useState(integrationConfig.giteaRepoName || '');
  const [giteaEnabled, setGiteaEnabled] = React.useState(integrationConfig.giteaEnabled);

  const [dbAdapter, setDbAdapter] = React.useState(appSettings.activeAdapter);
  const [pgConn, setPgConn] = React.useState(appSettings.postgresConnectionString || '');
  const [firebaseJson, setFirebaseJson] = React.useState(appSettings.firebaseConfigJson || '');

  const [saveSuccess, setSaveSuccess] = React.useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMode, setImportMode] = React.useState<'merge' | 'replace'>('merge');
  const [importStatus, setImportStatus] = React.useState<string | null>(null);

  const handleSaveIntegrations = () => {
    onSaveIntegrationConfig({
      githubToken: gitToken,
      githubRepoOwner: gitOwner,
      githubRepoName: gitRepo,
      githubEnabled: gitEnabled,
      telegramToken: tgToken,
      telegramChatId: tgChatId,
      telegramEnabled: tgEnabled,
      giteaUrl,
      giteaToken,
      giteaRepoOwner: giteaOwner,
      giteaRepoName: giteaRepo,
      giteaEnabled,
    });
    triggerSuccessBanner();
  };

  const handleSaveDBConfig = () => {
    onSaveAppSettings({
      activeAdapter: dbAdapter,
      postgresConnectionString: pgConn,
      firebaseConfigJson: firebaseJson,
    });
    triggerSuccessBanner();
  };

  const triggerSuccessBanner = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const rawJson = event.target?.result as string;
        const parsed = JSON.parse(rawJson) as BackupData;

        // Simple validation checks
        if (!parsed.prompts || !parsed.templates) {
          throw new Error('Invalid PromptArchitect backup schema file.');
        }

        onImportBackup(parsed, importMode);
        setImportStatus(`Successfully restored ${parsed.prompts.length} prompts & ${parsed.templates.length} templates using '${importMode}' mode.`);
        setTimeout(() => setImportStatus(null), 5000);
      } catch (err) {
        alert(err instanceof Error ? err.message : 'Invalid backup file parse error.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-4xl">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-headline-md text-2xl font-bold text-on-surface">Settings Panel</h2>
          <p className="text-sm text-on-surface-variant">
            Configure integration destinations, database abstractions, and manage JSON exports.
          </p>
        </div>
      </div>

      {saveSuccess && (
        <div className="bg-emerald-950/40 border border-emerald-800 text-emerald-300 p-4 rounded-xl text-xs font-mono flex items-center gap-2">
          <CheckCircle className="w-4 h-4" /> System changes committed successfully! Active adapters updated.
        </div>
      )}

      {/* Database Expansion section */}
      <div className="bg-[#0E0E10] border border-[#1F1F23] rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-primary uppercase font-mono tracking-wider flex items-center gap-2 border-b border-[#1F1F23] pb-2">
          <Database className="w-4.5 h-4.5" /> Data Access Layer Adapter Settings (YC#6, YC#7)
        </h3>
        <p className="text-xs text-on-surface-variant font-mono">
          We leverage the **Repository / Adapter Design Pattern** to easily swap out persistence layers.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-mono font-bold text-slate-400 uppercase">
              Active Adapter
            </label>
            <select
              value={dbAdapter}
              onChange={(e) => setDbAdapter(e.target.value as 'local' | 'postgres' | 'firebase')}
              className="bg-[#0A0A0B] border border-[#1F1F23] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary"
            >
              <option value="local">LocalStorage/IndexedDB (Offline-First)</option>
              <option value="firebase">Firebase Firestore (Realtime Cloud)</option>
              <option value="postgres">PostgreSQL DB (Docker Self-Host)</option>
            </select>
          </div>

          {/* Conditional parameters */}
          {dbAdapter === 'postgres' && (
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label className="text-[11px] font-mono font-bold text-slate-400 uppercase">
                PostgreSQL Connection String
              </label>
              <input
                type="text"
                value={pgConn}
                onChange={(e) => setPgConn(e.target.value)}
                placeholder="postgresql://username:password@localhost:5432/promptarchitect"
                className="bg-[#0A0A0B] border border-[#1F1F23] rounded-lg px-3.5 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-primary font-mono"
              />
            </div>
          )}

          {dbAdapter === 'firebase' && (
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label className="text-[11px] font-mono font-bold text-slate-400 uppercase">
                Firebase Web SDK Config JSON
              </label>
              <textarea
                value={firebaseJson}
                onChange={(e) => setFirebaseJson(e.target.value)}
                placeholder='{ "apiKey": "...", "authDomain": "...", "projectId": "..." }'
                className="bg-[#0A0A0B] border border-[#1F1F23] rounded-lg p-3 text-xs text-white placeholder-slate-600 h-20 focus:outline-none focus:border-primary font-mono"
              />
            </div>
          )}
        </div>

        <button
          onClick={handleSaveDBConfig}
          className="bg-primary hover:bg-opacity-90 text-on-primary text-xs font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer"
        >
          Activate Database Adapter
        </button>
      </div>

      {/* Integrations (GitHub & Telegram & Gitea) */}
      <div className="bg-[#0E0E10] border border-[#1F1F23] rounded-xl p-5 space-y-6">
        <h3 className="text-sm font-bold text-primary uppercase font-mono tracking-wider flex items-center gap-2 border-b border-[#1F1F23] pb-2">
          <Terminal className="w-4.5 h-4.5" /> API Integration Gateways (YC#4)
        </h3>

        {/* GitHub configuration */}
        <div className="space-y-3 p-4 bg-[#0A0A0B] rounded-xl border border-[#1F1F23]">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase font-mono">
              <Github className="w-4 h-4 text-slate-400" /> GitHub Issue API
            </h4>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="gitEnabled"
                checked={gitEnabled}
                onChange={(e) => setGitEnabled(e.target.value === 'on' || e.target.checked)}
                className="rounded text-primary bg-[#0A0A0B] border-[#1F1F23] focus:ring-primary h-4 w-4"
              />
              <label htmlFor="gitEnabled" className="text-xs text-on-surface-variant font-mono">
                Enabled
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-slate-400">PAT Token</label>
              <input
                type="password"
                value={gitToken}
                onChange={(e) => setGitToken(e.target.value)}
                placeholder="ghp_xxxxxxxxxxxxxxxxxxxxx"
                className="bg-[#0A0A0B] border border-[#1F1F23] rounded px-3 py-1.5 text-xs text-white focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-slate-400">Repo Owner</label>
              <input
                type="text"
                value={gitOwner}
                onChange={(e) => setGitOwner(e.target.value)}
                placeholder="github-username"
                className="bg-[#0A0A0B] border border-[#1F1F23] rounded px-3 py-1.5 text-xs text-white focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-slate-400">Repo Name</label>
              <input
                type="text"
                value={gitRepo}
                onChange={(e) => setGitRepo(e.target.value)}
                placeholder="repository-name"
                className="bg-[#0A0A0B] border border-[#1F1F23] rounded px-3 py-1.5 text-xs text-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Telegram configuration */}
        <div className="space-y-3 p-4 bg-[#0A0A0B] rounded-xl border border-[#1F1F23]">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase font-mono">
              <Send className="w-4 h-4 text-sky-400" /> Telegram Messenger Bot API
            </h4>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="tgEnabled"
                checked={tgEnabled}
                onChange={(e) => setTgEnabled(e.target.value === 'on' || e.target.checked)}
                className="rounded text-primary bg-[#0A0A0B] border-[#1F1F23] focus:ring-primary h-4 w-4"
              />
              <label htmlFor="tgEnabled" className="text-xs text-on-surface-variant font-mono">
                Enabled
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-slate-400">Telegram Bot Token</label>
              <input
                type="password"
                value={tgToken}
                onChange={(e) => setTgToken(e.target.value)}
                placeholder="123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ"
                className="bg-[#0A0A0B] border border-[#1F1F23] rounded px-3 py-1.5 text-xs text-white focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-slate-400">Target Chat / Channel ID</label>
              <input
                type="text"
                value={tgChatId}
                onChange={(e) => setTgChatId(e.target.value)}
                placeholder="-100xxxxxxxxx or channel_name"
                className="bg-[#0A0A0B] border border-[#1F1F23] rounded px-3 py-1.5 text-xs text-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Gitea configuration */}
        <div className="space-y-3 p-4 bg-[#0A0A0B] rounded-xl border border-[#1F1F23]">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase font-mono">
              <Server className="w-4 h-4 text-emerald-400" /> Gitea Server API
            </h4>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="giteaEnabled"
                checked={giteaEnabled}
                onChange={(e) => setGiteaEnabled(e.target.value === 'on' || e.target.checked)}
                className="rounded text-primary bg-[#0A0A0B] border-[#1F1F23] focus:ring-primary h-4 w-4"
              />
              <label htmlFor="giteaEnabled" className="text-xs text-on-surface-variant font-mono">
                Enabled
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-slate-400">Base Server URL</label>
              <input
                type="text"
                value={giteaUrl}
                onChange={(e) => setGiteaUrl(e.target.value)}
                placeholder="https://gitea.mycompany.com"
                className="bg-[#0A0A0B] border border-[#1F1F23] rounded px-3 py-1.5 text-xs text-white focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-slate-400">Access Token</label>
              <input
                type="password"
                value={giteaToken}
                onChange={(e) => setGiteaToken(e.target.value)}
                placeholder="gti_xxxxxxxxxxxxxxxxxxx"
                className="bg-[#0A0A0B] border border-[#1F1F23] rounded px-3 py-1.5 text-xs text-white focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-slate-400">Repo Owner</label>
              <input
                type="text"
                value={giteaOwner}
                onChange={(e) => setGiteaOwner(e.target.value)}
                placeholder="gitea-user"
                className="bg-[#0A0A0B] border border-[#1F1F23] rounded px-3 py-1.5 text-xs text-white focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono text-slate-400">Repo Name</label>
              <input
                type="text"
                value={giteaRepo}
                onChange={(e) => setGiteaRepo(e.target.value)}
                placeholder="my-repository"
                className="bg-[#0A0A0B] border border-[#1F1F23] rounded px-3 py-1.5 text-xs text-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        <button
          onClick={handleSaveIntegrations}
          className="bg-primary hover:bg-opacity-90 text-on-primary text-xs font-bold px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
        >
          Save Gateway Integrations
        </button>
      </div>

      {/* Backup / Restore */}
      <div className="bg-[#0E0E10] border border-[#1F1F23] rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-primary uppercase font-mono tracking-wider flex items-center gap-2 border-b border-[#1F1F23] pb-2">
          <Download className="w-4.5 h-4.5" /> Backup & Restore Hub (YC#5)
        </h3>

        {importStatus && (
          <div className="bg-emerald-950/40 border border-emerald-800 text-emerald-300 p-4 rounded-xl text-xs font-mono">
            {importStatus}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Export card */}
          <div className="bg-[#0A0A0B] border border-[#1F1F23] p-4 rounded-xl flex flex-col justify-between space-y-3">
            <div>
              <h4 className="text-xs font-bold text-white uppercase font-mono">Export System State</h4>
              <p className="text-xs text-on-surface-variant font-mono mt-1">
                Pack all projects, dynamic templates, collections, history logs, and app settings into a unified, secure JSON file.
              </p>
            </div>
            <button
              onClick={onExportBackup}
              className="bg-[#1F1F23] hover:bg-[#222227] text-slate-300 border border-[#1F1F23] text-xs font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors w-full cursor-pointer"
            >
              <Download className="w-4 h-4 text-primary" /> Export State (.JSON)
            </button>
          </div>

          {/* Import card */}
          <div className="bg-[#0A0A0B] border border-[#1F1F23] p-4 rounded-xl space-y-3 flex flex-col justify-between">
            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-white uppercase font-mono">Restore System State</h4>
              <p className="text-xs text-on-surface-variant font-mono">
                Upload a verified JSON backup state to seed/restore. Select merging strategy below:
              </p>
              {/* Import strategy selector */}
              <div className="flex gap-4 pt-1">
                <label className="flex items-center gap-1.5 text-xs text-slate-300 font-mono cursor-pointer">
                  <input
                    type="radio"
                    name="import_strategy"
                    checked={importMode === 'merge'}
                    onChange={() => setImportMode('merge')}
                    className="text-primary focus:ring-primary h-3.5 w-3.5 cursor-pointer"
                  />
                  Merge (Preserve Current)
                </label>
                <label className="flex items-center gap-1.5 text-xs text-slate-300 font-mono cursor-pointer">
                  <input
                    type="radio"
                    name="import_strategy"
                    checked={importMode === 'replace'}
                    onChange={() => setImportMode('replace')}
                    className="text-rose-500 focus:ring-rose-500 h-3.5 w-3.5 cursor-pointer"
                  />
                  Replace (Destructive Overwrite)
                </label>
              </div>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportFile}
              accept=".json"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="bg-[#16161A] hover:bg-[#222227] text-slate-300 text-xs font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors w-full border border-[#1F1F23] cursor-pointer"
            >
              <Upload className="w-4 h-4 text-violet-400" /> Upload & Restore JSON
            </button>
          </div>
        </div>
      </div>

      {/* Dangerous Operations Zone */}
      <div className="bg-rose-950/20 border border-rose-900/60 rounded-xl p-5 space-y-3">
        <h3 className="text-xs font-bold text-rose-400 uppercase font-mono tracking-wider">Danger Zone</h3>
        <p className="text-xs text-slate-400 font-mono">
          Performing these actions will result in irreversible data loss. Proceed with extreme caution.
        </p>
        <button
          onClick={() => {
            if (confirm('Are you absolutely sure you want to clear your local database? All templates and prompts will be reset to factory defaults.')) {
              onResetAll();
            }
          }}
          className="bg-rose-900/40 hover:bg-rose-800 text-rose-200 border border-rose-800/80 text-xs font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer"
        >
          Wipe Local Cache Storage
        </button>
      </div>
    </div>
  );
}
