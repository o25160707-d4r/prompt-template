/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum PromptComponentType {
  CONTEXT = 'context',
  OBJECTIVE = 'objective',
  INSTRUCTIONS = 'instructions',
  CONSTRAINTS = 'constraints',
  OUTPUT_FORMAT = 'output_format',
}

export interface PromptComponent {
  content: string;
  templateId?: string;
}

export interface Prompt {
  id: string;
  title: string;
  context: string;
  objective: string;
  instructions: string;
  constraints: string;
  outputFormat: string;
  topic?: string;
  tags: string[];
  projectId?: string;
  collectionId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Template {
  id: string;
  component: PromptComponentType;
  name: string;
  content: string;
  variables: string[];
  isPreset: boolean;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  color: string;
  createdAt: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Collection {
  id: string;
  name: string;
  description?: string;
  isPrivate: boolean;
  passwordHash?: string; // stored as simple hash for locking demo
  createdAt: string;
}

export interface IntegrationConfig {
  githubToken?: string;
  githubRepoOwner?: string;
  githubRepoName?: string;
  githubEnabled: boolean;
  telegramToken?: string;
  telegramChatId?: string;
  telegramEnabled: boolean;
  giteaUrl?: string;
  giteaToken?: string;
  giteaRepoOwner?: string;
  giteaRepoName?: string;
  giteaEnabled: boolean;
}

export interface SendLog {
  id: string;
  promptId?: string;
  title: string;
  target: 'github' | 'gitea' | 'telegram';
  status: 'success' | 'failed';
  response: string;
  sentAt: string;
}

export interface AppSettings {
  activeAdapter: 'local' | 'postgres' | 'firebase';
  postgresConnectionString?: string;
  firebaseConfigJson?: string;
}

export interface BackupData {
  prompts: Prompt[];
  templates: Template[];
  projects: Project[];
  collections: Collection[];
  sendLogs: SendLog[];
  integrationConfig: IntegrationConfig;
  settings: AppSettings;
}
