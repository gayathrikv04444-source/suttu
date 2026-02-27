export interface Confession {
  id: number;
  content: string;
  nickname: string;
  image_url: string | null;
  category: string;
  likes_count: number;
  created_at: string;
}

export interface Comment {
  id: number;
  confession_id: number;
  content: string;
  nickname: string;
  is_author: number;
  created_at: string;
}
