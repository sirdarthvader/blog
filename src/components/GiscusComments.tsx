import GiscusEmbed from './GiscusEmbed';
import s from './GiscusComments.module.css';

// GitHub Discussions comments under each post. Off unless the PUBLIC_GISCUS_* env vars are set.
// They are read here, while the page is built, and passed to the browser component.
const repo = process.env.PUBLIC_GISCUS_REPO;
const repoId = process.env.PUBLIC_GISCUS_REPO_ID;
const categoryId = process.env.PUBLIC_GISCUS_CATEGORY_ID;

export default function GiscusComments() {
  if (process.env.PUBLIC_GISCUS_DISABLED === 'true' || !repo || !repoId || !categoryId) return null;

  return (
    <div className={s.wrapper}>
      <p>Comments powered by GitHub Discussions</p>
      <GiscusEmbed
        config={{
          repo,
          'repo-id': repoId,
          category: process.env.PUBLIC_GISCUS_CATEGORY || 'General',
          'category-id': categoryId,
          mapping: process.env.PUBLIC_GISCUS_MAPPING || 'pathname',
          strict: '0',
          'reactions-enabled': '1',
          'emit-metadata': '0',
          'input-position': 'top',
          theme: process.env.PUBLIC_GISCUS_THEME || 'preferred_color_scheme',
          lang: 'en',
        }}
      />
    </div>
  );
}
