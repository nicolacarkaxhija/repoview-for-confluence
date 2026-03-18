/**
 * Minimal mock for @forge/react — provides stub React components so
 * markdownRenderer and other UI components can be imported and unit-tested
 * without a real Forge sandbox.
 */

import React from 'react';

type Props = { children?: React.ReactNode; [key: string]: unknown };

const stub =
  (name: string) =>
  ({ children, ...rest }: Props) =>
    React.createElement(name, rest, children);

export const Text = stub('Text');
export const Heading = stub('Heading');
export const Code = stub('Code');
export const CodeBlock = stub('CodeBlock');
export const Link = stub('Link');
export const Button = stub('Button');
export const Spinner = stub('Spinner');
export const Stack = stub('Stack');
export const Box = stub('Box');
export const List = stub('List');
export const ListItem = stub('ListItem');
export const SectionMessage = stub('SectionMessage');
export const DynamicTable = stub('DynamicTable');
export const Form = stub('Form');
export const TextField = stub('TextField');
export const Select = stub('Select');
export const Label = stub('Label');
export const Inline = stub('Inline');

export const useAction = jest.fn(() => [jest.fn(), { loading: false, response: null }]);
export const useConfig = jest.fn(() => ({}));
export const useProductContext = jest.fn(() => ({}));

export { React };
