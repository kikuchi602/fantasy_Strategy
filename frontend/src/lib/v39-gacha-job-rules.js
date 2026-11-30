import {classData} from './game-data-registry.js';
import {isV39ProfessionClassRow} from './v39-class-rules.js';
import {resolveV39RaceDefinition} from './v39-race-definitions.js';
import jobsByRace from '../../../config/v39-gacha-job-aptitudes.json';

const professionNames=new Set(classData.filter(isV39ProfessionClassRow).map(row=>row.名前));

export function canV39GachaRaceUseJob(race,job) {
  const canonicalRace=resolveV39RaceDefinition(race)?.className||race;
  const allowed=jobsByRace[canonicalRace];
  return !Array.isArray(allowed)||allowed.includes(job);
}

export function getV39GachaDisallowedJobs(race,levelsByClass) {
  return Object.entries(levelsByClass).filter(([name,level])=>
    level>0&&professionNames.has(name)&&!canV39GachaRaceUseJob(race,name)
  ).map(([name])=>name);
}
