import { getTitle } from './App';

describe('getTitle', () => {
  afterEach(() => {
    document.head.innerHTML = '';
    document.title = '';
  });

  it('scrapes title, url, and OpenGraph meta tags from the page', () => {
    document.title = 'Example Page';

    const addMeta = (property: string, content: string) => {
      const meta = document.createElement('meta');
      meta.setAttribute('property', property);
      meta.setAttribute('content', content);
      document.head.appendChild(meta);
    };
    addMeta('og:description', 'An example description');
    addMeta('og:image', 'https://example.com/image.png');
    addMeta('article:tag', 'tech');
    addMeta('article:tag', 'news');

    const result = getTitle();

    expect(result.title).toBe('Example Page');
    expect(result.url).toBe(document.location.href);
    expect(result.description).toBe('An example description');
    expect(result.image).toBe('https://example.com/image.png');
    expect(result.tag).toBe('tech\nnews');
  });

  it.each([
    ['property', 'og:image', '/images/cover.png', 'https://example.com/images/cover.png'],
    ['property', 'og:image', '../cover.png', 'https://example.com/cover.png'],
    ['property', 'og:image', '//cdn.example.com/cover.png', 'https://cdn.example.com/cover.png'],
    ['name', 'image', 'cover.png', 'https://example.com/articles/cover.png'],
  ])('resolves relative image metadata (%s=%s, %s)', (attribute, key, content, expected) => {
    const base = document.createElement('base');
    base.href = 'https://example.com/articles/';
    document.head.appendChild(base);
    const meta = document.createElement('meta');
    meta.setAttribute(attribute, key);
    meta.content = content;
    document.head.appendChild(meta);

    expect(getTitle().image).toBe(expected);
  });

  it('resolves an image against the page URL when no base element is present', () => {
    const meta = document.createElement('meta');
    meta.setAttribute('property', 'og:image');
    meta.content = '/cover.png';
    document.head.appendChild(meta);

    expect(getTitle().image).toBe(new URL('/cover.png', document.location.href).href);
  });

  it('does not mistake missing or invalid image metadata for a page URL', () => {
    const meta = document.createElement('meta');
    meta.setAttribute('property', 'og:image');
    document.head.appendChild(meta);

    meta.content = '  ';
    expect(getTitle().image).toBe('');
    meta.content = 'http://[';
    expect(getTitle().image).toBe('');
  });

  it('falls back to empty strings when no meta tags are present', () => {
    document.title = 'No Meta Page';

    const result = getTitle();

    expect(result.title).toBe('No Meta Page');
    expect(result.description).toBe('');
    expect(result.image).toBe('');
    expect(result.tag).toBe('');
  });
});
