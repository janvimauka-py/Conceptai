export * from './scientistTypes';
import { ScientistProfile } from './scientistTypes';
import { MATH_SCIENTISTS } from './scientists/mathScientists';
import { PHYSICS_SCIENTISTS } from './scientists/physicsScientists';
import { CS_SCIENTISTS } from './scientists/csScientists';
import { OTHER_SCIENTISTS } from './scientists/otherScientists';

export const SCIENTISTS_CATALOG: ScientistProfile[] = [
  ...MATH_SCIENTISTS,
  ...PHYSICS_SCIENTISTS,
  ...CS_SCIENTISTS,
  ...OTHER_SCIENTISTS,
];

// Helper search and filter utilities
export function getScientistById(id: string): ScientistProfile | undefined {
  return SCIENTISTS_CATALOG.find((s) => s.id === id);
}

export function getScientistsByCategory(category: string): ScientistProfile[] {
  if (category === 'all') return SCIENTISTS_CATALOG;
  return SCIENTISTS_CATALOG.filter((s) => s.category === category);
}

export function getIndianScientists(): ScientistProfile[] {
  return SCIENTISTS_CATALOG.filter((s) => s.tags.includes('Indian Pioneer'));
}

export function getWomenInScience(): ScientistProfile[] {
  return SCIENTISTS_CATALOG.filter((s) => s.tags.includes('Women in Science'));
}

export function getNobelScientists(): ScientistProfile[] {
  return SCIENTISTS_CATALOG.filter((s) => Boolean(s.nobelPrize));
}
