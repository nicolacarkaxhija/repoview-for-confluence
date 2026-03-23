/**
 * Markdown Viewer macro — render view.
 *
 * Uses `invoke` from @forge/bridge to call the markdown resolver.
 *
 * Renders:
 *  1. A frontmatter metadata panel (key-value pairs) — hidden if empty
 *  2. The Markdown body via `renderMarkdown()` (tokenized in the frontend)
 */

import React, { useState, useEffect } from 'react';
import { Spinner, SectionMessage, Text, Stack, Box, Inline } from '@forge/react';
import { invoke } from '@forge/bridge';
import { AuthGate } from '../../shared/AuthGate';
import { renderMarkdown } from './markdownRenderer';
import type { ResolverPayload, MarkdownData } from '../../types';

function FrontmatterPanel({ data }: { data: Record<string, unknown> }) {
  const entries = Object.entries(data);
  if (entries.length === 0) return null;

  return (
    <SectionMessage appearance="information" title="Document metadata">
      <Stack space="space.075">
        {entries.map(([key, value]) => (
          <Inline key={key} space="space.100" alignBlock="center">
            <Text weight="bold">{key}:</Text>
            <Text>{String(value)}</Text>
          </Inline>
        ))}
      </Stack>
    </SectionMessage>
  );
}

export default function MarkdownView() {
  const [payload, setPayload] = useState<ResolverPayload<MarkdownData> | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const fetchMarkdown = async () => {
    const result = await invoke<ResolverPayload<MarkdownData>>('fetchMarkdown');
    setPayload(result);
  };

  useEffect(() => {
    void fetchMarkdown();
  }, []);

  const handleConnect = () => {
    setIsConnecting(true);
    void fetchMarkdown().finally(() => setIsConnecting(false));
  };

  if (!payload) {
    return <Spinner size="large" />;
  }

  switch (payload.status) {
    case 'config_missing':
      return (
        <SectionMessage appearance="information" title="Not configured">
          <Text>Edit this macro to select a file.</Text>
        </SectionMessage>
      );

    case 'auth_required':
      return (
        <AuthGate
          provider={payload.provider}
          onConnect={handleConnect}
          isConnecting={isConnecting}
        />
      );

    case 'not_found':
      return (
        <SectionMessage appearance="error" title="File not found">
          <Text>{payload.message}</Text>
        </SectionMessage>
      );

    case 'fetch_error':
      return (
        <SectionMessage appearance="error" title="Could not load file">
          <Text>{payload.message}</Text>
        </SectionMessage>
      );

    case 'ok': {
      const { frontmatter, content, filePath, branch, source } = payload.data;
      return (
        <Stack space="space.300">
          <FrontmatterPanel data={frontmatter} />
          {renderMarkdown(content)}
          <Box>
            <Text size="small" color="color.text.subtlest">
              {source} · {filePath} @ {branch}
            </Text>
          </Box>
        </Stack>
      );
    }
  }
}
