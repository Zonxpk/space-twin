import { writeFileSync } from "node:fs";

// A vector redraw of the right-hand floor in public/mock-floorplan.pdf.
// Drawing coordinates use the top-left corner of the floor as their origin.
const pageWidth = 1080;
const pageHeight = 760;
const origin = [56, 123];
const ink = ".09 .13 .19";
const secondary = ".26 .33 .42";
const linework = ".50 .57 .65";
const accent = ".13 .32 .65";
const commands = [];
const yPdf = y => pageHeight - y;
function box(x, y, w, h, color) {
  commands.push(`${color} rg ${x} ${yPdf(y + h)} ${w} ${h} re f`);
}
function rule(x0, y0, x1, y1, color, width = 1) {
  commands.push(`${color} RG ${width} w ${x0} ${yPdf(y0)} m ${x1} ${yPdf(y1)} l S`);
}
function text(x, y, value, size, { bold = false, color = ink } = {}) {
  const escaped = value.replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)");
  commands.push(`BT /${bold ? "Bold" : "Regular"} ${size} Tf ${color} rg 1 0 0 1 ${x} ${yPdf(y)} Tm (${escaped}) Tj ET`);
}
function wall(x, y, w, h) {
  box(origin[0] + x, origin[1] + y, w, h, ink);
}
function detail(x0, y0, x1, y1, color = linework, width = 1.15) {
  rule(origin[0] + x0, origin[1] + y0, origin[0] + x1, origin[1] + y1, color, width);
}
function outline(x, y, w, h) {
  detail(x,y,x+w,y); detail(x+w,y,x+w,y+h);
  detail(x+w,y+h,x,y+h); detail(x,y+h,x,y);
}
function door(x, y, r, dx, dy, vertical) {
  const [a,b] = origin;
  const [cx,cy] = [a+x,b+y];
  const [sx,sy] = vertical ? [0,dy*r] : [dx*r,0];
  const [ex,ey] = vertical ? [dx*r,0] : [0,dy*r];
  commands.push(`${linework} RG 1 w ${cx+sx} ${yPdf(cy+sy)} m ${cx+sx+ex*.552} ${yPdf(cy+sy+ey*.552)} ${cx+ex+sx*.552} ${yPdf(cy+ey+sy*.552)} ${cx+ex} ${yPdf(cy+ey)} c S`);
  detail(x,y,x+ex,y+ey);
}
function tag(x, y, id, name) {
  text(origin[0]+x,origin[1]+y,id,23,{bold:true,color:accent});
  text(origin[0]+x,origin[1]+y+20,name,13,{color:secondary});
}

box(0,0,pageWidth,pageHeight,"1 1 1");
box(56,37,19,19,accent);
box(65,46,10,10,linework);
text(86,52,"SPACE TWIN",14,{bold:true});
text(56,95,"Harbor House",31,{bold:true});
text(853,52,"DEMO DRAWING",13,{bold:true,color:accent});
text(853,95,"A-102   /   FLOOR 02",14,{bold:true});

wall(0,0,14,569); wall(726,0,14,569);
wall(0,0,740,13); wall(0,556,740,13);
wall(327,12,8,184);
wall(250,190,191,8); wall(486,190,26,8);
wall(0,251,254,8);
wall(246,190,8,9); wall(246,239,8,61);
wall(14,295,232,3);
wall(326,250,8,210); wall(326,506,8,53);
wall(505,12,8,213); wall(505,264,8,22);
wall(505,328,8,231);
wall(513,273,216,8);
wall(329,401,182,8);
wall(420,405,7,59);

for (const x of [105,368,572]) {
  detail(x,7,x+99,7,".82 .87 .93",3);
  detail(x,562,x+99,562,".82 .87 .93",3);
}
door(250,240,41,-1,-1,true);
door(486,194,44,-1,-1,false);
door(509,264,39,1,-1,true);
door(509,286,42,1,1,true);
door(331,506,46,1,-1,true);
for (let y=263;y<385;y+=12) detail(335,y,412,y);
detail(374,277,374,363);
detail(374,277,368,287);
detail(374,277,380,287);
outline(354,21,130,41);
outline(357,138,34,36);
outline(441,420,52,50);
outline(347,518,38,26);

tag(49,66,"201","GUEST ROOM");
tag(550,66,"202","GUEST ROOM");
tag(49,352,"203","GUEST ROOM");
tag(550,340,"204","GUEST ROOM");
tag(349,166,"B1","BATHROOM");
tag(431,529,"B2","EN-SUITE");
tag(428,232,"S1","LANDING");

text(853,150,"SECOND FLOOR PLAN",14,{bold:true});
rule(853,168,1024,168,linework);
text(853,198,"GUEST ACCOMMODATION",10,{bold:true,color:accent});
text(853,227,"201-204   Guest rooms",13);
text(853,252,"B1             Bathroom",13);
text(853,277,"B2             En-suite",13);
text(853,302,"S1             Stairs and landing",13);
rule(853,327,1024,327,linework);
text(853,356,"Fictional property",12,{bold:true});
text(853,379,"Schematic plan. No scale.",11,{color:secondary});

rule(56,709,1024,709,linework);
text(56,733,"SPACE TWIN  /  HOSPITALITY DEMO",10,{bold:true,color:secondary});
text(518,733,"Redrawn from the bundled sample plan",10,{color:secondary});
text(949,733,"REV 01   /   1 OF 1",10,{bold:true,color:secondary});

const stream = commands.join("\n") + "\n";
const objects = [
  "<< /Type /Catalog /Pages 2 0 R >>",
  "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
  `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /Regular 4 0 R /Bold 5 0 R >> >> /Contents 6 0 R >>`,
  "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
  `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}endstream`,
  "<< /Title (Harbor House - Floor 02) /Author (Space Twin) /Subject (Fictional hospitality demo floorplan) >>",
];
let file = "%PDF-1.4\n";
const offsets = objects.map((object, index) => {
  const offset = Buffer.byteLength(file);
  file += `${index+1} 0 obj\n${object}\nendobj\n`;
  return offset;
});
const xref = Buffer.byteLength(file);
file += `xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;
for (const offset of offsets) file += `${String(offset).padStart(10,"0")} 00000 n \n`;
file += `trailer\n<< /Size ${objects.length+1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
writeFileSync(new URL("../public/harbor-house-floor-02.pdf",import.meta.url),file);
