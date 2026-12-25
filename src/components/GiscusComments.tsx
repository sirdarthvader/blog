import s from './GiscusComments.module.css';

// GitHub Discussions comments under each post. Off unless the PUBLIC_GISCUS_* env vars are set.
const repo = process.env.PUBLIC_GISCUS_REPO;
const repoId = process.env.PUBLIC_GISCUS_REPO_ID;
const category = process.env.PUBLIC_GISCUS_CATEGORY || 'General';
const categoryId = process.env.PUBLIC_GISCUS_CATEGORY_ID;
const mapping = process.env.PUBLIC_GISCUS_MAPPING || 'pathname';
const theme = process.env.PUBLIC_GISCUS_THEME || 'preferred_color_scheme';
const commentsEnabled = process.env.PUBLIC_GISCUS_DISABLED !== 'true' && repo && repoId && categoryId;

export default function GiscusComments() {
  if (!commentsEnabled) return null;

  return (
    <div className={s.wrapper}>
      <p>Comments powered by GitHub Discussions</p>
      {/* Giscus puts its iframe in the .giscus element. */}
      <div className="giscus" />
      <script
        src="https://giscus.app/client.js"
        data-repo={repo}
        data-repo-id={repoId}
        data-category={category}
        data-category-id={categoryId}
        data-mapping={mapping}
        data-strict="0"
        data-reactions-enabled="1"
        data-emit-metadata="0"
        data-input-position="top"
        data-theme={theme}
        data-lang="en"
        crossOrigin="anonymous"
        async
      />
    </div>
  );
}
