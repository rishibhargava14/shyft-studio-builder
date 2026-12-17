export interface Section { id: string; factRefs: string[] }

export const affectedSections = (sections: Section[], factIds: string[]) =>
  sections.filter(s => s.factRefs.some(r => factIds.includes(r))).map(s => s.id);

/** Repoints only the sections that used the old fact; all others are returned untouched. */
export function patchRefs<S extends Section>(sections: S[], oldId: string, newId: string) {
  const affected = affectedSections(sections, [oldId]);
  return {
    affected,
    sections: sections.map(s => affected.includes(s.id) ? { ...s, factRefs: s.factRefs.map(r => r === oldId ? newId : r) } : s),
  };
}
