import {
  BookOpen,
  BedDouble,
  CircleParking,
  DoorOpen,
  GraduationCap,
  HeartPulse,
  Landmark,
  Presentation,
  Trees,
  Trophy,
  Users,
  type LucideIcon,
  type LucideProps,
} from 'lucide-react'
import type { CategoryId } from '@/types/location'

export const CATEGORY_ICONS: Record<CategoryId, LucideIcon> = {
  academic: GraduationCap,
  hall: Presentation,
  library: BookOpen,
  administration: Landmark,
  student: Users,
  housing: BedDouble,
  sports: Trophy,
  health: HeartPulse,
  parking: CircleParking,
  entrance: DoorOpen,
  landmark: Trees,
}

export function CategoryIcon({ category, ...props }: { category: CategoryId } & LucideProps) {
  const Icon = CATEGORY_ICONS[category]
  return <Icon aria-hidden {...props} />
}
