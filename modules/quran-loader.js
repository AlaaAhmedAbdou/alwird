export function parseQuranText(text){
  const surahs = [];
  let current = 0, verses = null, count = 0;
  for(const raw of text.split(/\r?\n/)){
    const line = raw.trim();
    if(!line || line.startsWith("#")) continue;
    const match = line.match(/^(\d+)\|(\d+)\|(.*)$/);
    if(!match) continue;
    const number = Number(match[1]);
    if(number < 1 || number > 114) continue;
    if(number !== current){
      verses = [];
      surahs[number - 1] = verses;
      current = number;
    }
    verses.push(match[3]);
    count++;
  }
  if(count !== 6236 || surahs.length !== 114 || surahs.some(list => !list || !list.length)){
    throw new Error("Incomplete Quran text");
  }
  return surahs;
}

export async function loadQuranText(url = "./quran-simple.txt"){
  const response = await fetch(url);
  if(!response.ok) throw new Error("Quran unavailable");
  return parseQuranText(await response.text());
}
