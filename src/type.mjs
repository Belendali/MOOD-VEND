// The standalone page embeds these subsets. Offline WebViews load local WOFF2 files.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const dir=fileURLToPath(new URL('./fonts/',import.meta.url))
export function fontStyles(assets){
 const license=fs.readFileSync(path.join(dir,'OFL.txt'),'utf8')
 const faces=[['body',620],['display',600],['heading',900],['label',700],['text',400]]
 return '/* '+license+' */\n'+faces.map(([name,weight])=>{
  const file=name+'.woff2',source=path.join(dir,file)
  if(assets)fs.copyFileSync(source,path.join(assets,file))
  const url=assets?'./assets/'+file:'data:font/woff2;base64,'+fs.readFileSync(source).toString('base64')
  return "@font-face{font-family:MV"+name+";font-weight:"+weight+";font-style:normal;font-display:swap;src:url("+url+") format('woff2')}"
 }).join('\n')
}
