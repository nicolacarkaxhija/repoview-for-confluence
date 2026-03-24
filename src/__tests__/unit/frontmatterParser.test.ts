import { parseFrontmatter } from '../../shared/frontmatterParser';

describe('parseFrontmatter', () => {
  it('splits valid YAML frontmatter from body', () => {
    const raw = '---\ntitle: Hello\nauthor: Alice\n---\n# Body content';
    const result = parseFrontmatter(raw);
    expect(result.data).toEqual({ title: 'Hello', author: 'Alice' });
    expect(result.body).toBe('# Body content');
  });

  it('returns empty data and full raw when no frontmatter present', () => {
    const raw = '# Just a heading\n\nSome paragraph.';
    const result = parseFrontmatter(raw);
    expect(result.data).toEqual({});
    expect(result.body).toBe(raw);
  });

  it('returns empty data and full raw when frontmatter YAML is malformed', () => {
    const raw = '---\ninvalid: [unclosed\n---\n# Body';
    const result = parseFrontmatter(raw);
    expect(result.data).toEqual({});
    expect(result.body).toBe(raw);
  });

  it('handles Windows CRLF line endings', () => {
    const raw = '---\r\ntitle: Windows\r\n---\r\n# Body';
    const result = parseFrontmatter(raw);
    expect(result.data).toEqual({ title: 'Windows' });
    expect(result.body).toBe('# Body');
  });

  it('returns empty data for an empty frontmatter block', () => {
    const raw = '---\n---\n# Body';
    const result = parseFrontmatter(raw);
    expect(result.data).toEqual({});
    expect(result.body).toBe('# Body');
  });

  it('handles frontmatter with nested objects', () => {
    const raw = '---\nmeta:\n  status: draft\n  version: 2\n---\nbody text';
    const result = parseFrontmatter(raw);
    expect(result.data).toEqual({ meta: { status: 'draft', version: 2 } });
  });

  it('handles a file with only frontmatter and no body', () => {
    const raw = '---\ntitle: Only meta\n---\n';
    const result = parseFrontmatter(raw);
    expect(result.data).toEqual({ title: 'Only meta' });
    expect(result.body).toBe('');
  });
});
