export type NoticeCategory = 'Academic' | 'Exams' | 'Events' | 'Placement';

export const noticeCategories: NoticeCategory[] = ['Academic', 'Exams', 'Events', 'Placement'];

export type Notice = {
  id: string;
  title: string;
  description: string;
  category: NoticeCategory;
  postedBy: string; // User ID or 'anonymous'
  createdAt: string; 
  updatedAt: string;
};
