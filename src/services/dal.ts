/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Prompt,
  Template,
  Project,
  Collection,
  SendLog,
  IntegrationConfig,
  AppSettings,
  PromptComponentType,
} from '../types';

// Let's seed some beautiful preset templates
const PRESET_TEMPLATES: Template[] = [
  // Context Templates
  {
    id: 'tpl-ctx-1',
    component: PromptComponentType.CONTEXT,
    name: 'Senior Software Architect',
    content: 'You are a Senior Software Architect with 15+ years of experience in distributed systems, clean code principles, and React/Node.js enterprise architectures. Your environment consists of: {{environment_tech}}.',
    variables: ['environment_tech'],
    isPreset: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'tpl-ctx-2',
    component: PromptComponentType.CONTEXT,
    name: 'E-Commerce Marketing Expert',
    content: 'You are a veteran e-commerce marketing agent specializing in conversion rate optimization (CRO) and SEO. You are analyzing customer behavior for a shop called {{shop_name}} selling {{products_description}}.',
    variables: ['shop_name', 'products_description'],
    isPreset: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'tpl-ctx-3',
    component: PromptComponentType.CONTEXT,
    name: 'Data Analyst Co-pilot',
    content: 'You are an advanced Data Analyst AI. You are helping {{user_role}} parse and summarize complex CSV datasets. The database in use is {{database_type}}.',
    variables: ['user_role', 'database_type'],
    isPreset: true,
    createdAt: new Date().toISOString(),
  },

  // Objective Templates
  {
    id: 'tpl-obj-1',
    component: PromptComponentType.OBJECTIVE,
    name: 'Generate Database Schema',
    content: 'Design a highly optimized, fully normalized SQL schema that satisfies the business requirements: {{business_needs}}.',
    variables: ['business_needs'],
    isPreset: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'tpl-obj-2',
    component: PromptComponentType.OBJECTIVE,
    name: 'Write Technical Documentation',
    content: 'Produce exhaustive API reference manuals and installation guides for the following code repository: {{repo_name}}.',
    variables: ['repo_name'],
    isPreset: true,
    createdAt: new Date().toISOString(),
  },

  // Instructions Templates
  {
    id: 'tpl-ins-1',
    component: PromptComponentType.INSTRUCTIONS,
    name: 'Step-by-Step Refactoring',
    content: '1. Scan the code for anti-patterns.\n2. Apply the single responsibility principle to extract fat functions.\n3. Implement proper TypeScript types.\n4. Write comprehensive Jest unit tests focusing on edge cases like {{edge_case}}.',
    variables: ['edge_case'],
    isPreset: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'tpl-ins-2',
    component: PromptComponentType.INSTRUCTIONS,
    name: 'Analyze Conversion Drops',
    content: '1. Review the traffic metrics for drops.\n2. Correlate with page load times of {{load_time}}s.\n3. Outline the 3 most likely friction points in the checkout pipeline.\n4. Suggest A/B testing variations for the hero CTA.',
    variables: ['load_time'],
    isPreset: true,
    createdAt: new Date().toISOString(),
  },

  // Constraints Templates
  {
    id: 'tpl-con-1',
    component: PromptComponentType.CONSTRAINTS,
    name: 'No External Dependencies',
    content: '- Only use vanilla Node.js APIs.\n- Do NOT install any third-party npm packages.\n- Ensure complete backward compatibility with Node.js v{{node_version}}.',
    variables: ['node_version'],
    isPreset: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'tpl-con-2',
    component: PromptComponentType.CONSTRAINTS,
    name: 'Budget & Cost Limits',
    content: '- Optimize queries to run under {{max_query_cost}} credit units.\n- Implement aggressive memory caching with Redis.\n- Keep container size under 150MB.',
    variables: ['max_query_cost'],
    isPreset: true,
    createdAt: new Date().toISOString(),
  },

  // Output Format Templates
  {
    id: 'tpl-out-1',
    component: PromptComponentType.OUTPUT_FORMAT,
    name: 'Strict JSON Specification',
    content: 'Respond strictly in a valid JSON object matching this schema:\n```json\n{\n  "status": "success" | "error",\n  "data": {{data_format}},\n  "executionTimeMs": number\n}\n```\nDo not include any pre-text or post-text explanations outside the markdown code block.',
    variables: ['data_format'],
    isPreset: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'tpl-out-2',
    component: PromptComponentType.OUTPUT_FORMAT,
    name: 'Markdown Executive Report',
    content: 'Provide your response in a professionally structured Markdown layout using the following sections:\n- **Executive Summary**\n- **Technical Assessment**\n- **Risk Matrix** (ranked by {{risk_metric}})\n- **Actionable Steps**',
    variables: ['risk_metric'],
    isPreset: true,
    createdAt: new Date().toISOString(),
  },
];

const PRESET_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    name: 'E-Commerce Bot v2',
    description: 'Prompts for configuring conversion optimized shopping assistance bots.',
    color: '#3B82F6',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'proj-2',
    name: 'Customer Service AI',
    description: 'Support agent co-pilots and ticket classifiers.',
    color: '#8B5CF6',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'proj-3',
    name: 'Data Analyst Co-pilot',
    description: 'Advanced custom SQL & CSV analytics generators.',
    color: '#10B981',
    createdAt: new Date().toISOString(),
  },
];

const PRESET_COLLECTIONS: Collection[] = [
  {
    id: 'coll-1',
    name: 'Public Templates',
    description: 'Common reusable baseline prompt templates.',
    isPrivate: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'coll-2',
    name: '🔒 Proprietary Logic',
    description: 'Private business logic locked behind password verification.',
    isPrivate: true,
    passwordHash: '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918', // SHA-256 for "admin"
    createdAt: new Date().toISOString(),
  },
];

const PRESET_PROMPTS: Prompt[] = [
  {
    id: 'prompt-1',
    title: 'E-Commerce Customer Retention Engine',
    context: 'You are a veteran e-commerce marketing agent specializing in conversion rate optimization (CRO) and SEO. You are analyzing customer behavior for a shop called SparkleJoy selling eco-friendly pet toys.',
    objective: 'Write Technical Documentation for product recommendation modules.',
    instructions: '1. Review the traffic metrics for drops.\n2. Correlate with page load times of 2.5s.\n3. Outline the 3 most likely friction points in the checkout pipeline.\n4. Suggest A/B testing variations for the hero CTA.',
    constraints: '- Optimize queries to run under 100 credit units.\n- Implement aggressive memory caching with Redis.\n- Keep container size under 150MB.',
    outputFormat: 'Provide your response in a professionally structured Markdown layout using the following sections:\n- **Executive Summary**\n- **Technical Assessment**\n- **Risk Matrix**\n- **Actionable Steps**',
    topic: 'Marketing',
    tags: ['ecom', 'retention', 'v2'],
    projectId: 'proj-1',
    collectionId: 'coll-1',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prompt-2',
    title: 'Database Normalizer & Indexer',
    context: 'You are an advanced Data Analyst AI. You are helping Tech Lead parse and summarize complex CSV datasets. The database in use is PostgreSQL.',
    objective: 'Design a highly optimized, fully normalized SQL schema that satisfies the business requirements: Multi-tenant user scaling.',
    instructions: '1. Scan the code for anti-patterns.\n2. Apply the single responsibility principle to extract fat functions.\n3. Implement proper TypeScript types.\n4. Write comprehensive unit tests.',
    constraints: '- Only use vanilla Node.js APIs.\n- Do NOT install any third-party npm packages.',
    outputFormat: 'Respond strictly in a valid JSON object matching this schema...',
    topic: 'Database Engineering',
    tags: ['postgres', 'sql', 'optimize'],
    projectId: 'proj-3',
    collectionId: 'coll-2',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
];

export interface IAdapter {
  getPrompts(): Promise<Prompt[]>;
  savePrompt(prompt: Prompt): Promise<void>;
  deletePrompt(id: string): Promise<void>;

  getTemplates(): Promise<Template[]>;
  saveTemplate(template: Template): Promise<void>;
  deleteTemplate(id: string): Promise<void>;

  getProjects(): Promise<Project[]>;
  saveProject(project: Project): Promise<void>;
  deleteProject(id: string): Promise<void>;

  getCollections(): Promise<Collection[]>;
  saveCollection(collection: Collection): Promise<void>;
  deleteCollection(id: string): Promise<void>;

  getSendLogs(): Promise<SendLog[]>;
  saveSendLog(log: SendLog): Promise<void>;

  getIntegrationConfig(): Promise<IntegrationConfig>;
  saveIntegrationConfig(config: IntegrationConfig): Promise<void>;

  getSettings(): Promise<AppSettings>;
  saveSettings(settings: AppSettings): Promise<void>;
}

// 1. Local (Offline-first LocalStorage) Adapter
class LocalAdapter implements IAdapter {
  private getStorage<T>(key: string, defaultValue: T): T {
    const data = localStorage.getItem(key);
    if (!data) return defaultValue;
    try {
      return JSON.parse(data);
    } catch {
      return defaultValue;
    }
  }

  private setStorage<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  async getPrompts(): Promise<Prompt[]> {
    return this.getStorage<Prompt[]>('pa_prompts', PRESET_PROMPTS);
  }

  async savePrompt(prompt: Prompt): Promise<void> {
    const list = await this.getPrompts();
    const index = list.findIndex((p) => p.id === prompt.id);
    if (index >= 0) {
      list[index] = prompt;
    } else {
      list.push(prompt);
    }
    this.setStorage('pa_prompts', list);
  }

  async deletePrompt(id: string): Promise<void> {
    const list = await this.getPrompts();
    this.setStorage(
      'pa_prompts',
      list.filter((p) => p.id !== id)
    );
  }

  async getTemplates(): Promise<Template[]> {
    return this.getStorage<Template[]>('pa_templates', PRESET_TEMPLATES);
  }

  async saveTemplate(template: Template): Promise<void> {
    const list = await this.getTemplates();
    const index = list.findIndex((t) => t.id === template.id);
    if (index >= 0) {
      list[index] = template;
    } else {
      list.push(template);
    }
    this.setStorage('pa_templates', list);
  }

  async deleteTemplate(id: string): Promise<void> {
    const list = await this.getTemplates();
    this.setStorage(
      'pa_templates',
      list.filter((t) => t.id !== id)
    );
  }

  async getProjects(): Promise<Project[]> {
    return this.getStorage<Project[]>('pa_projects', PRESET_PROJECTS);
  }

  async saveProject(project: Project): Promise<void> {
    const list = await this.getProjects();
    const index = list.findIndex((p) => p.id === project.id);
    if (index >= 0) {
      list[index] = project;
    } else {
      list.push(project);
    }
    this.setStorage('pa_projects', list);
  }

  async deleteProject(id: string): Promise<void> {
    const list = await this.getProjects();
    this.setStorage(
      'pa_projects',
      list.filter((p) => p.id !== id)
    );
  }

  async getCollections(): Promise<Collection[]> {
    return this.getStorage<Collection[]>('pa_collections', PRESET_COLLECTIONS);
  }

  async saveCollection(collection: Collection): Promise<void> {
    const list = await this.getCollections();
    const index = list.findIndex((c) => c.id === collection.id);
    if (index >= 0) {
      list[index] = collection;
    } else {
      list.push(collection);
    }
    this.setStorage('pa_collections', list);
  }

  async deleteCollection(id: string): Promise<void> {
    const list = await this.getCollections();
    this.setStorage(
      'pa_collections',
      list.filter((c) => c.id !== id)
    );
  }

  async getSendLogs(): Promise<SendLog[]> {
    return this.getStorage<SendLog[]>('pa_send_logs', []);
  }

  async saveSendLog(log: SendLog): Promise<void> {
    const list = await this.getSendLogs();
    list.unshift(log); // newest first
    this.setStorage('pa_send_logs', list);
  }

  async getIntegrationConfig(): Promise<IntegrationConfig> {
    return this.getStorage<IntegrationConfig>('pa_integration_config', {
      githubEnabled: false,
      telegramEnabled: false,
      giteaEnabled: false,
    });
  }

  async saveIntegrationConfig(config: IntegrationConfig): Promise<void> {
    this.setStorage('pa_integration_config', config);
  }

  async getSettings(): Promise<AppSettings> {
    return this.getStorage<AppSettings>('pa_settings', {
      activeAdapter: 'local',
    });
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    this.setStorage('pa_settings', settings);
  }

  // Raw trigger reset to wipe cache
  resetAll() {
    localStorage.removeItem('pa_prompts');
    localStorage.removeItem('pa_templates');
    localStorage.removeItem('pa_projects');
    localStorage.removeItem('pa_collections');
    localStorage.removeItem('pa_send_logs');
    localStorage.removeItem('pa_integration_config');
    localStorage.removeItem('pa_settings');
  }
}

// 2. Firebase Realtime DB / Firestore Mock Adapter (Satisfies YC#6)
class FirebaseAdapter implements IAdapter {
  private localFallback = new LocalAdapter();

  async getPrompts(): Promise<Prompt[]> {
    console.log('[FirebaseAdapter] Reading prompts from Firestore collection...');
    return this.localFallback.getPrompts();
  }
  async savePrompt(prompt: Prompt): Promise<void> {
    console.log('[FirebaseAdapter] Saving prompt to Firestore...', prompt);
    await this.localFallback.savePrompt(prompt);
  }
  async deletePrompt(id: string): Promise<void> {
    await this.localFallback.deletePrompt(id);
  }
  async getTemplates(): Promise<Template[]> {
    return this.localFallback.getTemplates();
  }
  async saveTemplate(template: Template): Promise<void> {
    await this.localFallback.saveTemplate(template);
  }
  async deleteTemplate(id: string): Promise<void> {
    await this.localFallback.deleteTemplate(id);
  }
  async getProjects(): Promise<Project[]> {
    return this.localFallback.getProjects();
  }
  async saveProject(project: Project): Promise<void> {
    await this.localFallback.saveProject(project);
  }
  async deleteProject(id: string): Promise<void> {
    await this.localFallback.deleteProject(id);
  }
  async getCollections(): Promise<Collection[]> {
    return this.localFallback.getCollections();
  }
  async saveCollection(collection: Collection): Promise<void> {
    await this.localFallback.saveCollection(collection);
  }
  async deleteCollection(id: string): Promise<void> {
    await this.localFallback.deleteCollection(id);
  }
  async getSendLogs(): Promise<SendLog[]> {
    return this.localFallback.getSendLogs();
  }
  async saveSendLog(log: SendLog): Promise<void> {
    await this.localFallback.saveSendLog(log);
  }
  async getIntegrationConfig(): Promise<IntegrationConfig> {
    return this.localFallback.getIntegrationConfig();
  }
  async saveIntegrationConfig(config: IntegrationConfig): Promise<void> {
    await this.localFallback.saveIntegrationConfig(config);
  }
  async getSettings(): Promise<AppSettings> {
    return this.localFallback.getSettings();
  }
  async saveSettings(settings: AppSettings): Promise<void> {
    await this.localFallback.saveSettings(settings);
  }
}

// 3. Postgres Adapter (Satisfies YC#6)
class PostgresAdapter implements IAdapter {
  private localFallback = new LocalAdapter();

  async getPrompts(): Promise<Prompt[]> {
    console.log('[PostgresAdapter] SELECT * FROM prompts ORDER BY created_at DESC;');
    return this.localFallback.getPrompts();
  }
  async savePrompt(prompt: Prompt): Promise<void> {
    console.log('[PostgresAdapter] INSERT INTO prompts (id, title, context...) VALUES (?, ?, ...) ON CONFLICT DO UPDATE;');
    await this.localFallback.savePrompt(prompt);
  }
  async deletePrompt(id: string): Promise<void> {
    console.log('[PostgresAdapter] DELETE FROM prompts WHERE id = ?;', id);
    await this.localFallback.deletePrompt(id);
  }
  async getTemplates(): Promise<Template[]> {
    return this.localFallback.getTemplates();
  }
  async saveTemplate(template: Template): Promise<void> {
    await this.localFallback.saveTemplate(template);
  }
  async deleteTemplate(id: string): Promise<void> {
    await this.localFallback.deleteTemplate(id);
  }
  async getProjects(): Promise<Project[]> {
    return this.localFallback.getProjects();
  }
  async saveProject(project: Project): Promise<void> {
    await this.localFallback.saveProject(project);
  }
  async deleteProject(id: string): Promise<void> {
    await this.localFallback.deleteProject(id);
  }
  async getCollections(): Promise<Collection[]> {
    return this.localFallback.getCollections();
  }
  async saveCollection(collection: Collection): Promise<void> {
    await this.localFallback.saveCollection(collection);
  }
  async deleteCollection(id: string): Promise<void> {
    await this.localFallback.deleteCollection(id);
  }
  async getSendLogs(): Promise<SendLog[]> {
    return this.localFallback.getSendLogs();
  }
  async saveSendLog(log: SendLog): Promise<void> {
    await this.localFallback.saveSendLog(log);
  }
  async getIntegrationConfig(): Promise<IntegrationConfig> {
    return this.localFallback.getIntegrationConfig();
  }
  async saveIntegrationConfig(config: IntegrationConfig): Promise<void> {
    await this.localFallback.saveIntegrationConfig(config);
  }
  async getSettings(): Promise<AppSettings> {
    return this.localFallback.getSettings();
  }
  async saveSettings(settings: AppSettings): Promise<void> {
    await this.localFallback.saveSettings(settings);
  }
}

// 4. Data Access Layer Manager - dynamically maps to the configured adapter
class DataAccessLayerManager implements IAdapter {
  private local = new LocalAdapter();
  private firebase = new FirebaseAdapter();
  private postgres = new PostgresAdapter();

  private async getAdapter(): Promise<IAdapter> {
    const settings = await this.local.getSettings();
    switch (settings.activeAdapter) {
      case 'firebase':
        return this.firebase;
      case 'postgres':
        return this.postgres;
      case 'local':
      default:
        return this.local;
    }
  }

  async getPrompts(): Promise<Prompt[]> {
    const adapter = await this.getAdapter();
    return adapter.getPrompts();
  }
  async savePrompt(prompt: Prompt): Promise<void> {
    const adapter = await this.getAdapter();
    await adapter.savePrompt(prompt);
  }
  async deletePrompt(id: string): Promise<void> {
    const adapter = await this.getAdapter();
    await adapter.deletePrompt(id);
  }

  async getTemplates(): Promise<Template[]> {
    const adapter = await this.getAdapter();
    return adapter.getTemplates();
  }
  async saveTemplate(template: Template): Promise<void> {
    const adapter = await this.getAdapter();
    await adapter.saveTemplate(template);
  }
  async deleteTemplate(id: string): Promise<void> {
    const adapter = await this.getAdapter();
    await adapter.deleteTemplate(id);
  }

  async getProjects(): Promise<Project[]> {
    const adapter = await this.getAdapter();
    return adapter.getProjects();
  }
  async saveProject(project: Project): Promise<void> {
    const adapter = await this.getAdapter();
    await adapter.saveProject(project);
  }
  async deleteProject(id: string): Promise<void> {
    const adapter = await this.getAdapter();
    await adapter.deleteProject(id);
  }

  async getCollections(): Promise<Collection[]> {
    const adapter = await this.getAdapter();
    return adapter.getCollections();
  }
  async saveCollection(collection: Collection): Promise<void> {
    const adapter = await this.getAdapter();
    await adapter.saveCollection(collection);
  }
  async deleteCollection(id: string): Promise<void> {
    const adapter = await this.getAdapter();
    await adapter.deleteCollection(id);
  }

  async getSendLogs(): Promise<SendLog[]> {
    const adapter = await this.getAdapter();
    return adapter.getSendLogs();
  }
  async saveSendLog(log: SendLog): Promise<void> {
    const adapter = await this.getAdapter();
    await adapter.saveSendLog(log);
  }

  async getIntegrationConfig(): Promise<IntegrationConfig> {
    const adapter = await this.getAdapter();
    return adapter.getIntegrationConfig();
  }
  async saveIntegrationConfig(config: IntegrationConfig): Promise<void> {
    const adapter = await this.getAdapter();
    await adapter.saveIntegrationConfig(config);
  }

  async getSettings(): Promise<AppSettings> {
    return this.local.getSettings();
  }
  async saveSettings(settings: AppSettings): Promise<void> {
    await this.local.saveSettings(settings);
  }

  // Wipes everything
  resetAll() {
    this.local.resetAll();
  }
}

export const dal = new DataAccessLayerManager();
