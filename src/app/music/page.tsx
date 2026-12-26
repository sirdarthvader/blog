import HomeBackLink from '@/components/HomeBackLink';
import PageHeader from '@/components/PageHeader';
import Shell from '@/components/Shell';
import { pageMetadata, type PageMeta } from '@/lib/site';
import Listening from './Listening';

const page: PageMeta = {
  title: 'Music',
  path: '/music/',
  description: 'What Ashish Nandan Singh is listening to: the song that is on now, and this month’s top songs and artists.',
};

export const metadata = pageMetadata(page);

export default function MusicPage() {
  return (
    <Shell page={page}>
      <HomeBackLink />
      <PageHeader title="Music">What I&apos;m listening to, straight from my Spotify.</PageHeader>
      <Listening />
    </Shell>
  );
}
