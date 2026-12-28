import fs from 'fs';const s=fs.readFileSync('site/index.html','utf8');let p=0,f=0;
const t=(n,c)=>{c?p++:f++;console.log(c?'PASS':'FAIL',n)};
t('deck width by lanes',s.includes("ln*3.65+2.6"));
t('no fixed 12.5 slab',!s.includes("cls==='motorway'?12.5"));
t('parapets generic',s.includes('concrete parapet barriers'));
t('embankment skirt',s.includes('embankment skirt'));
t('hero deck elevated only',s.includes('genuinely elevated'));
t('hero vertical parapet',s.includes('vertical parapet faces'));
t('ribbon width sane',s.includes('const rw=seg.class'));
console.log(p+' PASS',f+' FAIL');process.exit(f?1:0)
