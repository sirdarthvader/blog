// /stories/ and /stories/<id>/ share one route. A static export needs every dynamic
// route to build at least one page, and the index is that page while all stories are drafts.
import { getCollection } from '@/lib/content';
import { getAllStories } from '@/lib/contentGraph';
import { pageMetadata } from '@/lib/site';
import StoriesIndex, { storiesIndexPage } from './StoriesIndex';
import StoryPage, { storyFor } from './StoryPage';

type Params = { params: Promise<{ story?: string[] }> };

export const dynamicParams = false;

export function generateStaticParams() {
  const stories = getAllStories(getCollection('blog'));
  return [{ story: [] }, ...stories.map((story) => ({ story: [story.id] }))];
}

export async function generateMetadata({ params }: Params) {
  const [id] = (await params).story ?? [];
  return pageMetadata(id ? storyFor(id).page : storiesIndexPage());
}

export default async function Stories({ params }: Params) {
  const [id] = (await params).story ?? [];
  return id ? <StoryPage id={id} /> : <StoriesIndex />;
}
