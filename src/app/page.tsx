import Shell from '@/components/Shell';
import SoundSwitch from '@/components/SoundSwitch';
import { getCollection } from '@/lib/content';
import { getTopPosts } from '@/lib/links';
import { pageMetadata, type PageMeta } from '@/lib/site';
import ListeningTo from './_home/ListeningTo';
import MithilaMemory from './_home/MithilaMemory';

const page: PageMeta = {
  title: 'Home',
  path: '/',
  description:
    'Ashish Nandan Singh is an engineer and writer keeping a public diary of ideas learned from first principles across programming, mathematics, physics, and systems.',
};

export const metadata = pageMetadata(page);

const track = (event: string, params: Record<string, string>) => ({
  'data-track': event,
  'data-track-params': JSON.stringify(params),
});

type SectionProps = { id: string; title: string; more: React.ReactNode; children: React.ReactNode };

/** A titled block with an "All ..." link on the right. */
function Section({ id, title, more, children }: SectionProps) {
  return (
    <section className="mt-12" aria-labelledby={id}>
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 id={id} className="text-xl font-medium text-heading">
          {title}
        </h2>
        {more}
      </div>
      {children}
    </section>
  );
}

const moreLink = 'text-md whitespace-nowrap text-muted';
const list = 'flex flex-col gap-[0.65rem]';
// Title with its date beside it; the date drops below on phones.
const row =
  'grid grid-cols-[1fr] gap-[0.15rem] text-copy min-[561px]:grid-cols-[minmax(0,1fr)_auto] min-[561px]:gap-4';
const rowDate = 'whitespace-nowrap text-muted';

export default function Home() {
  const posts = getTopPosts().slice(0, 8);
  const notes = getCollection('notes')
    .sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title))
    .slice(0, 8);

  return (
    <Shell page={page} wide>
      <div className="grid grid-cols-[1fr] items-start gap-12 min-[821px]:grid-cols-[minmax(0,40rem)_minmax(24rem,32rem)] min-[821px]:gap-[clamp(3.5rem,7vw,6rem)]">
        <div>
          <nav className="mb-9 flex flex-wrap gap-x-5 gap-y-1" aria-label="Pages">
            <a href="/library/">Library</a>
            <a href="/music/">Music</a>
            <a href="/chess/">Chess</a>
            <a href="/projects/">Projects</a>
          </nav>

          <h1 className="mb-9 text-[clamp(2.6rem,6vw,4.5rem)] leading-none font-medium text-heading">
            Ashish Nandan Singh
          </h1>

          <section className="leading-[1.75] [&_p]:mb-5" aria-label="Biography">
            <p className="[&_span]:block min-[561px]:[&_span]:inline">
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

          <ListeningTo />

          <Section
            id="blogs-heading"
            title="Writing"
            more={
              <a className={moreLink} href="/blog/" {...track('homepage_blog_click', { post: 'all_posts' })}>
                All writing
              </a>
            }
          >
            <div className={list}>
              {posts.map((post) => (
                <a
                  key={post.id}
                  className={row}
                  href={`/blog/${post.id}/`}
                  {...track('homepage_blog_click', { post: post.id })}
                >
                  <span>{post.data.title}</span>
                  <time className={rowDate} dateTime={post.data.publishedAt.toISOString()}>
                    {post.data.publishedAt.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </time>
                </a>
              ))}
            </div>
          </Section>

          <Section
            id="notes-heading"
            title="Notes"
            more={
              <a className={moreLink} href="/notes/" {...track('homepage_note_click', { note: 'all_notes' })}>
                All notes
              </a>
            }
          >
            <ul className="list-[square] columns-1 gap-x-10 pl-[1.1rem] min-[561px]:columns-2">
              {notes.map((note) => (
                <li key={note.id} className="mb-[0.55rem] break-inside-avoid pl-1">
                  <a href={`/notes/${note.id}/`} {...track('homepage_note_click', { note: note.id })}>
                    {note.data.title}
                  </a>
                </li>
              ))}
            </ul>
          </Section>

          <section className="mt-12 flex flex-wrap gap-x-4 gap-y-1 text-md" aria-label="Elsewhere">
            <a href="https://github.com/sirdarthvader" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a href="https://linkedin.com/in/ashish-nandan-singh" target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </section>
        </div>

        <aside
          className="mx-auto max-w-md pt-[0.4rem] min-[821px]:sticky min-[821px]:top-8 min-[821px]:mx-0 min-[821px]:max-w-none"
          aria-label="Madhubani memory"
        >
          <MithilaMemory variant="color" />
          <p className="mt-2 text-center text-sm text-muted">
            <SoundSwitch />
          </p>
        </aside>
      </div>
    </Shell>
  );
}
