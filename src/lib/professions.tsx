import {
  Box,
  Camera,
  Code2,
  Compass,
  Feather,
  Film,
  LayoutDashboard,
  Megaphone,
  PenTool,
  Sparkles,
  TrendingUp,
  User,
  Workflow,
  type LucideIcon,
} from 'lucide-react'

const icons: Record<string, LucideIcon> = {
  film: Film,
  sparkles: Sparkles,
  pen: PenTool,
  layout: LayoutDashboard,
  code: Code2,
  camera: Camera,
  megaphone: Megaphone,
  trending: TrendingUp,
  box: Box,
  feather: Feather,
  workflow: Workflow,
  compass: Compass,
  user: User,
}

export function professionIcon(key: string): LucideIcon {
  return icons[key] ?? Compass
}
