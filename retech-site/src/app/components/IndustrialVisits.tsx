import { Factory } from 'lucide-react';
import EventPhotoGallery from './EventPhotoGallery';

const DEFAULT_PHOTOS = [
  {
    id: '1',
    url: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800&h=600&fit=crop',
    caption: 'Industrial Visit to Tech Company',
  },
  {
    id: '2',
    url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&h=600&fit=crop',
    caption: 'Manufacturing Plant Visit',
  },
];

interface IndustrialVisitsProps {
  isAdmin?: boolean;
}

export default function IndustrialVisits({ isAdmin = false }: IndustrialVisitsProps) {
  return (
    <EventPhotoGallery
      storageKey="retech_industrial_visits_v1"
      defaultPhotos={DEFAULT_PHOTOS}
      isAdmin={isAdmin}
      icon={<Factory size={28} />}
      eyebrow="Industry Exposure"
      title="Industrial Visits"
    />
  );
}
