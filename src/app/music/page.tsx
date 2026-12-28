import HomeBackLink from '@/components/HomeBackLink';
import PageHeader from '@/components/PageHeader';
import Shell from '@/components/Shell';
import { pageMetadata, type PageMeta } from '@/lib/site';
import Listening from './Listening';

const page: PageMeta = {
  title: 'Music',
  path: '/music/',
  description: 'What I’m listening to now, my top songs and artists this month, and a pond where you can leave me a song.',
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
