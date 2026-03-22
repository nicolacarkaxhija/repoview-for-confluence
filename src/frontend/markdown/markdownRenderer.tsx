/**
 * Tokenizes raw Markdown and maps the token tree to @forge/react components.
 * Forge forbids dangerouslySetInnerHTML, so every construct is rendered through
 * the component library. Import this file only in frontend resources — never
 * in resolvers.
 */

import React from '@forge/react';
import {
  Text,
  Heading,
  Code,
  CodeBlock,
  Link,
  List,
  ListItem,
  SectionMessage,
  DynamicTable,
  Box,
  Stack,
} from '@forge/react';
import { Lexer } from 'marked';
import type { Token, Tokens } from 'marked';

export function renderMarkdown(markdownContent: string): React.ReactNode {
  const tokens = new Lexer().lex(markdownContent);
  return <Stack space="space.200">{renderTokens(tokens)}</Stack>;
}

function renderTokens(tokens: Token[]): React.ReactNode[] {
  return tokens
    .map((token, i) => renderToken(token, i))
    .filter((node): node is React.ReactElement => node !== null);
}

function renderToken(token: Token, key: number): React.ReactElement | null {
  switch (token.type) {
    case 'heading':
      return renderHeading(token as Tokens.Heading, key);
    case 'paragraph':
      return renderParagraph(token as Tokens.Paragraph, key);
    case 'code':
      return renderCode(token as Tokens.Code, key);
    case 'blockquote':
      return renderBlockquote(token as Tokens.Blockquote, key);
    case 'list':
      return renderList(token as Tokens.List, key);
    case 'table':
      return renderTable(token as Tokens.Table, key);
    case 'hr':
      return (
        <Box
          key={key}
          xcss={{
            borderBottom: '2px solid',
            borderColor: 'color.border',
            marginBlock: 'space.200',
          }}
        />
      );
    case 'space':
    case 'html':
      return null;
    default:
      return null;
  }
}

function renderHeading(token: Tokens.Heading, key: number): React.ReactElement {
  const sizeMap: Record<number, 'xlarge' | 'large' | 'medium' | 'small'> = {
    1: 'xlarge',
    2: 'large',
    3: 'medium',
  };
  const size = sizeMap[token.depth] ?? 'small';
  return (
    <Heading key={key} size={size}>
      {renderInlineTokens(token.tokens ?? [])}
    </Heading>
  );
}

function renderParagraph(token: Tokens.Paragraph, key: number): React.ReactElement {
  return <Text key={key}>{renderInlineTokens(token.tokens ?? [])}</Text>;
}

function renderCode(token: Tokens.Code, key: number): React.ReactElement {
  return <CodeBlock key={key} language={token.lang ?? 'text'} text={token.text} showLineNumbers />;
}

function renderBlockquote(token: Tokens.Blockquote, key: number): React.ReactElement {
  return (
    <SectionMessage key={key} appearance="information">
      <Stack space="space.100">{renderTokens(token.tokens ?? [])}</Stack>
    </SectionMessage>
  );
}

function renderList(token: Tokens.List, key: number): React.ReactElement {
  return (
    <List key={key} type={token.ordered ? 'ordered' : 'unordered'}>
      {token.items.map((item, i) => (
        <ListItem key={i}>{renderInlineTokens(item.tokens ?? [])}</ListItem>
      ))}
    </List>
  );
}

function renderTable(token: Tokens.Table, key: number): React.ReactElement {
  const head = {
    cells: token.header.map((cell, i) => ({
      key: `h${i}`,
      content: <Text>{renderInlineTokens(cell.tokens ?? [])}</Text>,
    })),
  };
  const rows = token.rows.map((row, ri) => ({
    key: `r${ri}`,
    cells: row.map((cell, ci) => ({
      key: `c${ci}`,
      content: <Text>{renderInlineTokens(cell.tokens ?? [])}</Text>,
    })),
  }));
  return <DynamicTable key={key} head={head} rows={rows} />;
}

function renderInlineTokens(tokens: Token[]): React.ReactNode {
  if (tokens.length === 0) return null;
  const nodes = tokens.map((t, i) => renderInlineToken(t, i));
  return nodes.length === 1 ? nodes[0] : <>{nodes}</>;
}

function renderInlineToken(token: Token, key: number): React.ReactNode {
  switch (token.type) {
    case 'text': {
      const t = token as Tokens.Text;
      if (t.tokens && t.tokens.length > 0) {
        return <React.Fragment key={key}>{renderInlineTokens(t.tokens)}</React.Fragment>;
      }
      return t.text;
    }
    case 'strong': {
      const t = token as Tokens.Strong;
      return <strong key={key}>{renderInlineTokens(t.tokens ?? [])}</strong>;
    }
    case 'em': {
      const t = token as Tokens.Em;
      return <em key={key}>{renderInlineTokens(t.tokens ?? [])}</em>;
    }
    case 'codespan': {
      const t = token as Tokens.Codespan;
      return <Code key={key}>{t.text}</Code>;
    }
    case 'link': {
      const t = token as Tokens.Link;
      return (
        <Link key={key} href={t.href} openNewTab>
          {renderInlineTokens(t.tokens ?? [])}
        </Link>
      );
    }
    case 'image': {
      // Cross-origin image fetching is not supported in Forge — degrade to text
      const t = token as Tokens.Image;
      return (
        <SectionMessage key={key} appearance="information">
          <Text>Image: {t.text || t.href}</Text>
        </SectionMessage>
      );
    }
    case 'br':
      return <br key={key} />;
    case 'escape': {
      const t = token as Tokens.Escape;
      return t.text;
    }
    default:
      return null;
  }
}
