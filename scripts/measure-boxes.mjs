// Locate the pale text panels inside the dark keylines of the original scans.
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const geometry = {};
for (const lang of ["zh", "ja"]) {
  const rows = {};
  for (let i = 0; i < 100; i++) {
    const number = String(i).padStart(3,"0");
    const {data, info: {width: w, height: h}} = await sharp("public/cards/"+lang+"/"+number+".webp")
      .greyscale().raw().toBuffer({resolveWithObject:true});
    function edge(x, y, dx, dy) {
      let samples = [];
      for (let i = 0; i < 101; i++) {
        let px = Math.round(w * (x + (dy ? i * .0076 : 0)));
        let py = Math.round(h * (y + (dx ? i * .0027 : 0)));
        for (let j = 0; j < w * .1; j++) {
          const index = py*w+px;
          const step = dy*w+dx;
          if (data[index] > 155 && data[index-step] < 156 && data[index-step*2] < 156 && data[index+step*3] > 155) {
            samples.push(100*(dx ? px/w : py/h));
            break;
          }
          px+=dx;
          py+=dy;
        }
      }
      samples.sort((a,b)=>a-b);
      if (samples.length < 30) throw Error(lang+number+" missing edge");
      return samples[Math.floor(samples.length * (dx+dy>0 ? .12 : .88))];
    }
    const inset = [edge(.12,.565,0,1),100-edge(.945,.625,-1,0),100-edge(.12,.95,0,-1),edge(.055,.625,1,0)].map(x=>Number(x.toFixed(2)));
    if (inset[0]<57 || inset[0]>61 || inset.slice(1).some(n=>n<6 || n>13)) throw Error(lang+number+" unexpected box");
    rows[number] = inset.map(n => n+"%").join(" ");
  }
  geometry[lang] = rows;
}
writeFileSync("app/scan-insets.json",JSON.stringify(geometry,null,2)+"\n");
