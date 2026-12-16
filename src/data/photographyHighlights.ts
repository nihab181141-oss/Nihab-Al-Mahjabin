import natureHighlight from '../assets/images/photo_highlight_nature_1797407974587.jpg';
import architectureHighlight from '../assets/images/photo_highlight_architecture_1797407974491.jpg';
import birdHighlight from '../assets/images/photo_highlight_bird_1797407975733.jpg';
import streetHighlight from '../assets/images/photo_highlight_street_1797407973392.jpg';

export interface HomepageHighlightFrame {
  id: string;
  title: string;
  categoryLabel: string;
  imageUrl: string;
  aspectClass: string;
}

export const CURATED_HIGHLIGHT_FRAMES: HomepageHighlightFrame[] = [
  {
    id: 'highlight-nature',
    title: 'Morning Mist Across Highland Tea Slopes',
    categoryLabel: 'Nature',
    imageUrl: natureHighlight,
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'highlight-architecture',
    title: 'Afternoon Geometry in Sunlit Brick & Concrete',
    categoryLabel: 'Architecture',
    imageUrl: architectureHighlight,
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'highlight-bird',
    title: 'Quiet Kingfisher Above Still Morning Water',
    categoryLabel: 'Birds',
    imageUrl: birdHighlight,
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'highlight-street',
    title: 'Lantern Reflections on Rain-Slicked Evening Stones',
    categoryLabel: 'Street Photography',
    imageUrl: streetHighlight,
    aspectClass: 'aspect-[4/3]',
  },
];
