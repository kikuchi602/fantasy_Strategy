import config from '../../../config/v39-gacha-fusion-recipes.json';
import {getGameDataRows} from './game-data-registry.js';

function materialLabel({type,name,operator,value,count,attribute}){
  if(type==='animalArtworkVariant')return `${attribute}の派生画像がある動物 ×${count}`;
  if(type==='baseStat')return `基礎${name} ${operator} ${value} ×${count}`;
  if(type==='distinctAttributeSlimes')return `異なる属性のスライム ×${count}`;
  return `${name} ×${count}`;
}

export function hasV39GachaFusionReplacement(resultName){
  return config.recipes.some(({status,result})=>status==='confirmed'
    &&result.type==='fusionRecipe'&&result.name===resultName);
}

export function getV39GachaAdditionalFusionRecipes(){
  if(config.schemaVersion!==1||config.mode!=='gacha')return [];
  const classes=new Set(getGameDataRows('クラス').map(row=>row.名前));
  const summons=new Set(getGameDataRows('召喚モンスターリスト').map(row=>row.名称));
  const fusionResults=new Set(getGameDataRows('モンスター合成').map(row=>row.合成結果));
  return config.recipes.filter(recipe=>recipe.status==='confirmed').map(recipe=>{
    const {materials,result,pending=[]}=recipe;
    const missingClasses=materials.filter(row=>row.type==='class'&&!classes.has(row.name)).map(row=>row.name);
    if(['class','animalMutation'].includes(result.type)&&!classes.has(result.name))missingClasses.push(result.name);
    const issues=[];
    if(pending.length)issues.push('素材条件の確定待ち');
    if(missingClasses.length)issues.push(`クラスデータ未登録 ${[...new Set(missingClasses)].join('、')}`);
    if(result.type==='summonCatalog'&&!summons.has(result.name))issues.push('召喚データ未登録');
    if(result.type==='fusionRecipe'&&!fusionResults.has(result.name))issues.push('参照元の合成レシピ未登録');
    return {...recipe,materialLabels:materials.map(materialLabel),issues};
  });
}
