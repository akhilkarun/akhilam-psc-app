import {
  Bell,
  Bookmark,
  BookOpen,
  Brain,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Files,
  Flame,
  GraduationCap,
  House,
  Newspaper,
  Trophy,
  UserRound,
  UsersRound,
} from 'lucide-react-native';
import type { DashboardIconName } from '../../types/dashboard';

export function DashboardIcon({
  name,
  color = '#4F46E5',
  size = 20,
  strokeWidth = 2,
}: {
  name: DashboardIconName;
  color?: string;
  size?: number;
  strokeWidth?: number;
}) {
  switch (name) {
    case 'book':
    case 'learn':
      return <BookOpen size={size} color={color} strokeWidth={strokeWidth} />;
    case 'clipboard':
      return <ClipboardList size={size} color={color} strokeWidth={strokeWidth} />;
    case 'practice':
      return <ClipboardCheck size={size} color={color} strokeWidth={strokeWidth} />;
    case 'file':
      return <Files size={size} color={color} strokeWidth={strokeWidth} />;
    case 'newspaper':
      return <Newspaper size={size} color={color} strokeWidth={strokeWidth} />;
    case 'zap':
      return <Brain size={size} color={color} strokeWidth={strokeWidth} />;
    case 'cap':
      return <GraduationCap size={size} color={color} strokeWidth={strokeWidth} />;
    case 'bookmark':
      return <Bookmark size={size} color={color} strokeWidth={strokeWidth} />;
    case 'users':
    case 'community':
      return <UsersRound size={size} color={color} strokeWidth={strokeWidth} />;
    case 'bell':
      return <Bell size={size} color={color} strokeWidth={strokeWidth} />;
    case 'clock':
      return <Clock size={size} color={color} strokeWidth={strokeWidth} />;
    case 'trophy':
      return <Trophy size={size} color={color} strokeWidth={strokeWidth} />;
    case 'flame':
      return <Flame size={size} color={color} strokeWidth={strokeWidth} />;
    case 'home':
      return <House size={size} color={color} strokeWidth={strokeWidth} />;
    case 'profile':
    default:
      return <UserRound size={size} color={color} strokeWidth={strokeWidth} />;
  }
}
