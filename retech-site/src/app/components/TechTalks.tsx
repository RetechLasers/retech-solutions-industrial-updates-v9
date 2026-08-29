import { Star } from 'lucide-react';
import EventPhotoGallery from './EventPhotoGallery';

const DEFAULT_PHOTOS = [
  {
    id: '1',
    url: 'https://images.unsplash.com/photo-1560439514-4e9645039924?w=800&h=600&fit=crop',
    caption: 'Guest Lecture on AI & Machine Learning',
  },
  {
    id: '2',
    url: 'https://images.unsplash.com/photo-1591115765373-5207764f72e7?w=800&h=600&fit=crop',
    caption: 'Industry Expert Talk on Cloud Computing',
  },
];

interface TechTalksProps {
  isAdmin?: boolean;
}

export default function TechTalks({ isAdmin = false }: TechTalksProps) {
  return (
    <EventPhotoGallery
      storageKey="retech_techtalks_v1"
      defaultPhotos={DEFAULT_PHOTOS}
      isAdmin={isAdmin}
      icon={<Star size={28} />}
      eyebrow="Knowledge Sharing"
      title="Tech Talks"
    />
  );
}
