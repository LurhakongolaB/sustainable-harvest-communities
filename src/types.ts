/**
 * Types and Interfaces for Sustainable Harvest Communities (SUHACO)
 */

export type UserRole = 'Super Admin' | 'Admin' | 'Content Manager';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface Activity {
  title: string;
  description: string;
}

export interface Program {
  id: string;
  title: string;
  description: string;
  category: 'women_empowerment' | 'livelihood' | 'leadership' | 'education';
  activities: Activity[];
  iconName: string; // lucide icon name
  imageUrl: string;
  beneficiaries: string;
}

export interface ProjectLocation {
  id: string;
  name: string;
  coordinates: [number, number]; // [lat, lng]
  intervention: string;
  description: string;
  beneficiaryCount: number;
  status: 'active' | 'completed' | 'planned';
  imageUrl: string;
}

export interface Testimonial {
  id: string;
  name: string;
  context: string; // e.g. "Kakuma 3 Resident", "VSLA Member"
  quote: string;
  imageUrl?: string;
  approved: boolean;
  date: string;
}

export interface ImpactStats {
  beneficiariesReached: number;
  womenEmpowered: number;
  studentsSupported: number;
  communityLeadersTrained: number;
  poultryProjectsEstablished: number;
  vslaGroupsFormed: number;
  updatedAt: string;
}

export interface VolunteerTask {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  status: 'to_do' | 'in_progress' | 'completed';
  category: string;
  assignedBy: string;
  updatedAt?: string;
}

export interface VolunteerApplication {
  id: string;
  name: string;
  email: string;
  phone: string;
  interests: string[];
  skills: string;
  status: 'pending' | 'reviewed' | 'approved' | 'rejected';
  date: string;
  password?: string;
  tasks?: VolunteerTask[];
}

export interface DonationRecord {
  id: string;
  donorName: string;
  donorEmail: string;
  amount: number;
  frequency: 'once' | 'monthly';
  status: 'completed' | 'pending';
  date: string;
  comments?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'answered';
  date: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  status: 'active' | 'unsubscribed';
  date: string;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  date: string;
}
