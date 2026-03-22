/**
 * Config panel for the Markdown Viewer macro (served as `config.resource`).
 * See SchemaConfig.tsx for notes on `useConfig` read-only behaviour.
 */

import React, { useState } from 'react';
import { Form, TextField, Select, Button, Stack, Text, useConfig } from '@forge/react';
import type { MacroConfig, ProviderSource } from '../../types';

const SOURCE_OPTIONS = [
  { label: 'GitHub', value: 'github' },
  { label: 'GitLab', value: 'gitlab' },
  { label: 'Bitbucket', value: 'bitbucket' },
];

function ownerLabel(source: ProviderSource): string {
  if (source === 'bitbucket') return 'Workspace';
  if (source === 'gitlab') return 'Owner / Namespace';
  return 'Owner';
}

export default function MarkdownConfig() {
  const saved = useConfig() as Partial<MacroConfig>;
  const [source, setSource] = useState<ProviderSource>(saved.source ?? 'github');

  return (
    <Form onSubmit={() => undefined}>
      <Stack space="space.200">
        <Select
          label="Source"
          name="source"
          options={SOURCE_OPTIONS}
          defaultValue={SOURCE_OPTIONS.find((o) => o.value === source)}
          onChange={(opt: { value: string } | null) => {
            if (opt) setSource(opt.value as ProviderSource);
          }}
        />
        <TextField
          label={ownerLabel(source)}
          name="owner"
          defaultValue={saved.owner ?? ''}
          placeholder={source === 'bitbucket' ? 'my-workspace' : 'my-org'}
          isRequired
        />
        <TextField
          label="Repository"
          name="repo"
          defaultValue={saved.repo ?? ''}
          placeholder="my-repository"
          isRequired
        />
        <TextField
          label="Branch"
          name="branch"
          defaultValue={saved.branch ?? 'main'}
          placeholder="main"
          isRequired
        />
        <TextField
          label="File Path"
          name="filePath"
          defaultValue={saved.filePath ?? ''}
          placeholder="docs/overview.md"
          description="Path from the repository root. Must be a .md file."
          isRequired
        />
        <Button type="submit" appearance="primary">
          Save
        </Button>
        <Text size="small" color="color.text.subtlest">
          GitHub requires the &ldquo;repo&rdquo; scope (full repository access). GitLab and
          Bitbucket use read-only scopes.
        </Text>
      </Stack>
    </Form>
  );
}
