/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  Edit,
  Sparkles,
  History,
  Folder,
  Lock,
  Settings as SettingsIcon,
  HelpCircle,
  FileText,
  Plus,
  Send,
  Save,
  Rocket,
  FolderOpen,
  Tag as TagIcon,
  Bookmark,
  CheckCircle,
  XCircle,
  Info,
  Sliders,
  LogOut,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';

import { dal } from './services/dal';
import {
  Prompt,
  Template,
  Project,
  Collection,
  SendLog,
  IntegrationConfig,
  AppSettings,
  PromptComponentType,
  BackupData
} from './types';

// Components
import { DashboardView } from './components/DashboardView';
import { MarkdownEditor } from './components/MarkdownEditor';
import { LivePreview } from './components/LivePreview';
import { TemplateLibraryView } from './components/TemplateLibraryView';
import { HistoryView } from './components/HistoryView';
import { ProjectsView } from './components/ProjectsView';
import { CollectionsView } from './components/CollectionsView';
import { SettingsView } from './components/SettingsView';

// API Helpers
import { sendToTelegram, sendToGitHubIssue, sendToGiteaIssue } from './services/integrations';

export default function App() {
  // Navigation
  const [currentView, setCurrentView] = useState<'dashboard' | 'builder' | 'templates' | 'history' | 'projects' | 'collections' | 'settings'>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core Database States
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [sendLogs, setSendLogs] = useState<SendLog[]>([]);
  const [integrationConfig, setIntegrationConfig] = useState<IntegrationConfig>({
    githubEnabled: false,
    telegramEnabled: false,
    giteaEnabled: false,
  });
  const [appSettings, setAppSettings] = useState<AppSettings>({
    activeAdapter: 'local',
  });

  // Prompt Builder Work area States
  const [activePromptId, setActivePromptId] = useState<string | null>(null);
  const [promptTitle, setPromptTitle] = useState('E-Commerce Customer Retention Engine');
  const [promptTopic, setPromptTopic] = useState('Marketing');
  const [promptTags, setPromptTags] = useState<string[]>(['ecom', 'retention', 'v2']);
  const [tagInput, setTagInput] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>('');

  // 5 components contents
  const [contextVal, setContextVal] = useState('');
  const [objectiveVal, setObjectiveVal] = useState('');
  const [instructionsVal, setInstructionsVal] = useState('');
  const [constraintsVal, setConstraintsVal] = useState('');
  const [outputFormatVal, setOutputFormatVal] = useState('');

  // Filled Variable Values inside LivePreview
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});

  // Feedback notifications
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // 1. Initial Load of DB records
  const loadDatabase = async () => {
    try {
      const p = await dal.getPrompts();
      const t = await dal.getTemplates();
      const proj = await dal.getProjects();
      const coll = await dal.getCollections();
      const logs = await dal.getSendLogs();
      const iconfig = await dal.getIntegrationConfig();
      const settings = await dal.getSettings();

      setPrompts(p);
      setTemplates(t);
      setProjects(proj);
      setCollections(coll);
      setSendLogs(logs);
      setIntegrationConfig(iconfig);
      setAppSettings(settings);

      // Select default project and collection if available
      if (proj.length > 0 && !selectedProjectId) {
        setSelectedProjectId(proj[0].id);
      }
      if (coll.length > 0 && !selectedCollectionId) {
        setSelectedCollectionId(coll[0].id);
      }

      // Load first prompt as default template design
      if (p.length > 0 && !activePromptId) {
        loadPromptToBuilder(p[0]);
      }
    } catch (err) {
      console.error('Failed to boot DAL repository:', err);
    }
  };

  useEffect(() => {
    loadDatabase();
  }, []);

  // 2. Trigger feedback banner
  const triggerToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // 3. Load prompt into active builder work area
  const loadPromptToBuilder = (prompt: Prompt) => {
    setActivePromptId(prompt.id);
    setPromptTitle(prompt.title);
    setPromptTopic(prompt.topic || '');
    setPromptTags(prompt.tags);
    setSelectedProjectId(prompt.projectId || '');
    setSelectedCollectionId(prompt.collectionId || '');

    setContextVal(prompt.context);
    setObjectiveVal(prompt.objective);
    setInstructionsVal(prompt.instructions);
    setConstraintsVal(prompt.constraints);
    setOutputFormatVal(prompt.outputFormat);

    // Seed preset variables empty
    const vars: Record<string, string> = {};
    const combined = `${prompt.context} ${prompt.objective} ${prompt.instructions} ${prompt.constraints} ${prompt.outputFormat}`;
    const regex = /\{\{([^}]+)\}\}/g;
    let match;
    while ((match = regex.exec(combined)) !== null) {
      vars[match[1].trim()] = '';
    }
    setVariableValues(vars);

    setCurrentView('builder');
    triggerToast(`Loaded prompt '${prompt.title}' successfully.`);
  };

  // 4. Reset Builder canvas
  const handleNewPrompt = () => {
    setActivePromptId(null);
    setPromptTitle('New Custom Prompt ' + new Date().toLocaleDateString());
    setPromptTopic('General');
    setPromptTags([]);
    setContextVal('');
    setObjectiveVal('');
    setInstructionsVal('');
    setConstraintsVal('');
    setOutputFormatVal('');
    setVariableValues({});
    setCurrentView('builder');
  };

  // 5. Commit prompt to DB
  const handleSavePrompt = async () => {
    try {
      const activeId = activePromptId || `prompt-${Date.now()}`;
      const payload: Prompt = {
        id: activeId,
        title: promptTitle,
        context: contextVal,
        objective: objectiveVal,
        instructions: instructionsVal,
        constraints: constraintsVal,
        outputFormat: outputFormatVal,
        topic: promptTopic,
        tags: promptTags,
        projectId: selectedProjectId || undefined,
        collectionId: selectedCollectionId || undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await dal.savePrompt(payload);
      setActivePromptId(activeId);
      await loadDatabase();
      triggerToast(`Prompt '${promptTitle}' saved successfully to historical log.`);
    } catch (err) {
      triggerToast('Save failed. Check adapter connection.', 'error');
    }
  };

  // 6. Delete a prompt
  const handleDeletePrompt = async (id: string) => {
    try {
      await dal.deletePrompt(id);
      await loadDatabase();
      triggerToast('Prompt deleted successfully.');
    } catch (err) {
      triggerToast('Delete failed.', 'error');
    }
  };

  // 7. Save template
  const handleSaveTemplate = async (name: string, content: string, component: PromptComponentType) => {
    try {
      // Parse variables
      const regex = /\{\{([^}]+)\}\}/g;
      const vars: string[] = [];
      let match;
      while ((match = regex.exec(content)) !== null) {
        const v = match[1].trim();
        if (!vars.includes(v)) vars.push(v);
      }

      const tpl: Template = {
        id: `tpl-${Date.now()}`,
        component,
        name,
        content,
        variables: vars,
        isPreset: false,
        createdAt: new Date().toISOString(),
      };

      await dal.saveTemplate(tpl);
      await loadDatabase();
      triggerToast(`Saved template '${name}' to library.`);
    } catch (err) {
      triggerToast('Failed to save template.', 'error');
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    try {
      await dal.deleteTemplate(id);
      await loadDatabase();
      triggerToast('Template deleted.');
    } catch (err) {
      triggerToast('Delete failed.', 'error');
    }
  };

  // 8. Projects & Collections managers
  const handleSaveProject = async (project: Project) => {
    await dal.saveProject(project);
    await loadDatabase();
    triggerToast('Project committed successfully.');
  };

  const handleDeleteProject = async (id: string) => {
    await dal.deleteProject(id);
    await loadDatabase();
    triggerToast('Project deleted.');
  };

  const handleSaveCollection = async (collection: Collection) => {
    await dal.saveCollection(collection);
    await loadDatabase();
    triggerToast('Collection Vault created.');
  };

  const handleDeleteCollection = async (id: string) => {
    await dal.deleteCollection(id);
    await loadDatabase();
    triggerToast('Collection deleted.');
  };

  // 9. Integration Configurations
  const handleSaveIntegrationConfig = async (config: IntegrationConfig) => {
    await dal.saveIntegrationConfig(config);
    await loadDatabase();
    triggerToast('Integration gateways updated.');
  };

  const handleSaveAppSettings = async (settings: AppSettings) => {
    await dal.saveSettings(settings);
    await loadDatabase();
    triggerToast(`Swapped database adapter to: ${settings.activeAdapter.toUpperCase()}`);
  };

  // 10. Direct Send integration API triggers
  const handleSendPrompt = async (target: 'github' | 'gitea' | 'telegram') => {
    // Compile final content with variable values injected
    const rawText = `## 1. Context\n${contextVal}\n\n## 2. Objective\n${objectiveVal}\n\n## 3. Instructions\n${instructionsVal}\n\n## 4. Constraints\n${constraintsVal}\n\n## 5. Output Format\n${outputFormatVal}`;
    let compiledText = rawText;
    Object.entries(variableValues).forEach(([key, val]) => {
      const escapedKey = key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const regex = new RegExp(`\\{\\{\\s*${escapedKey}\\s*\\}\\}`, 'g');
      compiledText = compiledText.replace(regex, val || `{{${key}}}`);
    });

    triggerToast(`Dispatching prompt payload to ${target.toUpperCase()}...`);

    let result = { success: false, response: '' };

    if (target === 'telegram' && integrationConfig.telegramToken && integrationConfig.telegramChatId) {
      result = await sendToTelegram(
        integrationConfig.telegramToken,
        integrationConfig.telegramChatId,
        compiledText
      );
    } else if (target === 'github' && integrationConfig.githubToken && integrationConfig.githubRepoOwner && integrationConfig.githubRepoName) {
      result = await sendToGitHubIssue(
        integrationConfig.githubToken,
        integrationConfig.githubRepoOwner,
        integrationConfig.githubRepoName,
        `PromptArchitect: ${promptTitle}`,
        compiledText
      );
    } else if (target === 'gitea' && integrationConfig.giteaUrl && integrationConfig.giteaToken && integrationConfig.giteaRepoOwner && integrationConfig.giteaRepoName) {
      result = await sendToGiteaIssue(
        integrationConfig.giteaUrl,
        integrationConfig.giteaToken,
        integrationConfig.giteaRepoOwner,
        integrationConfig.giteaRepoName,
        `PromptArchitect: ${promptTitle}`,
        compiledText
      );
    } else {
      triggerToast(`Integration credentials for ${target.toUpperCase()} are missing or inactive.`, 'error');
      return;
    }

    // Save send logs
    const log: SendLog = {
      id: `log-${Date.now()}`,
      promptId: activePromptId || undefined,
      title: promptTitle,
      target,
      status: result.success ? 'success' : 'failed',
      response: result.response,
      sentAt: new Date().toISOString(),
    };

    await dal.saveSendLog(log);
    await loadDatabase();

    if (result.success) {
      triggerToast(`Dispatched payload to ${target.toUpperCase()} successfully!`, 'success');
    } else {
      triggerToast(`Error: ${result.response}`, 'error');
    }
  };

  // 11. Backup Export/Import
  const handleExportBackup = () => {
    const data: BackupData = {
      prompts,
      templates,
      projects,
      collections,
      sendLogs,
      integrationConfig,
      settings: appSettings,
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `promptarchitect-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    triggerToast('Backup JSON exported successfully.');
  };

  const handleImportBackup = async (data: BackupData, mode: 'merge' | 'replace') => {
    try {
      if (mode === 'replace') {
        dal.resetAll();
      }

      // Load prompts
      for (const p of data.prompts) {
        await dal.savePrompt(p);
      }
      // Load templates
      for (const t of data.templates) {
        await dal.saveTemplate(t);
      }
      // Load projects
      for (const proj of data.projects) {
        await dal.saveProject(proj);
      }
      // Load collections
      for (const coll of data.collections) {
        await dal.saveCollection(coll);
      }

      await loadDatabase();
      triggerToast('Backup data successfully restored.');
    } catch (err) {
      triggerToast('Import failed. Invalid JSON structure.', 'error');
    }
  };

  const handleResetAll = async () => {
    dal.resetAll();
    await loadDatabase();
    triggerToast('Database storage cleared. Seeding factory presets...');
  };

  // Adding tag logic
  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      if (!promptTags.includes(tagInput.trim())) {
        setPromptTags([...promptTags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (t: string) => {
    setPromptTags(promptTags.filter((tag) => tag !== t));
  };

  return (
    <div className="bg-[#0A0A0B] text-[#dae2fd] font-sans min-h-screen flex flex-col overflow-hidden">
      
      {/* Toast Feedback banner */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className={`fixed bottom-24 left-1/2 -translate-x-1/2 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-mono border z-50 ${
              toastMessage.type === 'success'
                ? 'bg-emerald-950 border-emerald-700 text-emerald-300'
                : 'bg-rose-950 border-rose-700 text-rose-300'
            }`}
          >
            {toastMessage.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
            <span>{toastMessage.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Bar for Desktop */}
      <header className="flex justify-between items-center h-16 px-6 ml-64 bg-[#0E0E10] border-b border-[#1F1F23] z-10 hidden md:flex">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold text-on-surface tracking-tight">PromptArchitect Workspace</h1>
        </div>
        <div className="flex items-center gap-5">
          <nav className="flex gap-4 text-xs font-mono">
            <span className="text-on-surface-variant">Active Connection:</span>
            <span className="text-emerald-400 capitalize bg-[#0A0A0B]/40 px-2 py-0.5 rounded border border-[#1F1F23] text-[10px]">
              {appSettings.activeAdapter} adapter
            </span>
          </nav>
          <div className="flex items-center gap-3 border-l border-[#1F1F23] pl-5">
            <button
              onClick={handleNewPrompt}
              className="bg-primary text-on-primary px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-opacity-90 transition-colors cursor-pointer"
            >
              Create New Prompt
            </button>
            <img
              className="w-8 h-8 rounded-full border border-[#1F1F23] object-cover"
              alt="User profile avatar"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCqhzGLxSlJNt9o_c3qxTNU3v4iXGQ0xNjH9Vz724WuXErGLSuIa9qO-DYVXLhMx5UuwyYjwVFnvcb_PwecyTvjROgvMISiNVBgXg6OuGyx_ZNEgMKcmpur7FTVNxSeKNaiYzBo8fGs0sduRVuruXAU_ziKBqg0QplzgA21F4ols5rUvu38aoEZQsFa0FyacMbE10ajfNWj7MbtFnk75CStYqcd1xLR3kBGZayg0cTGAlkt4gI6qm95"
            />
          </div>
        </div>
      </header>

      {/* Mobile Header */}
      <header className="h-14 px-4 bg-[#0E0E10] border-b border-[#1F1F23] flex items-center justify-between md:hidden z-30 shrink-0">
        <div className="flex items-center gap-2">
          <Menu className="w-5 h-5 text-primary cursor-pointer" onClick={() => setMobileMenuOpen(true)} />
          <span className="font-bold text-sm text-primary font-mono uppercase tracking-wide">PromptArchitect</span>
        </div>
        <button
          onClick={handleNewPrompt}
          className="bg-primary text-on-primary px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer"
        >
          New Prompt
        </button>
      </header>

      {/* Side Navigation Panel */}
      <AnimatePresence>
        {(mobileMenuOpen || true) && (
          <nav
            className={`fixed left-0 top-0 h-full w-64 bg-[#0E0E10] border-r border-[#1F1F23] flex flex-col py-6 z-40 transition-transform duration-300 md:translate-x-0 ${
              mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
            }`}
          >
            {/* Logo area */}
            <div className="px-6 mb-6 flex justify-between items-center">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded bg-primary-container flex items-center justify-center text-primary font-mono font-bold text-lg">
                  P
                </div>
                <div>
                  <div className="text-sm font-bold text-primary tracking-tight font-mono">PromptArchitect</div>
                  <div className="text-[10px] font-mono uppercase text-slate-500 font-bold tracking-wider">Pro Engineering</div>
                </div>
              </div>
              <X className="w-5 h-5 text-slate-400 cursor-pointer md:hidden" onClick={() => setMobileMenuOpen(false)} />
            </div>

            {/* View selectors */}
            <div className="flex-1 overflow-y-auto px-3 space-y-1 custom-scrollbar">
              <button
                onClick={() => {
                  setCurrentView('dashboard');
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                  currentView === 'dashboard'
                    ? 'bg-primary/10 text-primary border-l-2 border-primary'
                    : 'text-on-surface-variant hover:bg-[#1F1F23]'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" /> Dashboard
              </button>

              <button
                onClick={() => {
                  setCurrentView('builder');
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                  currentView === 'builder'
                    ? 'bg-primary/10 text-primary border-l-2 border-primary'
                    : 'text-on-surface-variant hover:bg-[#1F1F23]'
                }`}
              >
                <Edit className="w-4 h-4" /> Prompt Builder
              </button>

              <button
                onClick={() => {
                  setCurrentView('templates');
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                  currentView === 'templates'
                    ? 'bg-primary/10 text-primary border-l-2 border-primary'
                    : 'text-on-surface-variant hover:bg-[#1F1F23]'
                }`}
              >
                <Sparkles className="w-4 h-4" /> Template Library
              </button>

              <button
                onClick={() => {
                  setCurrentView('history');
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                  currentView === 'history'
                    ? 'bg-primary/10 text-primary border-l-2 border-primary'
                    : 'text-on-surface-variant hover:bg-[#1F1F23]'
                }`}
              >
                <History className="w-4 h-4" /> History & Logs
              </button>

              <button
                onClick={() => {
                  setCurrentView('projects');
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                  currentView === 'projects'
                    ? 'bg-primary/10 text-primary border-l-2 border-primary'
                    : 'text-on-surface-variant hover:bg-[#1F1F23]'
                }`}
              >
                <Folder className="w-4 h-4" /> Projects
              </button>

              <button
                onClick={() => {
                  setCurrentView('collections');
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                  currentView === 'collections'
                    ? 'bg-primary/10 text-primary border-l-2 border-primary'
                    : 'text-on-surface-variant hover:bg-[#1F1F23]'
                }`}
              >
                <Lock className="w-4 h-4" /> Secure Collections
              </button>

              <button
                onClick={() => {
                  setCurrentView('settings');
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                  currentView === 'settings'
                    ? 'bg-primary/10 text-primary border-l-2 border-primary'
                    : 'text-on-surface-variant hover:bg-[#1F1F23]'
                }`}
              >
                <SettingsIcon className="w-4 h-4" /> Settings
              </button>
            </div>

            {/* Static help links */}
            <div className="px-3 pt-4 border-t border-[#1F1F23] mt-4 space-y-1">
              <a href="#" className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-on-surface-variant hover:bg-[#1F1F23] cursor-pointer">
                <HelpCircle className="w-4 h-4" /> Support Node
              </a>
              <a href="#" className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-on-surface-variant hover:bg-[#1F1F23] cursor-pointer">
                <FileText className="w-4 h-4" /> Documentation
              </a>
            </div>
          </nav>
        )}
      </AnimatePresence>

      {/* Main Workspace Frame */}
      <main className="flex-1 flex flex-col md:ml-64 overflow-hidden bg-[#0A0A0B] relative">
        
        {/* Render View with Motion transition */}
        <div className="flex-1 flex overflow-hidden">
          
          <div className="flex-1 overflow-y-auto custom-scrollbar p-6 pb-32">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentView}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="w-full max-w-5xl mx-auto space-y-6"
              >
                {/* 1. DASHBOARD VIEW */}
                {currentView === 'dashboard' && (
                  <DashboardView
                    prompts={prompts}
                    templates={templates}
                    projects={projects}
                    collections={collections}
                    onNavigate={(v) => setCurrentView(v)}
                  />
                )}

                {/* 2. PROMPT BUILDER VIEW */}
                {currentView === 'builder' && (
                  <div className="space-y-6">
                    {/* Metadata Selector Ribbon */}
                    <div className="bg-[#0E0E10] border border-[#1F1F23] rounded-xl p-4 flex flex-col gap-4">
                      
                      {/* Name input */}
                      <div className="flex flex-col md:flex-row justify-between gap-3 items-stretch md:items-center">
                        <div className="flex-1">
                          <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1">
                            Prompt Title / Identifier
                          </label>
                          <input
                            type="text"
                            value={promptTitle}
                            onChange={(e) => setPromptTitle(e.target.value)}
                            className="bg-[#0A0A0B] border border-[#1F1F23] rounded-lg px-3 py-2 text-sm text-white font-bold focus:outline-none w-full"
                          />
                        </div>
                        <div className="flex-1 max-w-xs">
                          <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1">
                            Topic / Category
                          </label>
                          <input
                            type="text"
                            value={promptTopic}
                            onChange={(e) => setPromptTopic(e.target.value)}
                            placeholder="General, Marketing, Code..."
                            className="bg-[#0A0A0B] border border-[#1F1F23] rounded-lg px-3 py-2 text-sm text-white focus:outline-none w-full"
                          />
                        </div>
                      </div>

                      {/* Selectors and tags bar */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end border-t border-[#1F1F23] pt-3">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider flex items-center gap-1">
                            <Folder className="w-3.5 h-3.5" /> Project Group
                          </label>
                          <select
                            value={selectedProjectId}
                            onChange={(e) => setSelectedProjectId(e.target.value)}
                            className="bg-[#0A0A0B] border border-[#1F1F23] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-primary"
                          >
                            <option value="">No Project Assigned</option>
                            {projects.map((proj) => (
                              <option key={proj.id} value={proj.id}>
                                {proj.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider flex items-center gap-1">
                            <Lock className="w-3.5 h-3.5" /> Collection Target
                          </label>
                          <select
                            value={selectedCollectionId}
                            onChange={(e) => setSelectedCollectionId(e.target.value)}
                            className="bg-[#0A0A0B] border border-[#1F1F23] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-primary font-mono"
                          >
                            <option value="">No Collection Target</option>
                            {collections.map((coll) => (
                              <option key={coll.id} value={coll.id}>
                                {coll.name} {coll.isPrivate ? '(Locked)' : ''}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Tag injection area */}
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider flex items-center gap-1">
                            <TagIcon className="w-3.5 h-3.5" /> Tag Accents (Press Enter)
                          </label>
                          <input
                            type="text"
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyDown={handleAddTag}
                            placeholder="Add tags..."
                            className="bg-[#0A0A0B] border border-[#1F1F23] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Display tag accents */}
                      {promptTags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {promptTags.map((t) => (
                            <span
                              key={t}
                              className="text-[10px] font-mono bg-[#0A0A0B] border border-[#1F1F23] text-slate-300 px-2 py-0.5 rounded-full flex items-center gap-1"
                            >
                              #{t}
                              <X
                                className="w-3 h-3 text-slate-500 hover:text-rose-400 cursor-pointer"
                                onClick={() => handleRemoveTag(t)}
                              />
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* The 5-Component Editor Blocks */}
                    <div className="space-y-6">
                      
                      {/* Component 1: Context */}
                      <MarkdownEditor
                        type={PromptComponentType.CONTEXT}
                        title="Context"
                        icon={<Info className="w-5 h-5 text-slate-400" />}
                        value={contextVal}
                        onChange={setContextVal}
                        templates={templates}
                        onUseTemplate={(t) => setContextVal(t.content)}
                        onSaveAsTemplate={(name, content) => handleSaveTemplate(name, content, PromptComponentType.CONTEXT)}
                        accentClass="border-l-[#64748b]"
                      />

                      {/* Component 2: Objective */}
                      <MarkdownEditor
                        type={PromptComponentType.OBJECTIVE}
                        title="Objective"
                        icon={<Sliders className="w-5 h-5 text-blue-400" />}
                        value={objectiveVal}
                        onChange={setObjectiveVal}
                        templates={templates}
                        onUseTemplate={(t) => setObjectiveVal(t.content)}
                        onSaveAsTemplate={(name, content) => handleSaveTemplate(name, content, PromptComponentType.OBJECTIVE)}
                        accentClass="border-l-[#3b82f6]"
                      />

                      {/* Component 3: Instructions */}
                      <MarkdownEditor
                        type={PromptComponentType.INSTRUCTIONS}
                        title="Instructions"
                        icon={<Bookmark className="w-5 h-5 text-violet-400" />}
                        value={instructionsVal}
                        onChange={setInstructionsVal}
                        templates={templates}
                        onUseTemplate={(t) => setInstructionsVal(t.content)}
                        onSaveAsTemplate={(name, content) => handleSaveTemplate(name, content, PromptComponentType.INSTRUCTIONS)}
                        accentClass="border-l-[#8b5cf6]"
                      />

                      {/* Component 4: Constraints */}
                      <MarkdownEditor
                        type={PromptComponentType.CONSTRAINTS}
                        title="Constraints"
                        icon={<Lock className="w-5 h-5 text-amber-400" />}
                        value={constraintsVal}
                        onChange={setConstraintsVal}
                        templates={templates}
                        onUseTemplate={(t) => setConstraintsVal(t.content)}
                        onSaveAsTemplate={(name, content) => handleSaveTemplate(name, content, PromptComponentType.CONSTRAINTS)}
                        accentClass="border-l-[#f59e0b]"
                      />

                      {/* Component 5: Output Format */}
                      <MarkdownEditor
                        type={PromptComponentType.OUTPUT_FORMAT}
                        title="Output Format"
                        icon={<Sparkles className="w-5 h-5 text-emerald-400" />}
                        value={outputFormatVal}
                        onChange={setOutputFormatVal}
                        templates={templates}
                        onUseTemplate={(t) => setOutputFormatVal(t.content)}
                        onSaveAsTemplate={(name, content) => handleSaveTemplate(name, content, PromptComponentType.OUTPUT_FORMAT)}
                        accentClass="border-l-[#10b981]"
                      />
                    </div>
                  </div>
                )}

                {/* 3. TEMPLATES VIEW */}
                {currentView === 'templates' && (
                  <TemplateLibraryView
                    templates={templates}
                    onSaveTemplate={async (tpl) => {
                      await dal.saveTemplate(tpl);
                      await loadDatabase();
                      triggerToast('Template library updated.');
                    }}
                    onDeleteTemplate={handleDeleteTemplate}
                  />
                )}

                {/* 4. HISTORY VIEW */}
                {currentView === 'history' && (
                  <HistoryView
                    prompts={prompts}
                    projects={projects}
                    sendLogs={sendLogs}
                    onRestorePrompt={loadPromptToBuilder}
                    onDeletePrompt={handleDeletePrompt}
                  />
                )}

                {/* 5. PROJECTS VIEW */}
                {currentView === 'projects' && (
                  <ProjectsView
                    projects={projects}
                    onSaveProject={handleSaveProject}
                    onDeleteProject={handleDeleteProject}
                  />
                )}

                {/* 6. COLLECTIONS VIEW */}
                {currentView === 'collections' && (
                  <CollectionsView
                    collections={collections}
                    prompts={prompts}
                    onSaveCollection={handleSaveCollection}
                    onDeleteCollection={handleDeleteCollection}
                    onRestorePrompt={loadPromptToBuilder}
                  />
                )}

                {/* 7. SETTINGS VIEW */}
                {currentView === 'settings' && (
                  <SettingsView
                    integrationConfig={integrationConfig}
                    onSaveIntegrationConfig={handleSaveIntegrationConfig}
                    appSettings={appSettings}
                    onSaveAppSettings={handleSaveAppSettings}
                    onExportBackup={handleExportBackup}
                    onImportBackup={handleImportBackup}
                    onResetAll={handleResetAll}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Live Preview Panel for Prompt Builder View */}
          {currentView === 'builder' && (
            <LivePreview
              context={contextVal}
              objective={objectiveVal}
              instructions={instructionsVal}
              constraints={constraintsVal}
              outputFormat={outputFormatVal}
              variableValues={variableValues}
              setVariableValues={setVariableValues}
              onSend={handleSendPrompt}
              integrationConfig={integrationConfig}
            />
          )}
        </div>

        {/* Sticky Action Footer Bar (Visible only on the builder tab) */}
        {currentView === 'builder' && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-[#1e293b]/95 backdrop-blur border border-slate-700 p-2.5 px-4 rounded-xl shadow-2xl flex items-center gap-4 z-20">
            <button
              onClick={handleSavePrompt}
              className="bg-primary hover:bg-opacity-90 text-on-primary text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <Save className="w-3.5 h-3.5" /> Save Prompt State
            </button>

            <div className="h-5 w-px bg-slate-700"></div>

            <span className="text-[11px] font-mono text-slate-400">
              {integrationConfig.githubEnabled || integrationConfig.telegramEnabled || integrationConfig.giteaEnabled ? (
                <span className="flex items-center gap-1 text-emerald-400">
                  <Rocket className="w-3.5 h-3.5 text-emerald-400" /> Active Gateways
                </span>
              ) : (
                <span className="text-slate-500">No destinations configured</span>
              )}
            </span>
          </div>
        )}
      </main>
    </div>
  );
}
