import type { Case, CaseGrouping, Goal } from './model.mjs';

interface Row { c: Pick<Case, 'id' | 'title'>; g: Pick<Goal, 'pointId'> }
export interface DirectoryScene<T> { id: string; title: string; rows: T[] }
interface DirectorySection<T> { module?: { id: string; title: string }; pending?: true; scenes: DirectoryScene<T>[] }

function originalScenes<T extends Row>(rows: readonly T[]): DirectoryScene<T>[] {
  const scenes = new Map<string, DirectoryScene<T>>();
  for (const row of rows) {
    let scene = scenes.get(row.c.id);
    if (!scene) {
      scene = { id: row.c.id, title: row.c.title, rows: [] };
      scenes.set(row.c.id, scene);
    }
    scene.rows.push(row);
  }
  return [...scenes.values()];
}

export function caseDirectory<T extends Row>(rows: readonly T[], grouping?: CaseGrouping) {
  const sections: DirectorySection<T>[] = [];
  if (!grouping) {
    sections.push({ scenes: originalScenes(rows) });
  } else {
    const byPoint = new Map(rows.map(row => [row.g.pointId, row]));
    const selected = new Map<string, DirectoryScene<T>>();
    for (const scene of grouping.scenes) {
      const members = scene.pointIds.flatMap(pointId => {
        const row = byPoint.get(pointId);
        return row ? [row] : [];
      });
      if (!members.length) continue;
      selected.set(scene.id, { id: 'scene:' + scene.id, title: scene.title, rows: members });
      for (const row of members) byPoint.delete(row.g.pointId);
    }
    if (grouping.modules) {
      for (const { id, title, sceneIds } of grouping.modules) {
        const scenes = sceneIds.flatMap(sceneId => {
          const scene = selected.get(sceneId);
          return scene ? [scene] : [];
        });
        if (scenes.length) sections.push({ module: { id, title }, scenes });
      }
    } else {
      sections.push({ scenes: [...selected.values()] });
    }
    if (byPoint.size) sections.push({ pending: true, scenes: originalScenes([...byPoint.values()]) });
  }
  const points = new Map<string, { section: DirectorySection<T>; scene: DirectoryScene<T> }>();
  for (const section of sections) {
    for (const scene of section.scenes) {
      for (const row of scene.rows) points.set(row.g.pointId, { section, scene });
    }
  }
  return { sections, points, scenes: sections.flatMap(section => section.scenes) };
}

export function directoryMarkdown(
  rows: readonly { c: Row['c']; g: Pick<Goal, 'pointId' | 'title'> }[],
  grouping: CaseGrouping,
  escape: (value: string) => string,
  pending: string,
): string[] {
  return caseDirectory(rows, grouping).sections.flatMap(section => {
    const title = section.module?.title ?? (section.pending ? pending : undefined);
    const heading = title ? '#### ' : '### ';
    return [
      ...(title ? ['### ' + escape(title), ''] : []),
      ...section.scenes.flatMap(scene => [
        heading + escape(scene.title), '',
        ...scene.rows.map(({ g }) => '- ' + escape(g.pointId + ' · ' + g.title)), '',
      ]),
    ];
  });
}
