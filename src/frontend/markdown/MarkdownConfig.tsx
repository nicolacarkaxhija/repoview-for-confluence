/**
 * Config panel for the Markdown Viewer macro (served as `config.resource`).
 * See SchemaConfig.tsx for notes on `useConfig` read-only behaviour.
 */

import React, { useState } from 'react';
import { Form, Textfield, Select, Label, Button, Stack, Text, useConfig } from '@forge/react';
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
        <Label labelFor="source">Source</Label>
        <Select
          name="source"
          inputId="source"
          options={SOURCE_OPTIONS}
          defaultValue={SOURCE_OPTIONS.find((o) => o.value === source)}
          onChange={(opt: { value: string } | null) => {
            if (opt) setSource(opt.value as ProviderSource);
          }}
        />
        <Label labelFor="owner">{ownerLabel(source)}</Label>
        <Textfield
          id="owner"
          name="owner"
          defaultValue={saved.owner ?? ''}
          placeholder={source === 'bitbucket' ? 'my-workspace' : 'my-org'}
          isRequired
        />
        <Label labelFor="repo">Repository</Label>
        <Textfield
          id="repo"
          name="repo"
          defaultValue={saved.repo ?? ''}
          placeholder="my-repository"
          isRequired
        />
        <Label labelFor="branch">Branch</Label>
        <Textfield
          id="branch"
          name="branch"
          defaultValue={saved.branch ?? 'main'}
          placeholder="main"
          isRequired
        />
        <Label labelFor="filePath">File Path</Label>
        <Textfield
          id="filePath"
          name="filePath"
          defaultValue={saved.filePath ?? ''}
          placeholder="docs/overview.md"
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
