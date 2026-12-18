import {
  Home,
  Info,
  Users,
  UserPlus,
  Award,
  Calendar,
  Image as ImageIcon,
  Briefcase,
  Megaphone,
  Mail,
  type LucideIcon,
} from 'lucide-react';

export interface SidebarNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const COMMUNITY_SIDEBAR_ITEMS: SidebarNavItem[] = [
  { label: 'Overview', href: '/', icon: Home },
  { label: 'About Bhatiya Parivar', href: '/about', icon: Info },
  { label: 'Family Directory', href: '/families', icon: Users },
  { label: 'Family Registration', href: '/family/register', icon: UserPlus },
  { label: 'Yuva Committee', href: '/yuva-committee', icon: Award },
  { label: 'Events & Celebrations', href: '/events', icon: Calendar },
  { label: 'Photo Gallery', href: '/gallery', icon: ImageIcon },
  { label: 'Jobs & Careers', href: '/jobs', icon: Briefcase },
  { label: 'Announcements', href: '/#announcements', icon: Megaphone },
  { label: 'Contact', href: '/#contact', icon: Mail },
];

export interface TocSectionItem {
  id: string;
  label: string;
}

export interface QuickAccessLink {
  label: string;
  href: string;
  iconName: 'user-plus' | 'log-in' | 'users' | 'shield' | 'calendar' | 'briefcase' | 'image' | 'wallet';
}

export interface PageContextConfig {
  sectionsTitle?: string;
  sections: TocSectionItem[];
  quickAccess: QuickAccessLink[];
}

export function getPageContextConfig(pathname: string): PageContextConfig {
  if (pathname === '/') {
    return {
      sectionsTitle: 'On This Page',
      sections: [
        { id: 'welcome', label: 'Welcome' },
        { id: 'community-stats', label: 'Community Highlights' },
        { id: 'latest-updates', label: 'Latest Updates' },
        { id: 'upcoming-events', label: 'Upcoming Events' },
        { id: 'yuva-committee', label: 'Yuva Committee' },
        { id: 'family-highlights', label: 'Family Highlights' },
        { id: 'latest-jobs', label: 'Job Opportunities' },
        { id: 'announcements', label: 'Announcements' },
        { id: 'contact', label: 'Contact' },
      ],
      quickAccess: [
        { label: 'Family Registration', href: '/family/register', iconName: 'user-plus' },
        { label: 'Family Member Login', href: '/family/login', iconName: 'log-in' },
        { label: 'Yuva Committee Register', href: '/yuva-committee/register', iconName: 'users' },
        { label: 'Yuva Committee Login', href: '/yuva-committee/login', iconName: 'shield' },
      ],
    };
  }

  if (pathname.startsWith('/about')) {
    return {
      sectionsTitle: 'On This Page',
      sections: [
        { id: 'about-hero', label: 'About Bhatiya Parivar' },
        { id: 'who-we-are', label: 'Who We Are' },
        { id: 'core-values', label: 'Our Core Values' },
        { id: 'culture-traditions', label: 'Culture & Traditions' },
        { id: 'community-highlights', label: 'Community Highlights' },
        { id: 'community-leadership', label: 'Community Leadership' },
        { id: 'join-community', label: 'Join Our Community' },
      ],
      quickAccess: [
        { label: 'Family Registration', href: '/family/register', iconName: 'user-plus' },
        { label: 'Family Member Login', href: '/family/login', iconName: 'log-in' },
        { label: 'Yuva Committee', href: '/yuva-committee', iconName: 'users' },
        { label: 'Events & Celebrations', href: '/events', iconName: 'calendar' },
      ],
    };
  }

  if (pathname.startsWith('/families')) {
    return {
      sectionsTitle: 'Directory Guide',
      sections: [
        { id: 'directory-header', label: 'Family Directory' },
        { id: 'directory-filters', label: 'Search & City Filter' },
        { id: 'directory-list', label: 'Approved Households' },
      ],
      quickAccess: [
        { label: 'Family Registration', href: '/family/register', iconName: 'user-plus' },
        { label: 'Family Member Login', href: '/family/login', iconName: 'log-in' },
        { label: 'Yuva Committee', href: '/yuva-committee', iconName: 'users' },
      ],
    };
  }

  if (pathname.startsWith('/events')) {
    return {
      sectionsTitle: 'Events Navigation',
      sections: [
        { id: 'events-header', label: 'Events & Celebrations' },
        { id: 'events-grid', label: 'Published Events' },
      ],
      quickAccess: [
        { label: 'All Events', href: '/events', iconName: 'calendar' },
        { label: 'Photo Gallery', href: '/gallery', iconName: 'image' },
        { label: 'Family Registration', href: '/family/register', iconName: 'user-plus' },
      ],
    };
  }

  if (pathname.startsWith('/jobs')) {
    return {
      sectionsTitle: 'Career Categories',
      sections: [
        { id: 'jobs-header', label: 'Career Opportunities' },
        { id: 'jobs-filters', label: 'Filter & Search' },
        { id: 'jobs-list', label: 'Active Openings' },
      ],
      quickAccess: [
        { label: 'All Opportunities', href: '/jobs', iconName: 'briefcase' },
        { label: 'Government Jobs', href: '/jobs?category=government', iconName: 'shield' },
        { label: 'Private Jobs', href: '/jobs?category=private', iconName: 'users' },
        { label: 'Family Registration', href: '/family/register', iconName: 'user-plus' },
      ],
    };
  }

  if (
    pathname.startsWith('/yuva-committee') ||
    pathname.startsWith('/members') ||
    pathname.startsWith('/contributions')
  ) {
    return {
      sectionsTitle: 'Committee Sections',
      sections: [
        { id: 'committee-header', label: 'Overview' },
        { id: 'committee-leadership', label: 'Office Bearers' },
        { id: 'committee-initiatives', label: 'Initiatives & Seva' },
      ],
      quickAccess: [
        { label: 'Committee Registration', href: '/yuva-committee/register', iconName: 'user-plus' },
        { label: 'Committee Login', href: '/yuva-committee/login', iconName: 'shield' },
        { label: 'Members Directory', href: '/members', iconName: 'users' },
        { label: 'Monthly Contributions', href: '/contributions', iconName: 'wallet' },
      ],
    };
  }

  return {
    sectionsTitle: 'On This Page',
    sections: [],
    quickAccess: [
      { label: 'Family Registration', href: '/family/register', iconName: 'user-plus' },
      { label: 'Family Member Login', href: '/family/login', iconName: 'log-in' },
      { label: 'Yuva Committee Login', href: '/yuva-committee/login', iconName: 'shield' },
    ],
  };
}
