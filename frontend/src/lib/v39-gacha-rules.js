import drawConfig from "../../../config/v39-gacha-draw.json";
import {canV39GachaRaceUseJob} from './v39-gacha-job-rules.js';
import {classData} from "./game-data-registry.js";
import {getV39PlayableRaceDefinitions} from "./v39-race-definitions.js";
import {buildV39UnitEntity,getV39InitialJobClasses} from "./v39-unit-creation-rules.js";

export const V39_GACHA_DRAW_COUNT = 6;
export const V39_GACHA_UNIT_LEVEL = 10;

function pickWeighted(rows, getWeight, random) {
  const total=rows.reduce((sum,row)=>sum+getWeight(row),0);
  let roll=random()*total;
  return rows.find(row=>(roll-=getWeight(row))<0)??rows.at(-1);
}

export function drawV39GachaUnits({random=Math.random}={}) {
  const tierOne = row => Number(row.Tire)===1 && Number(row.HP)>0;
  const tierOneNames = new Set(classData.filter(tierOne).map(row=>row.名前));
  const jobs = getV39InitialJobClasses().filter(tierOne);
  const races = getV39PlayableRaceDefinitions().filter(row=>tierOneNames.has(row.className));
  const jobsByRace=new Map(races.map(row=>[row.className,jobs.filter(job=>canV39GachaRaceUseJob(row.className,job.名前))]));
  const groups = drawConfig.rarityGroups.filter(({rate})=>rate>0).map(({rarity,rate,species=[],races:allowedRaces=[],speciesWeights={}})=>({
    rarity,rate,candidates:[
      ...species.filter(name=>tierOneNames.has(name)).map(name=>({race:name,name,className:name,raceOnly:true,weight:speciesWeights[name]??1})),
      ...races.filter(row=>allowedRaces.includes(row.className)&&jobsByRace.get(row.className).length).map(row=>({
        race:row.key,name:row.name,jobChoices:jobsByRace.get(row.className),weight:speciesWeights[row.className]??1
      }))
    ].filter(({weight})=>weight>0)
  }));
  if(!groups.length||groups.some(group=>!group.candidates.length))return [];

  const pick=rows=>rows[Math.min(rows.length-1,Math.floor(random()*rows.length))];
  return Array.from({length:V39_GACHA_DRAW_COUNT},(_,index)=>{
    const group=pickWeighted(groups,row=>row.rate,random);
    const {race,name,className,raceOnly=false,jobChoices}=pickWeighted(group.candidates,row=>row.weight,random);
    const drawnClass=jobChoices?pick(jobChoices).名前:className;
    const unit=buildV39UnitEntity({
      id:`gacha-unit-${index+1}`,name,race,className:drawnClass,level:V39_GACHA_UNIT_LEVEL,
      unitType:raceOnly?"通常ユニット":"ヒーロー",isMob:raceOnly,isNamed:false,raceOnly
    });
    return {...unit,gachaRarity:group.rarity};
  });
}
