import type { CaseGrouping, Goal } from '../contracts/model.mjs';
import { assertClosed, fail, safeIdentifier } from './common.mjs';
import { arrayValue, textValue, uniqueStrings } from './validation.mjs';

export function parseCaseGrouping(
  value: unknown,
  goals: readonly Pick<Goal, 'pointId' | 'planState'>[],
  resolve: (value: unknown) => string = point => safeIdentifier(point, 'grouped test point'),
): CaseGrouping {
  assertClosed(value, ['scenes', 'modules'], 'case grouping');
  const validPoints = new Set(goals.map(goal => goal.pointId));
  const sceneIds = new Set<string>();
  const groupedPoints = new Set<string>();
  const scenes = arrayValue(value.scenes, 'scenes').map(scene => {
    assertClosed(scene, ['id', 'title', 'pointIds'], 'case scene');
    const id = safeIdentifier(scene.id, 'scene ID');
    if (sceneIds.has(id)) fail('Duplicate scene ID: ' + id);
    sceneIds.add(id);
    const pointIds = arrayValue(scene.pointIds, 'scene points').map(point => {
      const pointId = resolve(point);
      if (!validPoints.has(pointId) || groupedPoints.has(pointId)) fail('Unknown or repeated grouped point: ' + pointId);
      groupedPoints.add(pointId);
      return pointId;
    });
    if (!pointIds.length) fail('A scene needs a test point: ' + id);
    return { id, title: textValue(scene.title, 'scene title'), pointIds };
  });
  if (!scenes.length) fail('Case grouping needs a scene.');
  const omitted = goals.find(goal => goal.planState === 'prepared' && !groupedPoints.has(goal.pointId));
  if (omitted) fail('Prepared test point must belong to a scene: ' + omitted.pointId);
  if (value.modules === undefined) return { scenes };

  const moduleIds = new Set<string>();
  const assignedScenes = new Set<string>();
  const modules = arrayValue(value.modules, 'case modules').map(module => {
    assertClosed(module, ['id', 'title', 'sceneIds'], 'case module');
    const id = safeIdentifier(module.id, 'module ID');
    if (moduleIds.has(id)) fail('Duplicate module ID: ' + id);
    moduleIds.add(id);
    const references = uniqueStrings(module.sceneIds, 'module scenes', true);
    if (!references.length) fail('A module needs a scene: ' + id);
    for (const sceneId of references) {
      if (!sceneIds.has(sceneId) || assignedScenes.has(sceneId)) fail('Unknown or repeated module scene: ' + sceneId);
      assignedScenes.add(sceneId);
    }
    return { id, title: textValue(module.title, 'module title'), sceneIds: references };
  });
  if (modules.length < 2) fail('A module directory needs at least two modules.');
  if (assignedScenes.size !== sceneIds.size) fail('Each scene in a module directory needs a module.');
  return { scenes, modules };
}
