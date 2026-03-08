export type Source =
  | 'melolo'
  | 'dramabox'
  | 'reelshort'
  | 'freereels'
  | 'netshort'
  | 'meloshort'
  | 'goodshort'
  | 'dramawave';

export type DramaCard = {
  id: string;
  title: string;
  cover: string;
  description?: string;
  source: Source;
};

export type DramaDetail = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  episodes: Array<{ id: string; label: string }>;
  cover: string;
  source: Source;
};
