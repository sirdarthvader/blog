import BackLink from '@/components/BackLink';
import { layoutMap } from '@/components/mind-map/layout';
import PageHeader from '@/components/PageHeader';
import Shell from '@/components/Shell';
import { pageMetadata, type PageMeta } from '@/lib/site';
import { getWriting } from './writing';
import WritingMap from './WritingMap';

const page: PageMeta = {
  title: 'Map',
  path: '/map/',
  description: 'Everything I have written and built, drawn as a map of how it connects.',
};

export const metadata = pageMetadata(page);

const { sections, links } = getWriting();
const wideMap = layoutMap(sections, links, { width: 920, height: 690, margin: 84, letter: 9, dot: 1.15, uneven: 0.8 });
const tallMap = layoutMap(sections, links, { width: 380, height: 690, margin: 56, letter: 6.9, dot: 0.85, uneven: 0.8 });

const groups = [
  { kind: 'blog', name: 'Posts' },
  { kind: 'projects', name: 'Projects' },
  { kind: 'notes', name: 'Notes' },
];

export default function MapPage() {
  return (
    <Shell page={page} wide>
      <BackLink href="/blog/">← Writing</BackLink>
      <PageHeader title="Map">How the things I write and build connect.</PageHeader>
      <WritingMap sections={sections} links={links} wide={wideMap} tall={tallMap} />

      {groups.map(({ kind, name }) => (
        <section key={kind} className="mt-14" aria-labelledby={kind}>
          <h2 id={kind} className="mb-6 text-xl font-medium text-heading">
            {name}
          </h2>
          <ul className="columns-[19rem_3] gap-x-12">
            {sections
              .filter((section) => section.kind === kind)
              .map((section) => (
                <li key={section.key} className="break-inside-avoid pb-6 leading-[1.45]">
                  <a href={section.items[0].href} className="text-heading decoration-transparent hover:decoration-muted">
                    {section.name}
                  </a>
                  <p className="mt-[0.2rem] text-md text-muted">{section.about}</p>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </Shell>
  );
}
