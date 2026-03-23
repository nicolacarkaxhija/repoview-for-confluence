/**
 * Schema Viewer macro — render view.
 *
 * Calls the schema-resolver via `invoke` from @forge/bridge, which is the
 * correct resolver invocation mechanism in UI Kit 2. The resolver action name
 * must match the key passed to `resolver.define()` in schemaResolver.ts.
 *
 * On success: renders syntax-highlighted code, with an inline warning banner
 * above the code when the file fails to parse (code is still shown).
 */

import React, { useState, useEffect } from 'react';
import { Spinner, SectionMessage, Text, CodeBlock, Stack, Box } from '@forge/react';
import { invoke } from '@forge/bridge';
import { AuthGate } from '../../shared/AuthGate';
import type { ResolverPayload, SchemaData } from '../../types';

export default function SchemaView() {
  const [payload, setPayload] = useState<ResolverPayload<SchemaData> | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const fetchSchema = async () => {
    const result = await invoke<ResolverPayload<SchemaData>>('fetchSchema');
    setPayload(result);
  };

  useEffect(() => {
    void fetchSchema();
  }, []);

  const handleConnect = () => {
    setIsConnecting(true);
    void fetchSchema().finally(() => setIsConnecting(false));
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
      const { content, fileType, isValid, parseError, filePath, branch, source } = payload.data;
      return (
        <Stack space="space.200">
          {!isValid && (
            <SectionMessage appearance="warning" title="Schema validation failed">
              <Text>{parseError}</Text>
            </SectionMessage>
          )}
          <CodeBlock language={fileType} text={content} showLineNumbers />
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
