import { subDays, formatISO } from 'date-fns';
import type { User, Notice } from './types';

export const users: User[] = [
  {
    id: 'user-1',
    name: 'Dr. Evelyn Reed',
    email: 'e.reed@university.edu',
    role: 'faculty',
    avatar: '/avatars/01.png',
  },
  {
    id: 'user-2',
    name: 'Alex Johnson',
    email: 'a.johnson@university.edu',
    role: 'student',
    avatar: '/avatars/02.png',
  },
];

export let notices: Notice[] = [
  {
    id: 'notice-1',
    title: 'Mid-Term Examination Schedule - Fall 2024',
    description: 'The schedule for the upcoming mid-term examinations for the Fall 2024 semester has been released. Please find the attached PDF for detailed timings and subjects.',
    category: 'Exams',
    postedBy: 'user-1',
    createdAt: formatISO(subDays(new Date(), 2)),
    updatedAt: formatISO(subDays(new Date(), 2)),
    fileName: 'Midterm_Schedule_Fall_2024.pdf',
    fileUrl: '#',
  },
  {
    id: 'notice-2',
    title: 'Annual Tech Fest "Innovate 2024" Announcement',
    description: 'Get ready for the biggest tech event of the year! Innovate 2024 is happening from Nov 15-17. Workshops, competitions, and guest lectures await. More details to follow.',
    category: 'Events',
    postedBy: 'user-1',
    createdAt: formatISO(subDays(new Date(), 5)),
    updatedAt: formatISO(subDays(new Date(), 5)),
  },
  {
    id: 'notice-3',
    title: 'Campus Placement Drive: TechCorp Inc.',
    description: 'TechCorp Inc. will be conducting a recruitment drive for final year students on October 28th. Interested students must register by October 25th. Eligibility criteria are attached.',
    category: 'Placement',
    postedBy: 'user-1',
    createdAt: formatISO(subDays(new Date(), 10)),
    updatedAt: formatISO(subDays(new Date(), 10)),
    fileName: 'TechCorp_JD.pdf',
    fileUrl: '#',
  },
  {
    id: 'notice-4',
    title: 'Library Closure for Maintenance',
    description: 'The central library will be closed for annual maintenance and system upgrades from October 20th to October 22nd. Online resources will remain accessible.',
    category: 'Academic',
    postedBy: 'user-1',
    createdAt: formatISO(subDays(new Date(), 12)),
    updatedAt: formatISO(subDays(new Date(), 12)),
  },
  {
    id: 'notice-5',
    title: 'Results for Spring 2024 Semester',
    description: 'The results for the Spring 2024 semester-end examinations have been published on the student portal.',
    category: 'Exams',
    postedBy: 'user-1',
    createdAt: formatISO(subDays(new Date(), 15)),
    updatedAt: formatISO(subDays(new Date(), 15)),
  },
  {
    id: 'notice-6',
    title: 'Guest Lecture on "AI in Modern Healthcare"',
    description: 'We are pleased to announce a guest lecture by Dr. Arin Gupta, a leading AI researcher, on the applications of AI in healthcare. The event is scheduled for November 5th in the main auditorium.',
    category: 'Events',
    postedBy: 'user-1',
    createdAt: formatISO(subDays(new Date(), 20)),
    updatedAt: formatISO(subDays(new Date(), 20)),
  },
];
