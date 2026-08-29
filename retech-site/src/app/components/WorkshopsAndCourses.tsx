import { Sparkles } from 'lucide-react';
import EventPhotoGallery from './EventPhotoGallery';

const DEFAULT_PHOTOS = [
  {
    id: '1',
    url: 'https://images.unsplash.com/photo-1540317580384-e5d43616b9aa?w=800&h=600&fit=crop',
    caption: 'Python Programming Workshop',
  },
  {
    id: '2',
    url: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&h=600&fit=crop',
    caption: 'Data Science Value Added Course',
  },
];

interface WorkshopsAndCoursesProps {
  isAdmin?: boolean;
}

export default function WorkshopsAndCourses({ isAdmin = false }: WorkshopsAndCoursesProps) {
  return (
    <EventPhotoGallery
      storageKey="retech_workshops_v1"
      defaultPhotos={DEFAULT_PHOTOS}
      isAdmin={isAdmin}
      icon={<Sparkles size={28} />}
      eyebrow="Skill Enhancement"
      title="Workshops & Value Added Courses"
    />
  );
}
