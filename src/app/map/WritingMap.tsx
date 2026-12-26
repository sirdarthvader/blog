'use client';
// The writing's mind map: a dot for each page and each part of it, and what the panel says about them.
import type { MapLayout } from '@/components/mind-map/layout';
import MindMap, { Item, otherEnd, SectionLink, type OnPick } from '@/components/mind-map/MindMap';
import type { WritingLink, WritingSection } from './writing';

type Props = { sections: WritingSection[]; links: WritingLink[]; wide: MapLayout; tall: MapLayout };

const KINDS = { blog: 'Posts', projects: 'Projects', notes: 'Notes' };
const READ = { blog: 'Read the post', projects: 'See the project', notes: 'Read the note' };

export default function WritingMap({ sections, links, wide, tall }: Props) {
  const all = sections.flatMap((section) => section.items.map((item) => ({ ...item, section })));
  const byId = new Map(all.map((item) => [item.id, item]));
  const isPage = (id: string) => byId.get(id)!.section.key === id;

  const highlights = Object.entries(KINDS).map(([key, name]) => {
    const items = all.filter((item) => item.section.kind === key).map((item) => item.id);
    return { key, name, items, links: links.filter((l) => items.includes(l.from) && items.includes(l.to)) };
  });

  const listed = (id: string, onPick: OnPick, note?: string) => {
    const item = byId.get(id)!;
    return <Item key={id} id={id} title={item.title} color={item.section.color} note={note} onPick={onPick} />;
  };

  return (
    <MindMap
      sections={sections}
      links={links}
      wide={wide}
      tall={tall}
      description={`Map of ${sections.length} posts, projects and notes, with ${links.length} links between them. They are all listed further down the page.`}
      searchLabel="Find a post or a topic"
      search={(words) =>
        all
          .filter(({ id, title, section }) =>
            `${title} ${isPage(id) ? section.tags.join(' ') : ''}`.toLowerCase().includes(words),
          )
          .map(({ id, section }) => ({ id, note: isPage(id) ? section.about : section.name }))
      }
      nothingFound="Haven't written about that"
      highlights={highlights}
      surprises={sections.filter((section) => section.kind === 'blog').map((section) => section.key)}
      untitled={sections.map((section) => section.key)}
      intro={
        <>
          <h2>Pick a dot</h2>
          <p>Each colour is something I wrote or built. The big dot is the page, and the small ones are the parts of it.</p>
          <p>A line means one links to the other. Pick a dot to see where, and to go and read it.</p>
        </>
      }
      itemDetails={(id, onPick) => {
        const { section, title, about, href } = byId.get(id)!;
        const out = links.filter((link) => link.from === id);
        const back = links.filter((link) => link.to === id);
        return (
          <>
            {!isPage(id) && <SectionLink section={section} onPick={onPick} />}
            <h2>{title}</h2>
            {about && <p>{about}</p>}
            <p>
              <a href={href}>{isPage(id) ? READ[section.kind] : href.startsWith('/') ? 'Read this part' : 'Read it on Medium'}</a>
            </p>
            {[
              { name: 'Links to', own: out },
              { name: 'Linked from', own: back },
            ].map(
              ({ name, own }) =>
                own.length > 0 && (
                  <div key={name}>
                    <h3>{name}</h3>
                    <ul>
                      {own.map((link) => {
                        const other = otherEnd(link, id);
                        const where = isPage(other) ? '' : `In ${byId.get(other)!.section.name}. `;
                        return listed(other, onPick, where + (link.why && `“${link.why}”`));
                      })}
                    </ul>
                  </div>
                ),
            )}
            {isPage(id) && section.items.length > 1 && (
              <>
                <h3>Parts</h3>
                <ul>{section.items.slice(1).map((item) => listed(item.id, onPick))}</ul>
              </>
            )}
          </>
        );
      }}
      sectionDetails={(key, onPick) => {
        const section = sections.find((item) => item.key === key)!;
        return (
          <>
            <h2>{section.name}</h2>
            <p>{section.about}</p>
            <p>
              <a href={section.items[0].href}>{READ[section.kind]}</a>
            </p>
            <ul>{section.items.slice(1).map((item) => listed(item.id, onPick))}</ul>
          </>
        );
      }}
      highlightDetails={(key, onPick) => (
        <>
          <h2>{KINDS[key as keyof typeof KINDS]}</h2>
          <ul>{sections.filter((s) => s.kind === key).map((s) => listed(s.key, onPick, s.about))}</ul>
        </>
      )}
    />
  );
}
