// The optional third entry lists confirmed body parts in the order of the three variant slots.
// Use null for unassigned slots. The final two slots are vampire and zombie.
export const INSECT_ARTWORK = Object.freeze({
  アンケグ:['アンケグ・スコーピオン_ユニット集.webp',1],
  サソリ:['アンケグ・スコーピオン_ユニット集.webp',7,['爪','尾','装甲']],
  アリ:['アント・ビー_ユニット集.webp',1,['牙','装甲','翼']],
  ハチ:['アント・ビー_ユニット集.webp',7,['尾','翼','装甲']],
  ビートル:['カブトムシ・クワガタ_ユニット集.webp',1,['角','翼','装甲']],
  クワガタ:['カブトムシ・クワガタ_ユニット集.webp',7,['牙','翼','装甲']],
  クモ:['スパイダー・センチピード_ユニット集.webp',1,['牙','爪','翼']],
  ムカデ:['スパイダー・センチピード_ユニット集.webp',7,['牙',null,'装甲']],
  フライ:['フライ・バタフライ_ユニット集.webp',1],
  バタフライ:['フライ・バタフライ_ユニット集.webp',7],
  カマキリ:['マンティス・グラスホッパー_ユニット集.webp',1,['爪','翼',null]],
  グラスホッパー:['マンティス・グラスホッパー_ユニット集.webp',7]
});

export const INSECT_EVOLUTION_CLASSES = Object.freeze({
  牙:'エヴォリューション・ファング',
  爪:'エヴォリューション・クロー',
  角:'エヴォリューション・ホーン',
  装甲:'エヴォリューション・アーマー',
  翼:'エヴォリューション・ウィング',
  尾:'エヴォリューション・テイル',
  毛皮:'エヴォリューション・ファー'
});

const aliases = Object.freeze({
  スコーピオン:'サソリ',ジャイアントスコーピオン:'サソリ',
  アント:'アリ',ビー:'ハチ',ワスプ:'ハチ',カブトムシ:'ビートル',スタッグビートル:'クワガタ',
  スパイダー:'クモ',センチピード:'ムカデ',センティピード:'ムカデ',マンティス:'カマキリ',
  ハエ:'フライ',チョウ:'バタフライ',バッタ:'グラスホッパー'
});

export function resolveInsectSpecies(unit={}) {
  if(!unit)return '';
  return [unit.race,unit.種族,unit.raceName,unit.speciesName,unit.種族名,unit.name]
    .map(value=>String(value||'').trim()).map(name=>aliases[name]||name)
    .find(name=>Object.hasOwn(INSECT_ARTWORK,name)) || '';
}

export function getInsectEvolutionParts(unit) {
  return (INSECT_ARTWORK[resolveInsectSpecies(unit)]?.[2]||[]).slice(0,3);
}

export function resolveInsectArtwork(unit,undeadClass='',classes=[]) {
  const species=resolveInsectSpecies(unit),row=INSECT_ARTWORK[species];
  if(!row || ['スケルトン','骸骨'].includes(undeadClass))return null;
  const parts=getInsectEvolutionParts(unit);
  const partClass=classes.find(name=>name&&parts.some(part=>INSECT_EVOLUTION_CLASSES[part]===name));
  const variantOffset=partClass?parts.findIndex(part=>INSECT_EVOLUTION_CLASSES[part]===partClass)+1:0;
  const offset=['ヴァンパイア','吸血鬼'].includes(undeadClass)?4:['ゾンビ','動死体'].includes(undeadClass)?5:variantOffset;
  return {fileName:row[0],slotNumber:row[1]+offset,sizeByLevel:false};
}
