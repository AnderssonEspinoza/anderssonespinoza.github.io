import { marked } from 'marked';
import DOMPurify from 'dompurify';

marked.setOptions({
  gfm: true,
  breaks: true
});

export const renderCommentMarkdown = (input) => {
  const raw = String(input || '');
  const rendered = marked.parse(raw);
  return DOMPurify.sanitize(rendered, {
    USE_PROFILES: { html: true }
  });
};

