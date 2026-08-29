import { Factory } from 'lucide-react';
import EventPhotoGallery from './EventPhotoGallery';

const DEFAULT_PHOTOS = [
  {
    id: '1',
    url: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800&h=600&fit=crop',
    caption: 'New Industrial Technology Update',
  },
  {
    id: '2',
    url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&h=600&fit=crop',
    caption: 'Manufacturing System Upgrade',
  },
];

interface IndustrialUpdatesProps {
  isAdmin?: boolean;
}

export default function IndustrialUpdates({ isAdmin = false }: IndustrialVisitsProps) {
  return (
    <EventPhotoGallery
      storageKey="retech_industrial_updates_v1"
      defaultPhotos={DEFAULT_PHOTOS}
      isAdmin={isAdmin}
      icon={<Factory size={28} />}
      eyebrow="Industrial Development"
      title="Industrial Updates"
    />
  );
}
