/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { IntegrationConfig } from '../types';

export async function sendToTelegram(
  token: string,
  chatId: string,
  text: string
): Promise<{ success: boolean; response: string }> {
  try {
    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: text,
        parse_mode: 'Markdown',
      }),
    });

    const data = await res.json();
    if (res.ok && data.ok) {
      return { success: true, response: 'Message successfully sent to Telegram.' };
    } else {
      return { success: false, response: data.description || JSON.stringify(data) };
    }
  } catch (err) {
    return { success: false, response: err instanceof Error ? err.message : String(err) };
  }
}

export async function sendToGitHubIssue(
  token: string,
  owner: string,
  repo: string,
  title: string,
  body: string
): Promise<{ success: boolean; response: string }> {
  try {
    const url = `https://api.github.com/repos/${owner}/${repo}/issues`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `token ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: title || 'Assembled PromptArchitect Dispatch',
        body: body,
      }),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, response: `GitHub Issue created. URL: ${data.html_url}` };
    } else {
      return { success: false, response: data.message || JSON.stringify(data) };
    }
  } catch (err) {
    return { success: false, response: err instanceof Error ? err.message : String(err) };
  }
}

export async function sendToGiteaIssue(
  baseUrl: string,
  token: string,
  owner: string,
  repo: string,
  title: string,
  body: string
): Promise<{ success: boolean; response: string }> {
  try {
    const cleanUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    const url = `${cleanUrl}/api/v1/repos/${owner}/${repo}/issues`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `token ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: title || 'Assembled PromptArchitect Dispatch',
        body: body,
      }),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, response: `Gitea Issue created. URL: ${data.html_url}` };
    } else {
      return { success: false, response: data.message || JSON.stringify(data) };
    }
  } catch (err) {
    return { success: false, response: err instanceof Error ? err.message : String(err) };
  }
}
