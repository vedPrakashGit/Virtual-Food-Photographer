export enum PhotoStyle {
  RUSTIC = 'Rustic/Dark',
  BRIGHT = 'Bright/Modern',
  SOCIAL = 'Social Media (Top-down)'
}

export enum ImageResolution {
  ONE_K = '1K',
  TWO_K = '2K',
  FOUR_K = '4K'
}

export interface Dish {
  id: string;
  name: string;
  description: string;
  status: 'idle' | 'generating' | 'completed' | 'error';
  imageUrl?: string; // base64
  error?: string;
}

export interface GeneratedImageResponse {
  imageUrl: string;
}

export interface ParsedMenuResponse {
  dishes: { name: string; description: string }[];
}
