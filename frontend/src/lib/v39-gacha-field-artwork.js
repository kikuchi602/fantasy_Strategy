export function resolveV39GachaFieldArtwork(config,name,baseUrl="/") {
  const {terrain=name,object1,object2,weather}=config.visuals?.[name]??{};
  const period=config.period??"昼";
  const base=baseUrl.endsWith("/")?baseUrl:`${baseUrl}/`;
  const url=(parts)=>base+"assets/images/background/"+parts.map(encodeURIComponent).join("/");
  const terrainLayer=layer=>url(["terrain",period,`${terrain}_${layer}.webp`]);
  const sceneryLayer=selection=>{
    if(!selection)return null;
    const parts=selection.split("/");
    const filename=parts.pop();
    return url(["scenery",...parts,`${filename}_設置物1.webp`]);
  };
  return {
    background:terrainLayer("背景"),
    ground:terrainLayer("地面"),
    object1:sceneryLayer(object1),
    object2:sceneryLayer(object2),
    weather:weather?url(["weather",`${weather}.webp`]):null
  };
}
