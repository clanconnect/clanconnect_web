import { blogsData } from '@/data/data';

// Everything on this page comes from blogsData (data/data.jsx). Add a post there and it
// appears here (newest = highest id = the feature), with its excerpt and reading time
// worked out from its HTML content.

const decode = (s) =>
  s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;|&lsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"');

const plain = (html = '') =>
  decode(
    html
      .replace(/<\/(p|h\d|li)>/gi, ' ')
      .replace(/<[^>]+>/g, '')
  )
    .replace(/\s+/g, ' ')
    .trim();

// Cut at a word boundary near `n` characters.
const excerptOf = (text, n = 170) => {
  if (text.length <= n) return text;
  const cut = text.slice(0, n);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,.;:–-]+$/, '')}…`;
};

export const posts = blogsData
  .slice()
  .sort((a, b) => b.id - a.id)
  .map((b) => {
    const text = plain(b.content);
    const words = text ? text.split(' ').length : 0;
    return {
      id: b.id,
      title: b.newsTitle,
      image: b.newsImage,
      author: (b.newsPostedBy || 'By Clan Team').replace(/^By\s+/i, ''),
      excerpt: excerptOf(text),
      minutes: Math.max(1, Math.round(words / 220)),
      href: `/blogs/blog_detail/${b.id}`,
    };
  });

export const [featured, ...rest] = posts;

export const hero = {
  eyebrow: 'Blog',
  title: [['Notes on'], ['influencer marketing', 'bold']],
  text: 'Guides, trends and campaign stories from the ClanConnect team: how brands pick the right creators, what works on short-form video, and what the numbers say.',
};

// ---------------------------------------------------------------------------
// Post page (components/pages/BlogDetailV2)

const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);

/**
 * Prepares one post's HTML for the article view: gives each section heading an id for the
 * table of contents and re-levels headings to <h2>/<h3> under the page's <h1>, drops empty tags, and opens outside links safely.
 */
export const shapePost = (b) => {
  const headings = [];
  const used = new Set();
  // Some posts separate paragraphs with blank lines (<br><br>) inside one <p>: split them
  // into real paragraphs so spacing, the lead style and the reveal work per paragraph.
  let src = (b.content || '')
    .replace(/(?:<br\s*\/?>\s*){2,}/gi, '</p><p>')
    .replace(/(<\/(?:ul|ol)>)\s*<br\s*\/?>/gi, '$1<p>')
    .replace(/<p>\s*<\/p>/gi, '');
  // Older posts mark sections with a paragraph that is all bold (<p><b>Conclusion</b></p>)
  // instead of a heading tag: treat those as headings when the post has no real ones.
  if (!/<h[1-6]\b/i.test(src)) {
    src = src.replace(/<p>\s*<(strong|b)>([^<]{3,120})<\/\1>\s*(?:<br\s*\/?>\s*)?<\/p>/gi, '<h2>$2</h2>');
  }
  // The post's top heading level becomes <h2>; any deeper level becomes <h3> (sub-section).
  const top = Math.min(7, ...[...src.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1])));
  const html = src
    .replace(/<(strong|b|em|i)>\s*<\/\1>/gi, '')
    .replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, lvl, inner) => {
      const text = plain(inner);
      if (!text) return '';
      const level = Number(lvl) === top ? 2 : 3;
      let id = slug(text) || `section-${headings.length + 1}`;
      while (used.has(id)) id += '-x';
      used.add(id);
      headings.push({ id, text, level });
      return `<h${level} id="${id}">${text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</h${level}>`;
    })
    .replace(/<a ([^>]*?)target=['"]_blank['"]([^>]*)>/gi, '<a $1target="_blank" rel="noopener noreferrer"$2>');

  const post = posts.find((p) => p.id === b.id);
  return { ...post, html, headings };
};

/** Three other posts to read next: the next newer and older ones first, then the latest. */
export const related = (id, n = 3) => {
  const i = posts.findIndex((p) => p.id === id);
  const order = [posts[i + 1], posts[i - 1], ...posts].filter((p) => p && p.id !== id);
  return [...new Map(order.map((p) => [p.id, p])).values()].slice(0, n);
};
