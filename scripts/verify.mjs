import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {isPublicationVisible} from './display-policy.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=f=>fs.readFile(path.join(root,f),'utf8');
const data=JSON.parse(await read('data/site.json'));
const publicPublications=data.publications.filter(p=>isPublicationVisible(p,data.publicationDisplay));
const displayUpdate=JSON.parse(await read('docs/audits/display-policy-update-2026-10-30.json'));
const beforeDisplayUpdate=JSON.parse(await read(displayUpdate.backup+'/data/site.json'));
const domesticUpdate=JSON.parse(await read('docs/audits/domestic-journal-update-2026-10-30.json'));
const beforeDomesticUpdate=JSON.parse(await read(domesticUpdate.backup+'/data/site.json'));
const foundationNameUpdate=JSON.parse(await read('docs/audits/shanghai-foundation-name-2026-10-30.json'));
const beforeFoundationNameUpdate=JSON.parse(await read(foundationNameUpdate.backup+'/data/site.json'));
const directionCopyUpdate=JSON.parse(await read('docs/audits/direction-copy-update-2026-10-30.json'));
const overviewUpdate=JSON.parse(await read('docs/audits/research-overview-update-2026-10-30.json'));
const homepageLabelsUpdate=JSON.parse(await read('docs/audits/homepage-labels-update-2026-10-30.json'));
const projectsLabelUpdate=JSON.parse(await read('docs/audits/projects-category-label-update-2026-10-30.json'));
const preflightFixes=JSON.parse(await read('docs/audits/preflight-fixes-2026-10-30.json'));
const maintenanceUpdate=JSON.parse(await read('docs/audits/preprints-patents-projects-2026-12-31.json'));
const beforeMaintenanceUpdate=JSON.parse(await read(maintenanceUpdate.backup+'/data/site.json'));
const preferenceUpdate=JSON.parse(await read('docs/audits/review-preferences-2026-12-31.json'));
const beforePreferencesUpdate=JSON.parse(await read(preferenceUpdate.backup+'/data/site.json'));
const restoredBeforePreferences=structuredClone(data);
for(const change of [...preferenceUpdate.changes].reverse()){
 let parent=restoredBeforePreferences;for(const key of change.path.slice(0,-1))parent=parent[key];
 const key=change.path.at(-1);assert.deepStrictEqual(parent[key],change.value);
 if(change.existedBefore)parent[key]=change.before;else delete parent[key];
}
assert.deepStrictEqual(restoredBeforePreferences,beforePreferencesUpdate);
const restoredBeforeMaintenance=structuredClone(restoredBeforePreferences);
for(const change of [...maintenanceUpdate.changes].reverse()){
 let parent=restoredBeforeMaintenance;for(const key of change.path.slice(0,-1))parent=parent[key];
 const key=change.path.at(-1);assert.deepStrictEqual(parent[key],change.value);
 if(change.existedBefore)parent[key]=change.before;else if(Array.isArray(parent))parent.splice(key,1);else delete parent[key];
}
assert.deepStrictEqual(restoredBeforeMaintenance,beforeMaintenanceUpdate);
const restoredBeforePreflight=structuredClone(restoredBeforeMaintenance);
for(const change of [...preflightFixes.changes].reverse()){
 let parent=restoredBeforePreflight;for(const key of change.path.slice(0,-1))parent=parent[key];
 const key=change.path.at(-1);assert.deepStrictEqual(parent[key],change.value);
 if(change.existedBefore)parent[key]=change.before;else delete parent[key];
}
assert.deepStrictEqual(restoredBeforePreflight,JSON.parse(await read(preflightFixes.backup+'/data/site.json')));
const restoredBeforeProjectsLabel=structuredClone(restoredBeforePreflight);
assert.deepStrictEqual(restoredBeforeProjectsLabel.projectCategories.industry,projectsLabelUpdate.changes[0].value);
restoredBeforeProjectsLabel.projectCategories.industry=projectsLabelUpdate.changes[0].before;
assert.deepStrictEqual(restoredBeforeProjectsLabel,JSON.parse(await read(projectsLabelUpdate.backup+'/data/site.json')));
const restoredBeforeHomepageLabels=structuredClone(restoredBeforeProjectsLabel);
for(const change of [...homepageLabelsUpdate.changes].reverse()){
 let parent=restoredBeforeHomepageLabels;for(const key of change.path.slice(0,-1))parent=parent[key];
 const key=change.path.at(-1);assert.deepStrictEqual(parent[key],change.value);
 if(change.existedBefore)parent[key]=change.before;else delete parent[key];
}
assert.deepStrictEqual(restoredBeforeHomepageLabels,JSON.parse(await read(homepageLabelsUpdate.backup+'/data/site.json')));
const restoredBeforeOverview=structuredClone(restoredBeforeHomepageLabels);
assert.deepStrictEqual(restoredBeforeOverview.home.researchFocus,overviewUpdate.changes[0].value);
delete restoredBeforeOverview.home.researchFocus;
assert.deepStrictEqual(restoredBeforeOverview,JSON.parse(await read(overviewUpdate.backup+'/data/site.json')));
const originalResearchHeading=(await read(overviewUpdate.backup+'/index.html')).match(/<h2 id="research-title"[\s\S]*?<\/h2>/)[0];
const restoredBeforeDirectionCopy=structuredClone(restoredBeforeOverview);
for(const change of [...directionCopyUpdate.changes].reverse()){
 let parent=restoredBeforeDirectionCopy;for(const key of change.path.slice(0,-1))parent=parent[key];
 const key=change.path.at(-1);assert.deepStrictEqual(parent[key],change.value);parent[key]=change.before;
}
assert.deepStrictEqual(restoredBeforeDirectionCopy,JSON.parse(await read(directionCopyUpdate.backup+'/data/site.json')));
const restoredBeforeFoundationName=structuredClone(restoredBeforeDirectionCopy);
for(const change of [...foundationNameUpdate.changes].reverse()){
 let parent=restoredBeforeFoundationName;for(const key of change.path.slice(0,-1))parent=parent[key];
 const key=change.path.at(-1);assert.deepStrictEqual(parent[key],change.value);parent[key]=change.before;
}
assert.deepStrictEqual(restoredBeforeFoundationName,beforeFoundationNameUpdate);
const restoredBeforeDomestic=structuredClone(restoredBeforeFoundationName);
for(const change of [...domesticUpdate.changes].reverse()){
 let parent=restoredBeforeDomestic;for(const key of change.path.slice(0,-1))parent=parent[key];
 const key=change.path.at(-1);assert.deepStrictEqual(parent[key],change.value);
 if(change.existedBefore)parent[key]=change.before;else delete parent[key];
}
assert.deepStrictEqual(restoredBeforeDomestic,beforeDomesticUpdate);
const restoredBeforeUpdate=structuredClone(restoredBeforeDomestic);
for(const change of [...displayUpdate.changes].reverse()){
 let parent=restoredBeforeUpdate;for(const key of change.path.slice(0,-1))parent=parent[key];
 const key=change.path.at(-1);if(change.existedBefore)parent[key]=change.before;else delete parent[key];
}
const before=JSON.parse(await read('backups/pre-cv-2026-update/data/site.json'));
const report=JSON.parse(await read('docs/cv-2026-reconciliation.json'));
const publicationAudit=JSON.parse(await read('docs/audits/publications-2026-10-30.json'));
const patentAudit=JSON.parse(await read('docs/audits/patents-2026-10-30.json'));
const ownerConfirmation=JSON.parse(await read('docs/audits/user-confirmations-2026-10-30.json'));
const overallPublicationReview=JSON.parse(await read('docs/audits/overall-publications-review-2026-10-30.json'));
const ownerConfirmed=(p,field)=>ownerConfirmation.changes.some(c=>c.id===p.id&&c.field===field&&JSON.stringify(c.value)===JSON.stringify(p[field]));
const corrected=(p,field)=>Boolean(p.verification?.appliedCorrections?.some(c=>c.field===field&&(c.evidenceUrls?.length||c.evidenceUrl||ownerConfirmed(p,field))));
const expectedPatentCount=25+ownerConfirmation.additions.filter(a=>a.collection==='patents').length+maintenanceUpdate.additions.filter(a=>a.collection==='patents').length;
const expectedPublicationCount=49+publicationAudit.confirmedMissing.length;
let checks=0;
const check=(ok,label)=>{assert.ok(ok,label);checks++;};
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const restoreProjectCategoryLabel=html=>{
 for(const lang of ['en','zh'])html=html.split(esc(projectsLabelUpdate.changes[0].value[lang])).join(esc(projectsLabelUpdate.changes[0].before[lang]));
 return html.replaceAll('industry-sponsored R&amp;D and university projects.','industrial R&amp;D and university projects.');
};
const restoreDirectionCopy=html=>html.replace(/<h2 id="research-title" class="research-overview">[\s\S]*?<\/h2>/,originalResearchHeading).replace(/<head>[\s\S]*?<\/head>|<section class="research"[\s\S]*?<\/section>/g,chunk=>{
 for(const change of homepageLabelsUpdate.changes.filter(c=>c.path[0]==='directions'))for(const lang of ['en','zh'])chunk=chunk.split(esc(change.value[lang])).join(esc(change.before[lang])).split(change.value[lang]).join(change.before[lang]);
 chunk=chunk.replaceAll('medical image computing, and medical software &amp; devices','AI for medical image analysis, and medical technology &amp; industrial R&amp;D');
 for(const change of [...directionCopyUpdate.changes].reverse())for(const lang of ['en','zh'])chunk=chunk.split(esc(change.value[lang])).join(esc(change.before[lang]));
 return chunk.replaceAll('AI for medical image analysis','AI for medical image segmentation');
});
const decode=s=>s.replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n))).replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
const raw=await fs.readFile(path.join(root,data.meta.primarySource.path));
check(crypto.createHash('sha256').update(raw).digest('hex')===data.meta.primarySource.sha256,'Source hash');
check(raw.equals(await fs.readFile(path.join(root,'backups/pre-cv-2026-update/source.txt'))),'Source backup byte equality');
const lines=raw.toString('utf8').split(/\r?\n/);
for(const [key,count] of [['publications',expectedPublicationCount],['projects',23],['patents',expectedPatentCount]]){
  check(data[key].length===count,key+' total count');
  check(new Set(data[key].map(p=>p.id)).size===count,key+' unique IDs');
  const cvRecords=data[key].filter(p=>p.cvNumber!==null&&p.cvNumber!==undefined);
  const cvCount=({publications:49,projects:23,patents:25})[key];
  check(cvRecords.length===cvCount&&new Set(cvRecords.map(p=>p.cvNumber)).size===cvCount,key+' one-to-one CV numbering');
  for(let n=1;n<=cvCount;n++)check(cvRecords.some(p=>p.cvNumber===n),key+' CV number '+n);
  cvRecords.forEach(p=>{
    const sourceLine=lines[p.source.line-1].trim().replace(/^(?:\d+\.\s*|•\s*)/,'');
    check(p.currentCitation===sourceLine,'Complete source text '+p.id);
    check(p.source.sha256===data.meta.primarySource.sha256,'Record source hash '+p.id);
  });
  before[key].forEach(p=>{
    const current=data[key].find(c=>c.id===p.id);
    check(Boolean(current),'Retained old ID '+p.id);
    check(current.original===p.original,'Retained legacy original '+p.id);
  });
}
const doi=data.publications.filter(p=>p.doi).map(p=>p.doi.toLowerCase());
check(new Set(doi).size===doi.length,'No duplicate DOI');
const paperKeys=data.publications.map(p=>p.doi?'doi:'+p.doi.toLowerCase():'title:'+norm(p.title)+'|'+p.year+'|'+p.type);
check(new Set(paperKeys).size===paperKeys.length,'No duplicate publication identity');
for(const p of data.publications){
  if(p.cvNumber){
    check(norm(p.currentCitation).includes(norm(p.title))||corrected(p,'title'),'Publication title has source or verified correction '+p.id);
    if(p.doi)check(p.currentCitation.toLowerCase().includes(p.doi.toLowerCase())||corrected(p,'doi'),'DOI sourced or independently supplemented '+p.id);
    if(!before.publications.some(old=>old.id===p.id))check(norm(p.currentCitation).includes(norm(p.authors))||corrected(p,'authors'),'New author order sourced or verified '+p.id);
  }else{
    check(p.source.kind==='publisher-record'&&p.source.urls.length>=1&&p.verification.status==='confirmed-addition','New publication has independent publisher record '+p.id);
    check(publicationAudit.confirmedMissing.some(c=>c.confirmedIdentity&&c.metadataVerified&&c.doi===p.doi),'New publication approved by identity and metadata audit '+p.id);
  }
  check(p.authorRoles.length>0,'Author role recorded '+p.id);
  check(p.rankings.cas===null&&p.rankings.jcr===null,'No unverified quartile '+p.id);
}
for(const c of publicationAudit.confirmedCorrections.filter(c=>c.applySafely)){
 const p=data.publications.find(p=>p.id===c.id);
 check(JSON.stringify(p[c.field])===JSON.stringify(c.value),'Audited publication correction applied '+c.id+' '+c.field);
 check(corrected(p,c.field),'Correction provenance retained '+c.id+' '+c.field);
}
check(report.publications.added.length===20&&report.publications.matched.length===29&&report.publications.legacyOnly.length===0,'29 retained plus 20 new');
const p12=data.publications.find(p=>p.cvNumber===12);
check(p12.authors==='Guogang Cao; Zeyu Peng; Yan Wu; Zhilin Zhou','Latest author order');
check(data.publications.find(p=>p.cvNumber===6).authorRoles.includes('co-corresponding'),'New co-corresponding author role');
check(data.publications.find(p=>p.id==='pub-28').year===2018&&corrected(data.publications.find(p=>p.id==='pub-28'),'year'),'Missing year filled from final publication record');
const projectKeys=data.projects.map(p=>p.number?'number:'+norm(p.number):'title:'+norm(p.title.zh)+'|'+norm(p.period));
check(new Set(projectKeys).size===projectKeys.length,'No duplicate project identity');
const newProject=data.projects.find(p=>p.cvNumber===1);
check(newProject.title.zh==='神经外科手术导航系统软件研发'&&newProject.period==='2026/6–2028/6'&&newProject.amount==='100万元'&&newProject.role.zh==='主持','2026–2028 100万元 navigation project');
check(data.projects.find(p=>p.id==='project-04').statusOriginal==='在研','Original CV project status preserved');
check(data.projects.find(p=>p.id==='project-04').status==='已结题'&&ownerConfirmed(data.projects.find(p=>p.id==='project-04'),'status'),'Project completed by explicit owner confirmation');
check(data.projects.find(p=>p.id==='project-03').statusOriginal==='结题','Completion updated from new source');
check(data.projects.find(p=>p.id==='project-07').title.zh==='产教融合促进研究生课程教学改革研究和实践','Previously missing project title filled from source');
for(const p of data.projects){
  check(norm(p.currentCitation).includes(norm(p.title.zh.replace('（具体题目未列）',''))),'Project title from source '+p.id);
  if(p.number)check(norm(p.currentCitation).includes(norm(p.number))||corrected(p,'number'),'Project number from source or confirmed correction '+p.id);
  if(p.amount)check(norm(p.currentCitation).includes(norm(p.amount)),'Project amount from source '+p.id);
}
const patentKey=s=>s.toUpperCase().replace(/^CN\s*/,'').replace(/\s/g,'').replace(/[ABU]$/,'');
check(new Set(data.patents.map(p=>patentKey(p.number))).size===expectedPatentCount,'No duplicate patent family identifier');
check(new Set(data.patents.map(p=>norm(p.title.zh))).size===expectedPatentCount,'No duplicate patent title');
const types=Object.fromEntries(['granted-invention','utility-model','pending'].map(type=>[type,data.patents.filter(p=>p.type===type).length]));
check(JSON.stringify(Object.values(types))==='[16,2,10]','Updated patent categories16 / 2 / 10');
data.patents.forEach(p=>{
  if(p.cvNumber){
    check(norm(p.currentCitation).includes(norm(p.title.zh)),'Patent title from source '+p.id);
    check(norm(p.currentCitation).includes(norm(p.inventors)),'Patent inventor order '+p.id);
    check(norm(p.currentCitation).includes(norm(p.number)),'Patent original number retained '+p.id);
  }else{
    check((['owner-confirmed-external-record','owner-authorized-external-record'].includes(p.source.kind))&&[...ownerConfirmation.additions,...maintenanceUpdate.additions].some(a=>a.id===p.id&&a.number===p.number),'New patent explicitly confirmed by owner '+p.id);
    check(p.stage==='substantive-examination'&&p.type==='pending'&&p.source.urls.length>0&&p.stageEvidence.eventCode==='SE01','New A record retains application type with evidenced examination event '+p.id);
  }
  if(p.grantPublicationNumber)check(corrected(p,'grantPublicationNumber')&&corrected(p,'grantPublicationDate'),'Grant number and date retain document or owner evidence '+p.id);
  check(data.patentStages[p.stage]&&p.stageEvidence.officialCurrentStatusVerified===false,'Standard prosecution stage with honest scope '+p.id);
  check(p.currentLegalStatusVerified===false,'No current validity inferred '+p.id);
});
const transitioned=data.patents.find(p=>p.id==='patent-15');
check(transitioned.type==='granted-invention'&&transitioned.number==='CN 112561972B'&&transitioned.date==='2024-04-16','A-to-B patent transition');
check(transitioned.statusHistory[0].type==='pending'&&transitioned.original.includes('112561972A'),'Patent application history preserved');
check(data.appointments[2].period.zh==='2003.03–2006.12','Corrected employment end date');
check(data.appointments[3].department.zh==='超声产品研发部','Ultrasound department clarified');
check(data.meta.title.en==='Senior Engineer','Senior Engineer title');
check(data.meta.faculty.zh==='智能技术学部'&&data.appointments[0].department.zh==='智能技术学部','Current faculty in profile and employment');
check(data.appointments[0].departmentHistory[0].department.zh==='计算机学院'&&data.appointments[0].departmentTransition.date==='2024-07','Historical school and July2024 merger preserved');
check(data.standards.length===2&&data.standards.every(s=>s.currentValidityVerified===false&&s.dateKind==='unspecified'),'Two historical standards, no current validity assumption');
check(data.academicAppointments.length===8,'Eight academic appointments');
check(data.reviewing.journals.length===22&&data.reviewing.conferences.length===1,'Review services represented');
check(data.education.length===3,'Three education records');
const selected=data.publications.filter(p=>p.featured);
check(selected.length>=6&&selected.length<=8,'6–8 representative papers');
for(const doi of ['10.1016/j.neunet.2025.108257','10.1016/j.patcog.2024.111123','10.1016/j.bspc.2025.109191','10.1016/j.bspc.2024.106702'])check(selected.some(p=>p.doi===doi),'Prioritized representative DOI '+doi);
for(const category of ['funded','industry']){
 const featured=data.projects.filter(p=>p.featured&&p.category===category);
 check(featured.length>=3&&featured.length<=5,'3–5 featured projects '+category);
}
check(newProject.featured,'New navigation project on homepage');
const covered=new Set();
for(const theme of data.home.patentThemes)for(const id of theme.patentIds){check(data.patents.some(p=>p.id===id),'Patent theme ID '+id);covered.add(id);}
check(covered.size===expectedPatentCount,'Patent themes cover current records');
const spacingBefore=JSON.parse(await read('backups/pre-spacing-refinement/data/site.json'));
check(JSON.stringify(restoredBeforeDirectionCopy.directions.slice(0,2))===JSON.stringify(spacingBefore.directions.slice(0,2)),'Research-direction history preserved before current copy update');
check(data.directions[2].description.zh.includes('放射治疗计划系统'),'Radiotherapy planning added');
for(const key of ['publications','projects','patents'])check(spacingBefore[key].every(old=>data[key].some(p=>p.id===old.id&&p.currentCitation===old.currentCitation&&p.original===old.original)),'Original records preserved '+key);
const context=vm.createContext({});
vm.runInContext(await read('assets/js/filters.js'),context);
const {matches}=context.AcademicFilters;
const find=(key,filters)=>(key==='publications'?publicPublications:data[key]).filter(p=>matches({year:p.year,type:p.type,search:JSON.stringify(p),stage:p.stage},filters));
check(find('publications',{}).length===publicPublications.length,'Reset shows only publicly selected publications');
check(find('publications',{q:'LMAF',year:'2026',type:'journal'}).length===1,'LMAF combined filters');
check(find('publications',{q:'10.16337/j.1004-9037.2022.01.013'}).length===1,'New DOI searchable');
check(find('publications',{q:'脑出血'}).length>=1,'Chinese paper search');
check(find('publications',{year:'unknown'}).length===publicPublications.filter(p=>!p.year).length,'Unknown year filter');
check(find('patents',{type:'pending'}).length===10,'Ten pending records filter');
check(find('patents',{type:'utility-model'}).length===2,'Two utility models filter');
check(find('patents',{type:'granted-invention'}).length===16,'Sixteen invention grants filter');
check(find('patents',{q:'CN112561972B',type:'granted-invention'}).length===1,'Transitioned grant number search');
check(find('patents',{q:'CN112561972A',type:'pending'}).length===0,'Historical application not a current extra pending record');
check(find('patents',{q:'神经纤维',type:'granted-invention'}).length===1,'Updated nerve fiber grant search');
check(find('patents',{q:'not-found-987654'}).length===0,'Empty search');
for(const file of ['assets/js/site.js','assets/js/filters.js']){new vm.Script(await read(file),{filename:file});checks++;}
const pages=['index.html','publications.html','projects.html','patents.html','about.html'];
const htmls=Object.fromEntries(await Promise.all(pages.map(async file=>[file,await read(file)])));
const maintenanceHtmls=Object.fromEntries(await Promise.all(pages.map(async file=>[file,await read(maintenanceUpdate.backup+'/'+file)])));
const preferenceHtmls=Object.fromEntries(await Promise.all(pages.map(async file=>[file,await read(preferenceUpdate.backup+'/'+file)])));
const beforeFooterHtmls=Object.fromEntries(await Promise.all(pages.map(async file=>[file,await read('backups/pre-footer-date-fix-2026-12-31/'+file)])));
const footerLabelPattern=/<span data-en="Updated [^"]*" data-zh="更新于[^"]*">[^<]*<\/span>/;
const previousFooterLabel=beforeFooterHtmls['index.html'].match(footerLabelPattern)[0];
const restoreFooterDate=html=>html.replace(footerLabelPattern,previousFooterLabel);
const [updatedYear,updatedMonth]=data.meta.contentUpdate.split('-');
const monthNames=['January','February','March','April','May','June','July','August','September','October','November','December'];
const expectedFooterEn='Updated '+monthNames[Number(updatedMonth)-1]+' '+updatedYear;
const expectedFooterZh='更新于'+updatedYear+'年'+Number(updatedMonth)+'月';
for(const [file,html]of Object.entries(htmls)){
 check(html.includes('data-en="'+expectedFooterEn+'" data-zh="'+expectedFooterZh+'"'),'Footer date follows shared content date '+file);
 check(html.replace(footerLabelPattern,'')===beforeFooterHtmls[file].replace(footerLabelPattern,''),'Page change limited to footer date '+file);
}
assert.deepStrictEqual(data.publications,beforeMaintenanceUpdate.publications);checks++;
check(data.preprints.length===2&&new Set(data.preprints.map(p=>p.id)).size===2,'Two independent preprint records');
check(data.meta.contentCounts.publications===52&&data.meta.contentCounts.preprints===2,'Formal publication count excludes preprints');
assert.deepStrictEqual(data.preprints,beforePreferencesUpdate.preprints);checks++;
check(data.preprintDisplay.visible===false,'Owner-selected preprint visibility');
for(const p of data.preprints){
 check(p.status==='preprint'&&p.countedAsFormal===false&&p.source.urls.length===2,'Archived preprint metadata retained '+p.id);
 check(!data.publications.some(article=>article.doi===p.doi),'Preprints excluded from formal records '+p.id);
 for(const html of Object.values(htmls))check(!html.includes(p.doi)&&!html.includes(p.title)&&!html.includes('data-preprint-ref'),'Hidden preprints omitted from generated HTML '+p.id);
}
check(!htmls['publications.html'].includes('id="preprints"'),'Hidden preprint section omitted');
const withoutProfileRole=html=>html.replace(/<p class="profile-role">[\s\S]*?<\/p>/,'');
check(withoutProfileRole(restoreFooterDate(htmls['index.html']))===withoutProfileRole(preferenceHtmls['index.html']),'Homepage refinement limited to supervisor role');
check(htmls['index.html'].includes('硕士生导师')&&htmls['index.html'].includes('Master&#39;s Supervisor'),'Bilingual homepage supervisor role');
check(data.projects.every(p=>['已结题','在研'].includes(p.status)),'Consistent canonical project statuses');
check(data.projects.filter(p=>p.status==='已结题').length===20&&data.projects.filter(p=>p.status==='在研').length===3,'20 completed and3 ongoing projects');
const standingMemberIndex=data.academicAppointments.findIndex(item=>item.zh==='上海市生物医学工程学会介入医学工程专业委员会常务委员');
const biomedicalMemberIndex=data.academicAppointments.findIndex(item=>item.zh==='上海市生物医学工程学会生物医学信息专业委员会委员');
check(standingMemberIndex>=0&&standingMemberIndex+1===biomedicalMemberIndex,'Standing committee membership immediately precedes previous Shanghai membership');
const confirmedBase=data.projects.find(p=>p.id==='project-21');
check(confirmedBase.number==='GC-202504'&&corrected(confirmedBase,'number')&&htmls['projects.html'].includes('GC-202504'),'Owner-confirmed base number rendered');
check(!data.publications.some(p=>p.doi==='10.12677/ces.2026.144264'),'Declined teaching paper remains excluded');
check(!data.projects.some(p=>['YJG2025003','YWK2024016','ZN2025001'].includes(p.number)),'Declined teaching project additions remain excluded');
const withoutPatentStats=html=>html.replace(/<dl class="patent-stats">[\s\S]*?<\/dl>/,'');
check(withoutPatentStats(preferenceHtmls['index.html'])===withoutPatentStats(maintenanceHtmls['index.html']),'Homepage changes limited to existing patent statistics');
check(maintenanceUpdate.completedProjectIds.slice().sort().join(',')==='project-02,project-15,project-16,project-23','Four elapsed projects updated by owner policy');
for(const p of beforePreferencesUpdate.projects){
 const previous=beforeMaintenanceUpdate.projects.find(old=>old.id===p.id);
 if(maintenanceUpdate.completedProjectIds.includes(p.id)){
  check(p.status==='已结题'&&p.statusOriginal===previous.statusOriginal&&p.completionBasis.kind==='owner-instruction-based-on-planned-period','Owner-directed completion with original status retained '+p.id);
 }else{assert.deepStrictEqual(p,previous);checks++;}
}
const latestGrant=data.patents.find(p=>p.id==='patent-19');
check(latestGrant.number==='CN120912778A'&&latestGrant.grantPublicationNumber==='CN120912778B'&&latestGrant.grantPublicationDate==='2026-11-06'&&latestGrant.stage==='granted','Grant updated with original A record retained');
check(latestGrant.stageEvidence.eventCode==='GR01'&&latestGrant.currentLegalStatusVerified===false,'Grant event scope retained');
const latestApplication=data.patents.find(p=>p.id==='patent-28');
check(latestApplication.number==='CN122929199A'&&latestApplication.applicationDate==='2026-07-28'&&latestApplication.date==='2026-10-16'&&latestApplication.stageEvidence.eventDate==='2026-11-03','New retinal patent bibliographic fields');
check(latestApplication.type==='pending'&&latestApplication.stage==='substantive-examination'&&latestApplication.currentLegalStatusVerified===false,'New A record remains an application');
for(const p of data.patents.filter(p=>!['patent-19','patent-28'].includes(p.id))){assert.deepStrictEqual(p,beforeMaintenanceUpdate.patents.find(old=>old.id===p.id));checks++;}
check(data.meta.supervisionRole.zh==='硕士生导师'&&data.meta.title.en==='Senior Engineer','Supervisor role distinct from Senior Engineer title');
check(htmls['about.html'].includes('硕士生导师')&&htmls['about.html'].includes('Master&#39;s Supervisor'),'Bilingual supervisor role rendered');
check(data.academicAppointments.some(item=>item.zh==='上海市生物医学工程学会介入医学工程专业委员会常务委员')&&htmls['about.html'].includes('Standing Committee Member, Committee on Interventional Medical Engineering'),'New standing committee membership rendered');
let localLinks=0;
const externalURLs=new Set();
for(const [file,html] of Object.entries(htmls)){
 check(/^<!doctype html>/i.test(html),'Doctype '+file);
 check((html.match(/<h1\b/g)||[]).length===1,'One h1 '+file);
 check(/name="viewport"/.test(html)&&/name="description"/.test(html),'Page metadata '+file);
 check(/rel="canonical" href="https:\/\/iaai-sit\.github\.io\/Cao\//.test(html),'Subdirectory canonical '+file);
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 check(new Set(ids).size===ids.length,'Unique IDs '+file);
 check((html.match(/aria-current="page"/g)||[]).length===1,'Current page navigation '+file);
 const nav=html.match(/<nav id="site-navigation"[\s\S]*?<\/nav>/)[0];
 check((nav.match(/<a\b/g)||[]).length===5,'Five-page structure '+file);
 for(const m of html.matchAll(/\b(?:href|src)="([^"]+)"/g)){
  const url=decode(m[1]);
  if(/^(https?:|mailto:)/.test(url)){check(!/[\s<>"']/.test(url),'URL syntax '+url);externalURLs.add(url);continue;}
  check(!url.startsWith('/'),'Relative GitHub Pages path '+url);
  const [pathname,hash]=url.split('#'),destination=pathname.split('?')[0]||file;
  const target=path.resolve(root,destination);check(target.startsWith(root+path.sep),'Local target path');
  await fs.access(target);checks++;localLinks++;
  if(hash)check((htmls[destination]||await read(destination)).includes('id="'+hash+'"'),'Anchor '+url);
 }
 const stack=[],voids=new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
 for(const m of html.matchAll(/<(\/?)([a-z][a-z0-9-]*)\b[^>]*>/gi)){const tag=m[2].toLowerCase();if(voids.has(tag))continue;if(m[1])check(stack.pop()===tag,'Balanced tag '+file);else stack.push(tag);}
 check(stack.length===0,'Closed tags '+file);
 JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);checks++;
}
for(const [key,file,expected] of [['publications','publications.html',publicPublications.length],['projects','projects.html',23],['patents','patents.html',expectedPatentCount]]){
 const html=htmls[file];
 check((html.match(key==='projects'?/class="project"/g:/data-record /g)||[]).length===expected,'All records rendered '+key);
 for(const p of (key==='publications'?publicPublications:data[key])){const title=(typeof p.title==='string'?p.title:p.title.zh).replace('（具体题目未列）','');check(html.includes(esc(title)),'Public record title or known funder rendered '+p.id);check(!html.includes('2026简历原始记录'),'No public provenance disclosure '+p.id);}
}
check((htmls['index.html'].match(/data-publication-ref=/g)||[]).length===8,'Eight home papers');
check((htmls['index.html'].match(/class="project compact"/g)||[]).length===8,'Eight home projects retained across three categories');
const stats=htmls['index.html'].match(/<dl class="patent-stats">([\s\S]*?)<\/dl>/)[1];
check(JSON.stringify([...stats.matchAll(/<span class="stat-value">(\d+)<\/span>/g)].map(m=>Number(m[1])))==='[28,16,2,10]','Home patent statistics');
check(!/<article class="patent"/.test(htmls['about.html']),'Patents independent from CV');
check(!htmls['about.html'].includes('02134632.1'),'No patent record mixed into work history');
for(const html of Object.values(htmls)) {
 for(const m of html.matchAll(/data-en="[^"]*"/g)) check(html.slice(m.index,m.index+2000).match(/^data-en="[^"]*"\s+data-zh="[^"]*"/),'English and Chinese text paired');
}
for(const s of data.standards)check(!htmls['about.html'].includes(esc(s.code)),'Historical standard retained only in source data '+s.code);
check(!htmls['index.html'].includes('100万元')&&htmls['projects.html'].includes('100万元'),'Funding details only on full Projects page');
for(const html of Object.values(htmls))check(!/source-note|current-source|legacy-source|verified-source|2026简历|简历记载|待核对|待确认|as recorded in the CV|pending confirmation/.test(html),'Public curation prose removed');
check(htmls['about.html'].indexOf('id="experience"')<htmls['about.html'].indexOf('id="education"'),'Experience precedes education');
check(!/MICCAI 2023|Earlier research interests|过往研究兴趣/.test(htmls['about.html']),'CV sections simplified');
check(htmls['about.html'].includes('中国计算机学会高级会员'),'CCF senior member');
check(htmls['about.html'].includes('https://www.sit.edu.cn/info/2201/155331.htm'),'Updated school profile link');
check(!/具体题目未列|specific title not supplied|as recorded|未注明/.test(htmls['projects.html']),'Project missing information internal only');
check(!/<p class="author-roles">/.test(htmls['publications.html']),'Author role is not a separate paragraph');
for(const stage of Object.keys(data.patentStages)){
 const count=data.patents.filter(p=>p.stage===stage).length;
 check(find('patents',{stage}).length===count,'Patent stage filter '+stage);
}
for(const c of patentAudit.confirmedCorrections){
 const p=data.patents.find(p=>p.id===c.id);
 check(norm(p[c.field])===norm(c.after),'Original-document patent correction applied '+c.id+' '+c.field);
 check(corrected(p,c.field),'Patent correction provenance retained '+c.id+' '+c.field);
}
for(const p of data.patents.filter(p=>p.grantPublicationDate))check(p.year===Number(p.grantPublicationDate.slice(0,4)),'Grant display year and filter consistent '+p.id);
check(data.publications.find(p=>p.id==='pub-48').pages==='274–280'&&!data.publications.find(p=>p.id==='pub-48').displayPages&&ownerConfirmed(data.publications.find(p=>p.id==='pub-48'),'pages'),'Owner-confirmed complete pagination displayed');
check(data.patents.every(p=>!p.dateVisibility),'Confirmed patent dates now visible');
for(const change of ownerConfirmation.changes){
 const record=beforeMaintenanceUpdate[change.collection].find(p=>p.id===change.id);
 check(JSON.stringify(record[change.field])===JSON.stringify(change.value),'Owner confirmation applied '+change.id+' '+change.field);
}
check(find('patents',{q:'CN116999187B',type:'granted-invention',year:'2026'}).length===1,'Updated B number searchable with grant and year filters');
check(find('patents',{q:'CN116999187A',type:'pending'}).length===0,'Former A entry not duplicated among applications');
check(find('patents',{stage:'substantive-examination',year:'2026',type:'pending'}).length===3,'Three added A applications searchable by examination stage');
const fundingRow=id=>htmls['projects.html'].match(new RegExp('<article class="project" id="'+id+'">([\\s\\S]*?)</article>'))?.[1];
check(data.projectDisplay.minimumFundingWan===5,'Owner funding display threshold');
check(fundingRow('project-14')?.includes('5万元'),'Exactly5万元 retained');
for(const id of ['project-06','project-07','project-08'])check(!fundingRow(id)?.includes('经费：'),'Unspecified/legacy low funding kept blank '+id);
check(fundingRow('project-04')?.includes('已结题'),'Owner-confirmed project completion rendered');
check(data.patents.find(p=>p.id==='patent-18').type==='granted-invention'&&data.patents.find(p=>p.id==='patent-18').legalStatus.confirmed===false,'Historical grant retained without asserting tentative expiry as official fact');
const originalManifest=JSON.parse(await read('backups/manifest.json'));
for(const entry of originalManifest.files){const bytes=await fs.readFile(path.join(root,'backups/original',entry.path));check(crypto.createHash('sha256').update(bytes).digest('hex')===entry.sha256,'Original backup hash '+entry.path);}
const legacyCVExists=await fs.access(path.join(root,'cv-cao.tex')).then(()=>true,error=>{if(error.code==='ENOENT')return false;throw error;});
check(!legacyCVExists,'Legacy LaTeX root copy removed; original retained in the hashed local backup');
const css=await read('assets/css/site.css'),oldCSS=await read('backups/pre-cv-2026-update/assets/css/site.css');
const preprintRoleCSS='.preprint .author-roles{white-space:nowrap}\n';
const historicalCSS=css.replace(preprintRoleCSS,'');
check(css.includes(preprintRoleCSS)&&historicalCSS===await read(maintenanceUpdate.backup+'/assets/css/site.css'),'Only preprint role wrapping changes shared CSS');
const researchOverviewCSS='.research-overview{font-size:16px;font-weight:650;line-height:1.5;color:var(--accent);margin:0 0 7px;overflow-wrap:anywhere}\n';
const copyBefore=JSON.parse(await read('backups/pre-public-copy-refinement/data/site.json'));
for(const key of ['publications','projects','patents']){
 check(data[key].length>=copyBefore[key].length,'All original records retained '+key);
 for(const old of copyBefore[key]){
  const current=data[key].find(p=>p.id===old.id);
  check(Boolean(current),'ID retained in copy refinement '+old.id);
  const strip=p=>Object.fromEntries(Object.entries(p).filter(([k])=>!['homeSource','homeRole'].includes(k)));
  check(current.original===old.original&&current.currentCitation===old.currentCitation,'Source record retained '+old.id);
 }
}
for(const key of ['publications','projects'])check(JSON.stringify(data[key].filter(p=>p.featured).map(p=>p.id))===JSON.stringify(copyBefore[key].filter(p=>p.featured).map(p=>p.id)),'Home selection unchanged '+key);
check(data.directions[2].description.en.includes('radiotherapy planning systems'),'Bilingual radiotherapy direction');
check(data.directions[0].title.en==='Ophthalmic Image AI'&&data.directions[0].title.zh==='眼科图像智能分析'&&data.directions[1].title.en==='Medical Image Computing'&&data.directions[1].title.zh==='医学影像智能计算'&&data.directions[2].title.en==='Medical Software & Devices'&&data.directions[2].title.zh==='医疗软件与装备','Owner-confirmed bilingual direction titles');
check(data.directions[1].description.zh.includes('乳腺超声')&&data.directions[1].description.en.includes('breast ultrasound image analysis'),'Breast ultrasound analysis included in both languages');
check(data.directions[2].description.zh.includes('神经外科手术规划与导航系统')&&data.directions[2].description.en.includes('Neurosurgical planning and navigation systems'),'Neurosurgical planning and navigation systems in both languages');
check(css.includes('.selected-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))')&&css.includes('.selected-grid,.project-columns{grid-template-columns:minmax(0,1fr)}'),'Desktop two columns and mobile single column');
for(const item of [...htmls['index.html'].matchAll(/<article class="publication compact"[^>]*>([\s\S]*?)<\/article>/g)]){
 check(!/class="authors"|DOI: 10\.|compact-doi/.test(item[1]),'Concise home publication');
 check(/<h3>[\s\S]*?<\/h3><p class="compact-meta">/.test(item[1]),'Title before secondary metadata');
}
for(const item of [...htmls['index.html'].matchAll(/<article class="project compact"[^>]*>([\s\S]*?)<\/article>/g)])check(!/万元|project-source|2026\/6|25ZR1401330|LM201811/.test(item[1]),'Concise home project metadata');

const refinementBefore=JSON.parse(await read('backups/pre-order-categories-contact-2026-10-30/data/site.json'));
for(const p of data.publications)check(['en','zh'].includes(p.publicationLanguage)&&p.publicationLanguage===(/\p{Script=Han}/u.test(p.title)?'zh':'en'),'Original publication language '+p.id);
const orderKey=p=>[p.type==='journal'?0:1,p.publicationLanguage==='en'?0:1,p.authorRoles.includes('first-author')?0:p.authorRoles.some(r=>r==='corresponding'||r==='co-corresponding')?1:2].join('');
const renderedPapers=[...htmls['publications.html'].matchAll(/<article class="publication" id="([^"]+)"/g)].map(m=>data.publications.find(p=>p.id===m[1]));
for(let i=1;i<renderedPapers.length;i++){
 const a=renderedPapers[i-1],b=renderedPapers[i];
 check(a.year>=b.year,'Publication years descend '+b.id);
 if(a.year===b.year){
  check(orderKey(a)<=orderKey(b),'Journal/language/contribution order '+b.id);
  if(orderKey(a)===orderKey(b))check(data.publications.indexOf(a)<data.publications.indexOf(b),'Stable order within priority ties '+b.id);
 }
}
const projectCounts=Object.fromEntries(Object.keys(data.projectCategories).map(key=>[key,data.projects.filter(p=>p.category===key).length]));
check(JSON.stringify(projectCounts)==='{"funded":10,"industry":4,"institutional":9}','Three project categories 10/4/9');
for(const [category,count] of Object.entries(projectCounts)){
 const section=htmls['projects.html'].match(new RegExp('<section class="project-category" id="'+category+'">([\\s\\S]*?)</section>'))?.[1];
 check((section?.match(/class="project"/g)||[]).length===count,'All projects in category '+category);
 check(htmls['index.html'].includes('data-project-category="'+category+'"')===(category!=='institutional'),'Homepage merges university projects into research funding '+category);
}
for(const p of data.projects.filter(p=>p.category==='institutional'))check(/上海应用技术/.test(p.funder.zh),'School-funded project category '+p.id);
const frontPages=JSON.parse(await read('docs/audits/patent-pdf-front-pages-2026-10-30.json')).records;
const documentKey=s=>s.replace(/\s/g,'').toUpperCase();
for(const p of data.patents){
 const number=documentKey(p.grantPublicationNumber||p.number);
 check(p.links.record==='https://patents.google.com/patent/'+number+'/zh','Patent record links to displayed document '+p.id);
 const article=htmls['patents.html'].match(new RegExp('<article class="patent" id="'+p.id+'"[\\s\\S]*?</article>'))?.[0];
 check(article?.includes('href="'+p.links.record+'"'),'Patent link rendered '+p.id);
 if(p.links.pdf)check(frontPages.some(page=>page.id===p.id&&documentKey(page.number)===number&&page.sourcePdfUrl===p.links.pdf),'Exact current patent PDF '+p.id);
}
check(!data.patents.find(p=>p.id==='patent-14').links.pdf,'Updated B record does not link to former A PDF');
check(data.patents.filter(p=>p.links.pdf).length===22,'22 exact-document PDF links');
check(htmls['about.html'].includes('计算机学院于2024年7月并入智能技术学部。'),'Department merger rendered');
check(!data.meta.emails&&data.meta.emailContacts.length===2,'Encoded shared email contacts');
for(let i=0;i<data.meta.emailContacts.length;i++){
 const contact=data.meta.emailContacts[i],address=refinementBefore.meta.emails[i];
 check(contact.encoding==='base64'&&Buffer.from(contact.encoded,'base64').toString('utf8')===address,'Email identity preserved '+contact.id);
 check(!JSON.stringify(data).includes(address),'No plaintext email in active shared data '+contact.id);
 for(const [file,html] of Object.entries(htmls))check(!html.includes(address)&&!html.includes('mailto:'),'No initial address/mailto '+file+' '+contact.id);
}
for(const file of ['index.html','about.html'])check((htmls[file].match(/data-email-reveal/g)||[]).length===2&&htmls[file].includes('<noscript>'),'Two accessible contact reveal controls '+file);
const pagesConfig=await read('_config.yml');
for(const directory of ['backups','incoming','docs','scripts','data'])check(pagesConfig.includes('  - '+directory+'\n'),'Maintenance files excluded from Jekyll output '+directory);
const refinementManifest=JSON.parse(await read('backups/pre-order-categories-contact-2026-10-30/manifest.json'));
for(const entry of refinementManifest.files){const bytes=await fs.readFile(path.join(root,'backups/pre-order-categories-contact-2026-10-30',entry.path));check(crypto.createHash('sha256').update(bytes).digest('hex')===entry.sha256,'Refinement backup hash '+entry.path);}

const originalTitleBackup='backups/pre-english-original-titles-2026-10-30/';
assert.deepStrictEqual(restoredBeforeUpdate,JSON.parse(await read(originalTitleBackup+'data/site.json')));checks++; // Only the logged owner-authorized update differs from this historical snapshot.
check(await read('assets/js/site.js')===await read(originalTitleBackup+'assets/js/site.js'),'Interaction code preserved');
const secondaryTitlePattern=/<p class="original-title" data-english-only lang="zh-CN">[\s\S]*?<\/p>/g;
const patentArticlePattern=/<article class="patent"[\s\S]*?<\/article>/g;
const normalizePatentOrder=html=>html.replace(patentArticlePattern,'')+[...html.matchAll(patentArticlePattern)].map(m=>m[0]).sort().join('');
const originalTitleCounts={publications:publicPublications.filter(p=>p.publicationLanguage==='zh').length,projects:data.projects.filter(p=>p.titleStatus!=='not-supplied').length,patents:expectedPatentCount};
for(const [key,count] of Object.entries(originalTitleCounts)){
 const file=key+'.html',html=htmls[file];
 check((html.match(secondaryTitlePattern)||[]).length===count,'Chinese original title count '+key);
 const stripTitles=html.replace(secondaryTitlePattern,''),oldDetail=await read(originalTitleBackup+file);
 // Per-record preservation is checked against the latest pre-update snapshot below.
 for(const p of (key==='publications'?publicPublications:data[key]).filter(p=>p.titleStatus!=='not-supplied')){
  const chinese=typeof p.title==='string'?p.title:p.title.zh;
  if(!/\p{Script=Han}/u.test(chinese))continue;
  const publicChinese=chinese.replace('（具体题目未列）','');
  const record=html.match(new RegExp('<article class="'+({publications:'publication',projects:'project',patents:'patent'})[key]+'" id="'+p.id+'"[\\s\\S]*?</article>'))?.[0];
  check(record?.includes('<p class="original-title" data-english-only lang="zh-CN">'+esc(publicChinese)+'</p>'),'Exact Chinese original title rendered '+p.id);
 }
}
check(!htmls['index.html'].includes('original-title'),'Homepage has no additional Chinese title rows');
const addedOriginalTitleCSS='.original-title{font-size:12px;line-height:1.6;color:var(--muted);margin:1px 0 3px;overflow-wrap:anywhere}\nhtml[lang="zh-CN"] [data-english-only]{display:none}\n';
check(historicalCSS.replace(researchOverviewCSS,'').replace(addedOriginalTitleCSS,'').replace('.site-footer>div>span{display:block}','.site-footer span{display:block}')===await read(originalTitleBackup+'assets/css/site.css'),'Only overview, secondary-title CSS and corrected mobile footer selector added');
const originalTitleManifest=JSON.parse(await read(originalTitleBackup+'manifest.json'));
for(const entry of originalTitleManifest.files){const bytes=await fs.readFile(path.join(root,originalTitleBackup,entry.path));check(crypto.createHash('sha256').update(bytes).digest('hex')===entry.sha256,'Original-title backup hash '+entry.path);}

const patentOrderBackup='backups/pre-patent-order-2026-10-30/';
assert.deepStrictEqual(restoredBeforeUpdate,JSON.parse(await read(patentOrderBackup+'data/site.json')));checks++; // Historical metadata baseline preserved through the update ledger.
// Exact per-record changes are limited to the two logged examination-stage tags below.
const displayedPatents=[...htmls['patents.html'].matchAll(/<article class="patent" id="([^"]+)"/g)].map(m=>data.patents.find(p=>p.id===m[1]));
const patentRanks={'granted-invention':0,'utility-model':1,pending:2};
for(let i=1;i<displayedPatents.length;i++){
 const a=displayedPatents[i-1],b=displayedPatents[i];
 check((a.year??-1)>=(b.year??-1),'Patent year descending '+b.id);
 if(a.year!==b.year)continue;
 check(patentRanks[a.type]<=patentRanks[b.type],'Patent type priority within year '+b.id);
 if(a.type!==b.type)continue;
 const da=a.dateVisibility?'':a.grantPublicationDate||a.date||'',db=b.dateVisibility?'':b.grantPublicationDate||b.date||'';
 check(da>=db,'Patent announcement/publication date descending '+b.id);
 if(da===db)check(data.patents.indexOf(a)<data.patents.indexOf(b),'Stable patent order on equal keys '+b.id);
}
check(displayedPatents.slice(0,3).map(p=>p.id).join(',')==='patent-19,patent-14,patent-28','2026 grants before applications, announcement dates descending');
const patentOrderManifest=JSON.parse(await read(patentOrderBackup+'manifest.json'));
for(const entry of patentOrderManifest.files){const bytes=await fs.readFile(path.join(root,patentOrderBackup,entry.path));check(crypto.createHash('sha256').update(bytes).digest('hex')===entry.sha256,'Patent order backup hash '+entry.path);}

const overallReviewBackup='backups/pre-overall-review-2026-10-30/';
assert.deepStrictEqual(restoredBeforeUpdate,JSON.parse(await read(overallReviewBackup+'data/site.json')));checks++;
check(await read('assets/js/site.js')===await read(overallReviewBackup+'assets/js/site.js'),'Shared UI script unchanged');
check(historicalCSS.replace(researchOverviewCSS,'').replace('.site-footer>div>span{display:block}','.site-footer span{display:block}')===await read(overallReviewBackup+'assets/css/site.css'),'Only overview CSS and mobile footer selector changed after overall review');
const overallManifest=JSON.parse(await read(overallReviewBackup+'manifest.json'));
for(const entry of overallManifest.files){const bytes=await fs.readFile(path.join(root,overallReviewBackup,entry.path));check(crypto.createHash('sha256').update(bytes).digest('hex')===entry.sha256,'Overall review backup hash '+entry.path);}
check(overallPublicationReview.summary.reviewedRecords===data.publications.length,'Overall publication review covers all current records');
check(overallPublicationReview.summary.ownerPublicationFieldConfirmationsAllApplied,'Owner corrections remain resolved in overall review');
check(overallPublicationReview.summary.stillMissingOriginalRecordIds.every(id=>data.publications.some(p=>p.id===id)),'Remaining source gaps refer to retained papers');

// Current display policy: retain the archive, omit unselected records from generated pages.
assert.deepStrictEqual(restoredBeforeUpdate,beforeDisplayUpdate);checks++;
check(data.publications.length===52&&publicPublications.length===31,'52 retained papers,31 public papers');
check(publicPublications.filter(p=>p.type==='journal').length===30&&publicPublications.filter(p=>p.type==='conference').map(p=>p.id).join(',')==='pub-52','30 journals and only the PRCV conference retained publicly');
check(data.publicationDisplay.minimumYear===2010,'2010 inclusive publication cutoff');
for(const p of data.publications){
 const expected=p.year>=2010&&(p.type==='journal'||p.conferenceSeries==='PRCV');
 check(isPublicationVisible(p,data.publicationDisplay)===expected,'Owner-selected visibility '+p.id);
 check(htmls['publications.html'].includes('id="'+p.id+'"')===expected,'Exact public record presence '+p.id);
 if(!expected)for(const html of Object.values(htmls))check(!html.includes('id="'+p.id+'"')&&!html.includes('data-publication-ref="'+p.id+'"'),'Hidden paper absent from public pages '+p.id);
 const old=beforeDisplayUpdate.publications.find(old=>old.id===p.id);
 check(p.original===old.original&&p.currentCitation===old.currentCitation&&JSON.stringify(p.source)===JSON.stringify(old.source),'Original publication provenance retained '+p.id);
}
check(!/<option value="200[0-9]"/.test(htmls['publications.html']),'Hidden years absent from filters');
check(htmls['index.html'].includes('论文列表（31）')&&htmls['publications.html'].includes('<span class="page-count">31</span>'),'Counts reflect public list');
const restoreFoundationName=(html,area)=>{
 const current=data.projects.find(p=>p.id==='project-01')[area==='home'?'homeSource':'funder'];
 const previous=beforeFoundationNameUpdate.projects.find(p=>p.id==='project-01')[area==='home'?'homeSource':'funder'];
 for(const lang of ['en','zh'])html=html.split(esc(current[lang])).join(esc(previous[lang]));
 return html;
};
const correctedFoundation=data.projects.find(p=>p.id==='project-01');
check(correctedFoundation.funder.zh==='上海市自然科学基金面上项目'&&correctedFoundation.homeSource.zh===correctedFoundation.funder.zh,'Owner-confirmed Shanghai general-program label in both views');
check(correctedFoundation.funder.en==='Natural Science Foundation of Shanghai — General Program'&&correctedFoundation.homeSource.en===correctedFoundation.funder.en,'Consistent English general-program label');
const recordHTML=(html,kind,id)=>html.match(new RegExp('<article class="'+kind+'" id="'+id+'"[\\s\\S]*?</article>'))?.[0];
const domesticUpdatedIds=['pub-35','pub-36','pub-38'];
const stripUpdatedBibliography=html=>html.replace(/ data-search="[^"]*"/,'').replace(/<h3>[\s\S]*?<\/h3>/,'').replace(/<p class="record-meta">[\s\S]*?<\/p>/,'');
for(const p of publicPublications){
 const current=recordHTML(htmls['publications.html'],'publication',p.id),previous=recordHTML(await read(displayUpdate.backup+'/publications.html'),'publication',p.id);
 check(domesticUpdatedIds.includes(p.id)?stripUpdatedBibliography(current)===stripUpdatedBibliography(previous):current===previous,'Publication unchanged outside evidenced bibliography '+p.id);
}
const domestic36=data.publications.find(p=>p.id==='pub-36'),domestic38=data.publications.find(p=>p.id==='pub-38');
check(domestic36.doi==='10.16652/j.issn.1004-373x.2021.07.024'&&corrected(domestic36,'doi'),'Original-journal DOI supplement');
check(domestic36.titleI18n.en==='Differential evolution algorithm based on proximity and fitness comprehensive ranking','Publisher English title used');
check(domestic38.volume==='35(8)'&&corrected(domestic38,'volume')&&domestic38.verification.status==='institutional-citation-corroborated','Institutional volume correction with honest evidence scope');
const domesticRow36=recordHTML(htmls['publications.html'],'publication','pub-36'),domesticRow38=recordHTML(htmls['publications.html'],'publication','pub-38');
const repaired35=data.publications.find(p=>p.id==='pub-35');
check(repaired35.doi==='10.3969/j.issn.0255-8297.2021.03.013'&&repaired35.doiUrl==='https://www.jas.shu.edu.cn/CN/10.3969/j.issn.0255-8297.2021.03.013','Publisher DOI identifier preserved with working publisher endpoint');
check(recordHTML(htmls['publications.html'],'publication','pub-35').includes('href="'+repaired35.doiUrl+'"')&&!htmls['publications.html'].includes('href="https://doi.org/'+repaired35.doi+'"'),'Broken resolver replaced by verified publisher link');
check(domesticRow36.includes('href="https://doi.org/'+domestic36.doi+'"')&&domesticRow36.includes('data-en="'+domestic36.titleI18n.en+'"'),'Correct DOI and bilingual title rendered');
check(domesticRow38.includes('35(8)')&&domesticRow38.includes('275–278, 302'),'Correct volume and complete pagination rendered');
check(find('publications',{q:domestic36.doi,year:'2021'}).map(p=>p.id).join(',')==='pub-36','Supplemented DOI searchable');
const domesticManifest=JSON.parse(await read(domesticUpdate.backup+'/manifest.json'));
for(const entry of domesticManifest.files){const bytes=await fs.readFile(path.join(root,domesticUpdate.backup,entry.path));check(crypto.createHash('sha256').update(bytes).digest('hex')===entry.sha256,'Domestic-update backup hash '+entry.path);}
for(const p of data.projects){
 const current=recordHTML(maintenanceHtmls['projects.html'],'project',p.id);
 let previous=recordHTML(await read(displayUpdate.backup+'/projects.html'),'project',p.id);
 if(p.titleStatus==='not-supplied'){
  previous=previous.replace(/<h3>[\s\S]*?<\/h3>/,'').replace(secondaryTitlePattern,'');
  check(!current.includes('<h3>')&&!current.includes('original-title'),'Missing project title left blank '+p.id);
 }
 check(restoreFoundationName(current,'projects')===previous,'Known project information retained outside confirmed foundation label '+p.id);
}
const normalizeStage=html=>html.replace(/ data-stage="[^"]+"/,'').replace(/<span class="tag [^"]+"><span data-en="[^"]*" data-zh="[^"]*">[^<]*<\/span><\/span>/,'');
for(const p of beforeMaintenanceUpdate.patents){
 const current=recordHTML(maintenanceHtmls['patents.html'],'patent',p.id),previous=recordHTML(await read(displayUpdate.backup+'/patents.html'),'patent',p.id);
 check(['patent-26','patent-27'].includes(p.id)?normalizeStage(current)===normalizeStage(previous):current===previous,'Patent unchanged except logged examination stage '+p.id);
}
for(const p of data.patents.filter(p=>['patent-26','patent-27'].includes(p.id)))check(p.stage==='substantive-examination'&&p.type==='pending'&&p.stageEvidence.eventCode==='SE01'&&p.currentLegalStatusVerified===false,'Third-party stage evidence does not imply authorization or official current validity '+p.id);
for(const s of data.standards){
 check(s.publicationDate==='2013-10-21'&&s.implementationDate==='2014-10-01'&&s.dateAsRecorded==='2013-10-01','Official labelled dates with original date retained '+s.code);
 check(s.dateEvidence.kind==='official-standard-registry'&&s.dateEvidence.url.startsWith('https://std.samr.gov.cn/'),'Official standard date source '+s.code);
}
check(!/standard-record|Industry standards contributions|行业标准参与/.test(htmls['about.html']),'Historical standards section hidden in both languages');
const stripStandards=html=>html.replace(/<section class="about-section"><h2><span data-en="Industry standards contributions" data-zh="行业标准参与">[\s\S]*?<\/section>/g,'');
check(stripStandards(restoreDirectionCopy(maintenanceHtmls['about.html']))===stripStandards(await read(displayUpdate.backup+'/about.html')),'CV unchanged outside hidden standards section and direction metadata');
const stripPublicationListLink=html=>html.replace(/<a data-local href="publications.html" class="text-link">[\s\S]*?<\/a>/,'');
const stripHomeProjectColumns=html=>html.replace(/<div class="project-columns">[\s\S]*?<\/div>/,'');
const normalizeHomePaperOrder=html=>html.replace(/<div class="selected-grid">([\s\S]*?)<\/div>/,(_,cards)=>'<div class="selected-grid">'+[...cards.matchAll(/<article class="publication compact"[\s\S]*?<\/article>/g)].map(m=>m[0]).sort().join('')+'</div>');
check(normalizeHomePaperOrder(stripHomeProjectColumns(stripPublicationListLink(restoreFoundationName(restoreDirectionCopy(maintenanceHtmls['index.html']),'home'))))===normalizeHomePaperOrder(stripHomeProjectColumns(stripPublicationListLink(await read(displayUpdate.backup+'/index.html')))),'Homepage unchanged outside known direction copy, publication order, link and project grouping updates');
const homePaperOrder=[...htmls['index.html'].matchAll(/data-publication-ref="([^"]+)"/g)].map(m=>data.publications.find(p=>p.id===m[1]));
for(let i=1;i<homePaperOrder.length;i++){
 const previous=homePaperOrder[i-1],current=homePaperOrder[i];
 check(previous.year>=current.year,'Home papers ordered newest first '+current.id);
 if(previous.year===current.year)check(previous.featuredOrder<=current.featuredOrder,'Home same-year paper order retained '+current.id);
}
const homeGroupingBackup='backups/pre-home-project-groups-2026-10-30/';
assert.deepStrictEqual(restoredBeforeDirectionCopy,JSON.parse(await read(homeGroupingBackup+'data/site.json')));checks++;
check(restoreDirectionCopy(restoreProjectCategoryLabel(maintenanceHtmls['projects.html']))===await read(homeGroupingBackup+'projects.html'),'Projects detail content unchanged outside confirmed category label and direction metadata');
const beforeHomeGrouping=await read(homeGroupingBackup+'index.html');
const compactProjectRow=(html,id)=>html.match(new RegExp('<article class="project compact" id="featured-'+id+'"[\\s\\S]*?</article>'))?.[0];
for(const p of data.projects.filter(p=>p.featured))check(compactProjectRow(htmls['index.html'],p.id)===compactProjectRow(beforeHomeGrouping,p.id),'Featured project content retained '+p.id);
for(const category of ['funded','industry']){
 const section=htmls['index.html'].match(new RegExp('<section class="project-column" data-project-category="'+category+'">([\\s\\S]*?)</section>'))?.[1]||'';
 const actualIds=[...section.matchAll(/id="featured-([^"]+)"/g)].map(m=>m[1]).sort();
 const expectedIds=data.projects.filter(p=>p.featured&&(category==='funded'?['funded','institutional'].includes(p.category):p.category==='industry')).map(p=>p.id).sort();
 assert.deepStrictEqual(actualIds,expectedIds);checks++;
}

const ieeeRecord=JSON.parse(await read('docs/audits/overall-publications-iciibms-refresh-2026-10-30.json'));
check(data.publications.find(p=>p.id==='pub-23').venue.startsWith(ieeeRecord['container-title'][0]),'Conference name follows IEEE-deposited title');
const currentUpdateManifest=JSON.parse(await read(displayUpdate.backup+'/manifest.json'));
for(const entry of currentUpdateManifest.files){const bytes=await fs.readFile(path.join(root,displayUpdate.backup,entry.path));check(crypto.createHash('sha256').update(bytes).digest('hex')===entry.sha256,'Display update backup hash '+entry.path);}

const remainingOriginalSourceGaps=overallPublicationReview.summary.stillMissingOriginalRecordIds.filter(id=>id!=='pub-36');
const result={status:'PASS',checks,source:{path:data.meta.primarySource.path,sha256:data.meta.primarySource.sha256},records:{publications:data.publications.length,projects:23,patents:expectedPatentCount},englishDetailChineseOriginalTitles:originalTitleCounts,displayedPublications:publicPublications.length,hiddenPublications:data.publications.length-publicPublications.length,rawSourceRecordsRetained:true,displayPolicy:data.publicationDisplay,projectCategories:projectCounts,patentLinks:{records:expectedPatentCount,exactDocumentPDFs:22},preprints:{records:data.preprints.length,visible:data.preprintDisplay.visible,countedAsFormal:false},maintenanceUpdate:{date:maintenanceUpdate.date,completedProjects:maintenanceUpdate.completedProjectIds,addedPatents:maintenanceUpdate.additions},emailProtection:'Click-to-reveal and copy; original addresses preserved in excluded local archives. Public repository source is not private.',externalAudit:{publications:{cvRecords:49,previousAuditIndependentBibliographicMatches:39,newPubMedIndexMatches:overallPublicationReview.summary.newlyIdentifiedInPubMed,originalJournalRecordsStillNotRetrieved:remainingOriginalSourceGaps.length,publicOriginalSourceGaps:remainingOriginalSourceGaps.filter(id=>publicPublications.some(p=>p.id===id)).length,domesticJournalUpdate:{appliedRecords:['pub-36','pub-38'],publisherMetadataConfirmed:['pub-36'],institutionallyCorroborated:['pub-38'],remainingOriginalSourceGapIds:remainingOriginalSourceGaps,audit:'docs/audits/domestic-journals-review-2026-10-30.md'},withPartialOrInstitutionalSupport:4,addedFormalRecords:3,scope:'Seven original journal records remain unretrieved, five publicly displayed. Four public records have partial catalogue, citing-paper or institutional support; this is not complete field verification. Historical review counts remain in the original audits.'},patents:{originalPublicationFrontPages:23,currentOfficialLegalStatusesConfirmed:0,ownerConfirmedPatentAdditions:2,ownerConfirmedGrantTransition:1}},patentTypes:types,localLinkReferences:localLinks,externalURLs:externalURLs.size,legacyRecordsRetained:{publications:29,projects:18,patents:18},home:{publications:8,projectGroups:{funded:data.projects.filter(p=>p.featured&&['funded','institutional'].includes(p.category)).length,industry:data.projects.filter(p=>p.featured&&p.category==='industry').length},projectSourceCategories:Object.fromEntries(Object.keys(data.projectCategories).map(key=>[key,data.projects.filter(p=>p.featured&&p.category===key).length]))},browserQA:'Actual browser interaction and pixel layout are not verified by this script.',externalVerification:'See docs/audits for per-field publisher/registry and patent-document verification. Seven original journal records still have source gaps, five of them publicly displayed, and current official patent legal statuses remain unconfirmed. IEEE conference naming, official standard dates and the two third-party SE01 events have been applied through the display-update ledger. Other field-specific source questions retain their original evidence boundaries. Quartiles are not asserted.'};
await fs.writeFile(path.join(root,'docs/verification.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
