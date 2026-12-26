import MithilaMemory from '@/components/MithilaMemory';
import Shell from '@/components/Shell';
import { getAllStories } from '@/lib/contentGraph';
import { getCollection } from '@/lib/content';
import { pageMetadata, type PageMeta } from '@/lib/site';
import s from './home.module.css';

const page: PageMeta = {
  title: 'Home',
  path: '/',
  description:
    'Ashish Nandan Singh is an engineer and writer keeping a public diary of ideas learned from first principles across programming, mathematics, physics, and systems.',
};

export const metadata = pageMetadata(page);

const mediumArticles = [
  {
    title: 'An intro to Webpack: what it is and how to use it',
    href: 'https://medium.com/free-code-camp/an-intro-to-webpack-what-it-is-and-how-to-use-it-8304ecdc3c60',
    date: 'January 2019',
  },
  {
    title: 'How to deploy a React app with an Express server on Heroku',
    href: 'https://medium.com/free-code-camp/how-to-deploy-a-react-app-with-an-express-server-on-heroku-32244fe5a250',
    date: 'December 2018',
  },
  {
    title: 'Learn how to manipulate the DOM by building a simple JavaScript color game',
    href: 'https://medium.com/free-code-camp/learn-how-to-manipulate-the-dom-by-building-a-simple-javascript-color-game-1a3aec1d109a',
    date: 'June 2018',
  },
];

const track = (event: string, params: Record<string, string>) => ({
  'data-track': event,
  'data-track-params': JSON.stringify(params),
});

export default function Home() {
  const allPosts = getCollection('blog');
  const stories = getAllStories(allPosts)
    .sort((a, b) => (b.updatedAt?.valueOf() ?? 0) - (a.updatedAt?.valueOf() ?? 0))
    .slice(0, 3);
  const posts = allPosts
    .filter((post) => !post.data.story)
    .sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf())
    .slice(0, 8);
  const notes = getCollection('notes')
    .sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title))
    .slice(0, 8);

  return (
    <Shell page={page} wide>
      <div className={s.grid}>
        <div>
          <h1>Ashish Nandan Singh</h1>

          <section className={`${s.section} ${s.bio}`} aria-label="Biography">
            <p className={s.lead}>
              <span>I am a professional key presser.</span>{' '}
              <span>I write programs for a living, and I learn and teach to actually live.</span>
            </p>

            <p>
              This site is my <mark>diary</mark> for things I&apos;m trying to understand. I learn from{' '}
              <mark>first principles</mark>: I start from the basic problem, build up slowly, and only trust an
              abstraction once I&apos;ve seen what it hides.
            </p>

            <p>
              Right now that&apos;s mostly frameworks. At{' '}
              <a href="https://www.cvent.com" target="_blank" rel="noopener noreferrer">
                Cvent
              </a>{' '}
              I work on an <mark>internal framework</mark> for building web apps with <mark>Next.js</mark>,{' '}
              <mark>Nx</mark> and <mark>AWS CDK</mark>. At home I&apos;m building Fluffy, a small React framework named
              after my dog, to see how tools like Next.js work underneath.
            </p>

            <p>
              The curiosity doesn&apos;t stop at code: <mark>mathematics</mark> and <mark>physics</mark> get the same
              treatment.
            </p>
          </section>

          <section className={s.section} aria-labelledby="notes-heading">
            <div className={s.headingRow}>
              <h2 id="notes-heading">Notes</h2>
              <a href="/notes/" {...track('homepage_note_click', { note: 'all_notes' })}>
                All notes
              </a>
            </div>
            <ul className={s.linkList}>
              {notes.map((note) => (
                <li key={note.id}>
                  <a href={`/notes/${note.id}/`} {...track('homepage_note_click', { note: note.id })}>
                    {note.data.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {stories.length > 0 && (
            <section className={s.section} aria-labelledby="stories-heading">
              <div className={s.headingRow}>
                <h2 id="stories-heading">Stories</h2>
                <a href="/stories/">All stories</a>
              </div>
              <div className={s.blogList}>
                {stories.map((story) => (
                  <a key={story.id} className={s.blogLink} href={story.href}>
                    <span>{story.title}</span>
                    <time>
                      {story.chapterCount} {story.chapterCount === 1 ? 'chapter' : 'chapters'}
                    </time>
                  </a>
                ))}
              </div>
            </section>
          )}

          <section className={s.section} aria-labelledby="blogs-heading">
            <div className={s.headingRow}>
              <h2 id="blogs-heading">Writing</h2>
              <a href="/blog/" {...track('homepage_blog_click', { post: 'all_posts' })}>
                All writing
              </a>
            </div>
            <div className={s.blogList}>
              {posts.map((post) => (
                <a
                  key={post.id}
                  className={s.blogLink}
                  href={`/blog/${post.id}/`}
                  {...track('homepage_blog_click', { post: post.id })}
                >
                  <span>{post.data.title}</span>
                  <time dateTime={post.data.publishedAt.toISOString()}>
                    {post.data.publishedAt.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </time>
                </a>
              ))}
            </div>
          </section>

          <section className={s.section} aria-labelledby="medium-heading">
            <div className={s.headingRow}>
              <h2 id="medium-heading">From Medium</h2>
              <a href="/notes/medium-archive/">Full archive</a>
            </div>
            <div className={s.blogList}>
              {mediumArticles.map((article) => (
                <a
                  key={article.href}
                  className={s.blogLink}
                  href={article.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  {...track('medium_archive_click', { article: article.title })}
                >
                  <span>{article.title}</span>
                  <time>{article.date}</time>
                </a>
              ))}
            </div>
          </section>

          <section className={`${s.section} ${s.smallLinks}`} aria-label="Elsewhere">
            <a href="/about/">About</a>
            <a href="/library/">Library</a>
            <a href="/projects/">Projects</a>
            <a href="https://github.com/sirdarthvader" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a href="https://linkedin.com/in/ashish-nandan-singh" target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </section>
        </div>

        <aside className={s.memoryPanel} aria-label="Madhubani memory">
          <MithilaMemory variant="color" />
        </aside>
      </div>
    </Shell>
  );
}
