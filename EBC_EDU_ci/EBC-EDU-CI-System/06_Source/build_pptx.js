const pptxgen=require('pptxgenjs');const {applyTheme}=require('/root/.claude/skills/synced/5a9e232f-0a3e-40b2-8df0-1575ae6fe178_db4e6580-a70b-47fe-9618-125cb9daed19/pptx/scripts/apply_theme.js');
const P='/tmp/ci/pkg/EBC-EDU-CI-System/01_Logo/PNG/';
const THEME={name:'EBC Edu',headFontFace:'Malgun Gothic',bodyFontFace:'Malgun Gothic',
 colors:{dk1:'0B1225',lt1:'FFFFFF',dk2:'0B132B',lt2:'F4F6F9',accent1:'1F3375',accent2:'E46C14',accent3:'60257B',accent4:'8A95A5',accent5:'475467',accent6:'D4AF37',hlink:'1F3375',folHlink:'60257B'}};
(async()=>{
const pres=new pptxgen();pres.layout='LAYOUT_WIDE';pres.title='EBC Edu 프레젠테이션 템플릿';pres.company='EBC Edu';
pres.theme={headFontFace:THEME.headFontFace,bodyFontFace:THEME.bodyFontFace};
const C=pres.SchemeColor;const LW=1887/600;
const tri=(x,y,w,h)=>[{rect:{x,y,w:w/3,h,fill:{color:C.accent2}}},{rect:{x:x+w/3,y,w:w/3,h,fill:{color:C.accent1}}},{rect:{x:x+2*w/3,y,w:w/3,h,fill:{color:C.accent3}}}];
pres.defineSlideMaster({title:'EBC Cover',background:{color:C.text2},
 objects:[{image:{path:P+'01-primary-horizontal_dark-600h.png',x:0.8,y:0.7,h:0.95,w:0.95*LW}},...tri(0.8,3.05,1.5,0.06),
  {placeholder:{options:{name:'title',type:'title',align:'left',x:0.8,y:3.3,w:11.5,h:1.4,fontSize:40,bold:true,color:C.background1,valign:'top',margin:0},text:'프레젠테이션 제목'}},
  {placeholder:{options:{name:'subtitle',type:'body',x:0.8,y:4.75,w:11.5,h:0.6,fontSize:18,color:'AAB4C3',margin:0},text:'부제 또는 고객사명'}},
  {placeholder:{options:{name:'meta',type:'body',x:0.8,y:6.5,w:8,h:0.4,fontSize:12,color:'8A95A5',margin:0},text:'2026. 00. 00 · 발표자'}}]});
pres.defineSlideMaster({title:'EBC Section',background:{color:C.text2},
 objects:[{image:{path:P+'03-symbol_dark-600h.png',x:7.9,y:1.95,h:3.6,w:3.6*858/600,transparency:88}},
  {placeholder:{options:{name:'num',type:'body',x:0.8,y:2.4,w:3,h:0.8,fontSize:28,bold:true,color:C.accent2,margin:0},text:'01'}},
  {placeholder:{options:{name:'title',type:'title',align:'left',x:0.8,y:3.2,w:8.5,h:1.2,fontSize:36,bold:true,color:C.background1,valign:'top',margin:0},text:'섹션 제목'}}]});
pres.defineSlideMaster({title:'EBC Content',background:{color:C.background1},margin:[0.5,0.6,0.7,0.6],
 objects:[{image:{path:P+'01-primary-horizontal_light-200h.png',x:11.2,y:6.95,h:0.32,w:0.32*LW}},
  {line:{x:0.6,y:6.8,w:12.13,h:0,line:{color:'E2E8F0',width:0.75}}},
  {placeholder:{options:{name:'title',type:'title',align:'left',x:0.6,y:0.45,w:12.1,h:0.9,fontSize:30,bold:true,color:C.text1,valign:'top',margin:0},text:'슬라이드 제목'}}],
 slideNumber:{x:0.6,y:6.95,w:0.6,h:0.3,fontSize:10,color:'8A95A5'}});
pres.defineSlideMaster({title:'EBC Closing',background:{color:C.text2},
 objects:[{image:{path:P+'02-stacked_dark-600h.png',x:5.17,y:1.2,h:3.0,w:3.0}},
  {placeholder:{options:{name:'title',type:'title',x:1.5,y:4.75,w:10.33,h:0.7,fontSize:26,bold:true,color:C.background1,align:'center',margin:0},text:'감사합니다'}},
  {placeholder:{options:{name:'body',type:'body',x:1.5,y:5.5,w:10.33,h:0.5,fontSize:14,color:'AAB4C3',align:'center',margin:0},text:'gebc.co.kr · 02-000-0000'}}]});
// slides
pres.addSection({title:'표지'});
let s=pres.addSlide({masterName:'EBC Cover',sectionTitle:'표지'});
s.addText('AX 시대의 리더십 역량 강화 과정',{placeholder:'title'});s.addText('기업교육 제안서 · 템플릿 예시',{placeholder:'subtitle'});s.addText('2026. 00. 00 · 이비씨에듀',{placeholder:'meta'});
pres.addSection({title:'본문'});
s=pres.addSlide({masterName:'EBC Content',sectionTitle:'본문'});s.addText('목차',{placeholder:'title'});
['제안 배경','교육 프로그램 구성','강사진 소개','운영 일정과 기대 효과'].forEach((t,i)=>{const y=1.75+i*1.15;
 s.addText(String(i+1).padStart(2,'0'),{x:0.6,y,w:1.0,h:0.8,fontSize:30,bold:true,color:[C.accent2,C.accent1,C.accent3,C.accent4][i],margin:0,isTextBox:true,objectName:'num'+i});
 s.addText(t,{x:1.7,y:y+0.08,w:8,h:0.6,fontSize:20,color:C.text1,margin:0,isTextBox:true,objectName:'item'+i});
 s.addShape(pres.ShapeType.line,{x:1.7,y:y+0.9,w:11.0,h:0,line:{color:'E2E8F0',width:0.75}});});
s=pres.addSlide({masterName:'EBC Section',sectionTitle:'본문'});s.addText('01',{placeholder:'num'});s.addText('교육 프로그램 구성',{placeholder:'title'});
s=pres.addSlide({masterName:'EBC Content',sectionTitle:'본문'});s.addText('세 가지 핵심 프로그램',{placeholder:'title'});
[['E','기업교육 컨설팅','조직 진단부터 맞춤형 커리큘럼 설계까지 교육의 전 과정을 함께합니다.',C.accent2],
 ['B','전문 강사 파견','분야별 검증된 전문 강사진을 기업 현장에 직접 연결합니다.',C.accent1],
 ['C','AX · AI 솔루션','생성형 AI 활용 교육과 업무 자동화로 조직의 전환을 돕습니다.',C.accent3]].forEach(([L,t,d,col],i)=>{
 const x=0.6+i*4.13;
 s.addShape(pres.ShapeType.rect,{x,y:1.75,w:3.8,h:4.5,fill:{color:C.background2},line:{color:C.background2},objectName:'card'+i});
 s.addText(L,{x:x+0.4,y:2.05,w:1,h:1,fontSize:54,bold:true,fontFace:'Times New Roman',color:col,margin:0,isTextBox:true});
 s.addText(t,{x:x+0.4,y:3.3,w:3.0,h:0.6,fontSize:20,bold:true,color:C.text1,margin:0,isTextBox:true});
 s.addText(d,{x:x+0.4,y:4.0,w:3.0,h:1.8,fontSize:14,color:C.accent5,margin:0,valign:'top',isTextBox:true});});
s=pres.addSlide({masterName:'EBC Content',sectionTitle:'본문'});s.addText('기대 효과',{placeholder:'title'});
[['92%','교육 만족도',C.accent2],['1,200+','누적 교육 기업',C.accent1],['300+','협력 전문 강사',C.accent3]].forEach(([n,l,col],i)=>{const x=0.6+i*4.13;
 s.addText(n,{x,y:2.3,w:3.8,h:1.3,fontSize:60,bold:true,color:col,margin:0,isTextBox:true});
 s.addText(l,{x,y:3.6,w:3.8,h:0.5,fontSize:16,color:C.accent5,margin:0,isTextBox:true});});
s.addText('※ 숫자는 예시 값입니다. 실제 실적으로 바꿔서 사용하세요.',{x:0.6,y:5.9,w:10,h:0.4,fontSize:11,color:'8A95A5',margin:0,isTextBox:true});
pres.addSection({title:'마무리'});
s=pres.addSlide({masterName:'EBC Closing',sectionTitle:'마무리'});s.addText('감사합니다',{placeholder:'title'});s.addText('gebc.co.kr · 문의 02-000-0000',{placeholder:'body'});
const out='/tmp/ci/pkg/EBC-EDU-CI-System/03_Presentation/EBC-Edu-Presentation-Template.pptx';
await pres.writeFile({fileName:out});await applyTheme(out,THEME);console.log('ok')})();
