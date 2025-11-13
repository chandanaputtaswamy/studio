import type { Timestamp } from "firebase/firestore";

export type UserRole = 'student' | 'faculty';

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
};

export type NoticeCategory = 'Academic' | 'Exams' | 'Events' | 'Placement';

export const noticeCategories: NoticeCategory[] = ['Academic', 'Exams', 'Events', 'Placement'];

export type Notice = {
  id: string;
  title: string;
  description: string;
  category: NoticeCategory;
  fileUrl?: string;
  fileName?: string;
  postedBy: string; // User ID
  createdAt: string; // Should be a server timestamp on write
  updatedAt: string;
};
