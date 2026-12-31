import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isPublicationVisible } from './display-policy.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(await fs.readFile(path.join(root, 'data/site.json'), 'utf8'));
const contentUpdateDate = new Date(data.meta.contentUpdate + 'T00:00:00Z');
if (!Number.isFinite(contentUpdateDate.getTime()) || contentUpdateDate.toISOString().slice(0,10) !== data.meta.contentUpdate) {
  throw new Error('meta.contentUpdate must be a valid YYYY-MM-DD date.');
}
const contentUpdateLabel = {
  en: 'Updated ' + new Intl.DateTimeFormat('en-US', {year:'numeric', month:'long', timeZone:'UTC'}).format(contentUpdateDate),
  zh: '更新于' + new Intl.DateTimeFormat('zh-CN', {year:'numeric', month:'long', timeZone:'UTC'}).format(contentUpdateDate)
};
const publicPublications = data.publications.filter(p => isPublicationVisible(p,data.publicationDisplay));
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bi = (en, zh) => '<span data-en="' + esc(en) + '" data-zh="' + esc(zh) + '">' + esc(en) + '</span>';
const tr = v => typeof v === 'string' ? esc(v) : bi(v.en, v.zh);
const cleanPublicText = s => s.replace('（具体题目未列）','').replace(/\s*\(specific title not supplied\)/g,'').replace(/\s*\(as recorded\)/g,'');
const publicText = value => typeof value === 'string' ? esc(cleanPublicText(value)) : bi(cleanPublicText(value.en),cleanPublicText(value.zh));
const originalChineseTitle = (zh,en) => zh && en && zh !== en && /\p{Script=Han}/u.test(zh)
  ? '<p class="original-title" data-english-only lang="zh-CN">' + esc(cleanPublicText(zh)) + '</p>' : '';
const pageNames = {home:['Home','首页'],publications:['Publications','论文成果'],projects:['Projects','科研项目'],patents:['Patents','专利成果'],about:['About / CV','关于 / 履历']};
const pageFile = key => key === 'home' ? 'index.html' : key + '.html';
const local = (file, label, cls = '') => '<a data-local href="' + esc(file) + '" class="' + cls + '">' + label + '</a>';
const external = (url, text) => '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + text + '<span class="sr-only">' + bi(' (opens in a new tab)','（在新标签页打开）') + '</span></a>';
const authorText = value => esc(value).replace(/(Guogang Cao|Cao Guogang|Cao, G\.|Cao G\b|G\. Cao|G Cao\b|C\. Guogang|C Guogang\b|CAO Guogang|曹国刚)/g, '<strong>$1</strong>');
function recordAttrs(p, kind, search) {
  return ' id="' + esc(p.id) + '" data-record data-year="' + (p.year ?? 'unknown') + '" data-kind="' + esc(kind) + '" data-search="' + esc(search) + '"';
}
const authorRoleNames = {'first-author':['First author','第一作者'],'corresponding':['Corresponding author','通讯作者'],'co-corresponding':['Co-corresponding author','共同通讯作者'],'co-author':['Co-author','合作作者']};
const contributionRank = p => p.authorRoles.includes('first-author') ? 0 : p.authorRoles.some(role => ['corresponding','co-corresponding'].includes(role)) ? 1 : 2;
const publicationOrder = (a,b) =>
  ({journal:0,conference:1}[a.type] - {journal:0,conference:1}[b.type]) ||
  ({en:0,zh:1}[a.publicationLanguage] - {en:0,zh:1}[b.publicationLanguage]) ||
  contributionRank(a) - contributionRank(b);
function emailContacts() {
  return '<div class="email-contacts">' + data.meta.emailContacts.map(contact =>
    '<div class="email-contact" data-email-contact data-encoded="' + esc(contact.encoded) + '">' +
    '<button type="button" class="email-reveal" data-email-reveal hidden>' + tr(contact.label) + '</button>' +
    '<span class="email-value" data-email-value hidden></span>' +
    '<span class="sr-only" data-email-feedback role="status" aria-live="polite"></span></div>').join('') +
    '<noscript><p>' + bi('Enable JavaScript to view email addresses, or visit the university profile.','启用 JavaScript 查看邮箱，或访问学校个人主页。') + '</p></noscript></div>';
}

function publication(p, compact = false) {
  const details = [p.venue, p.year, p.issue && !String(p.volume).includes('(') ? p.volume + '(' + p.issue + ')' : p.volume, p.displayPages ?? p.pages].filter(v => v !== null && v !== '').join(' · ');
  const doiUrl = p.doi ? (p.doiUrl || 'https://doi.org/' + p.doi) : null;
  const doiLink = p.doi ? '<a class="doi" href="' + esc(doiUrl) + '" target="_blank" rel="noopener noreferrer">DOI: ' + esc(p.doi) + '<span class="sr-only">' + bi(' (opens in a new tab)','（在新标签页打开）') + '</span></a>' : '';
  const titleText = p.titleI18n ? tr(p.titleI18n) : esc(p.title);
  const url = doiUrl || p.url;
  const title = url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + titleText + '<span class="sr-only">' + bi(' (opens in a new tab)','（在新标签页打开）') + '</span></a>' : titleText;
  if (compact) return '<article class="publication compact" data-publication-ref="' + esc(p.id) + '"><h3>' + title + '</h3><p class="compact-meta"><span>' + esc(p.venue) + '</span><span>' + (p.year ?? '') + '</span>' + (p.doi ? '<a class="doi" href="' + esc(doiUrl) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc('DOI: ' + p.title) + '">DOI<span class="sr-only">' + bi(' (opens in a new tab)','（在新标签页打开）') + '</span></a>' : '') + '</p></article>';
  const roles = (p.authorRoles || []).filter(role=>role !== 'co-author');
  return '<article class="publication"' + recordAttrs(p, p.type, [p.authors,p.title,p.titleI18n?.en,p.titleI18n?.zh,p.venue,p.doi,p.year].filter(Boolean).join(' ')) + '>' +
    '<h3>' + title + '</h3>' + originalChineseTitle(p.title,p.titleI18n?.en) + '<p class="authors">' + authorText(p.authors) + (roles.length ? ' <span class="author-roles">' + roles.map(role=>bi(...authorRoleNames[role])).join(' · ') + '</span>' : '') + '</p>' +
    '<p class="record-meta">' + esc(details) + (doiLink ? ' · ' + doiLink : '') + '</p></article>';
}
function preprint(p) {
  const roles = (p.authorRoles || []).filter(role => role !== 'co-author');
  const authorRole = roles.length ? ' <span class="author-roles">' + roles.map(role => bi(...authorRoleNames[role])).join(' · ') + '</span>' : '';
  return '<article class="publication preprint" id="' + esc(p.id) + '" data-preprint-ref="' + esc(p.id) + '">' +
    '<h3>' + external(p.url, esc(p.title)) + '</h3>' +
    '<p class="authors">' + authorText(p.authors) + authorRole + '</p>' +
    '<p class="record-meta"><span class="tag">' + bi('Preprint', '预印本') + '</span><span>' + esc(p.venue) + '</span>' +
    '<span>' + bi('Posted ', '发布于 ') + esc(p.postedDate) + '</span><span>' + external('https://doi.org/' + p.doi, 'DOI: ' + esc(p.doi)) + '</span></p></article>';
}
function preprintsSection() {
  if (data.preprintDisplay?.visible === false) return '';
  const records = [...(data.preprints || [])].sort((a, b) => b.postedDate.localeCompare(a.postedDate));
  if (!records.length) return '';
  const heading = sectionTitle('Preprints', '预印本')
    .replace('<h2>', '<h2 id="preprints-title">')
    .replace('</h2>', ' <span class="page-count">' + records.length + '</span></h2>');
  return '<section id="preprints" class="preprints-section" aria-labelledby="preprints-title">' +
    heading + '<div class="preprint-list">' + records.map(preprint).join('') + '</div></section>';
}
const statusEn = {'在研':'Ongoing','结题':'Completed','已结题':'Completed'};
function visibleProjectFunding(p) {
  const amount = String(p.amount || '').replace(/[,\s]/g,'');
  const wan = amount.match(/^(\d+(?:\.\d+)?)万(?:元)?$/);
  const yuan = amount.match(/^(\d+(?:\.\d+)?)元$/);
  const value = wan ? Number(wan[1]) : yuan ? Number(yuan[1]) / 10000 : null;
  return value !== null && value >= (data.projectDisplay?.minimumFundingWan ?? 5) ? p.amount : '';
}
function project(p, compact = false) {
  const recordedStatus = p.status ?? p.statusOriginal;
  const status = recordedStatus === '结题' ? '已结题' : recordedStatus;
  const funding = visibleProjectFunding(p);
  if (compact) {
    const years = p.period.match(/\d{4}/g) || [];
    const period = [...new Set(years)].join('–');
    return '<article class="project compact" id="featured-' + esc(p.id) + '"><h4>' + tr(p.title) + '</h4><p class="compact-meta"><span>' + esc(period) + '</span>' + (p.category === 'industry' ? '' : '<span>' + tr(p.homeSource || p.funder) + '</span>') + '<span>' + tr(p.homeRole || p.role) + '</span></p></article>';
  }
  return '<article class="project" id="' + esc(p.id) + '">' + (p.titleStatus === 'not-supplied' ? '' : '<h3>' + publicText(p.title) + '</h3>' + originalChineseTitle(p.title.zh,p.title.en)) +
    '<p class="record-meta"><span>' + esc(p.period) + '</span><span>' + publicText(p.funder) + '</span><span>' + tr(p.role) + '</span>' +
    (p.number ? '<span>' + esc(p.number) + '</span>' : '') + (funding ? '<span>' + bi('Funding: ','经费：') + esc(funding) + '</span>' : '') +
    (status ? '<span>' + bi(statusEn[status],status) + '</span>' : '') + '</p></article>';
}
const patentTypes = {'granted-invention':['Granted invention','授权发明'],'utility-model':['Granted utility model','授权实用新型'],'pending':['Applications','申请中']};
const dateTypes = {'grant':['Grant publication date','授权公告日'],'publication':['Publication date','公布日'],'application':['Application date','申请日']};
const patentTypeRank = {'granted-invention':0,'utility-model':1,pending:2};
const patentSortDate = p => p.dateVisibility ? '' : p.grantPublicationDate || p.date || '';
const patentOrder = (a,b) => (b.year ?? -1) - (a.year ?? -1) ||
  patentTypeRank[a.type] - patentTypeRank[b.type] || patentSortDate(b).localeCompare(patentSortDate(a));
function patent(p) {
  const stage = data.patentStages[p.stage];
  const documentNumber = p.grantPublicationNumber || p.number;
  const recordDate = p.dateVisibility ? null : p.grantPublicationDate || p.date;
  const recordDateKind = p.grantPublicationDate ? 'grant' : p.dateKind;
  const type = p.type === 'utility-model' ? bi('Utility model','实用新型') : bi('Invention','发明专利');
  return '<article class="patent"' + recordAttrs(p,p.type,[p.title.en,p.title.zh,p.inventors,p.number,p.grantPublicationNumber,p.applicationNumber,p.original,p.currentCitation,JSON.stringify(p.statusHistory||[])].join(' ')) + ' data-stage="' + esc(p.stage) + '">' +
    '<h3>' + external(p.links.record,tr(p.title)) + '</h3>' + originalChineseTitle(p.title.zh,p.title.en) + '<p class="authors" lang="zh-CN">' + authorText(p.inventors) + '</p>' +
    '<p class="record-meta"><span class="patent-number">' + external(p.links.record,esc(documentNumber)) + '</span>' + (p.links.pdf ? '<span>' + external(p.links.pdf,'PDF') + '</span>' : '') + (recordDate ? '<span>' + bi(...dateTypes[recordDateKind]) + ': ' + esc(recordDate) + '</span>' : '') + (p.applicationNumber ? '<span>' + bi('Application: ','申请号：') + esc(p.applicationNumber) + '</span>' : '') +
    '<span>' + type + '</span><span class="tag ' + esc(p.stage) + '">' + tr(stage) + '</span></p></article>';
}
function sectionTitle(en, zh, href, linkEn, linkZh) {
  return '<div class="section-heading"><h2>' + bi(en,zh) + '</h2>' + (href ? local(href,bi(linkEn,linkZh) + ' <span aria-hidden="true">↗</span>','text-link') : '') + '</div>';
}
function filters(kind, records) {
  const years = [...new Set(records.map(p => p.year))].filter(Boolean).sort((a,b) => b-a);
  const options = kind === 'patents' ? patentTypes : {journal:['Journal articles','期刊论文'],conference:['Conference papers','会议论文']};
  const placeholder = kind === 'patents' ? ['Title, inventor or patent number…','题目、发明人或专利号…'] : ['Title, author, journal or DOI…','题目、作者、期刊或 DOI…'];
  return '<form class="filters' + (kind === 'patents' ? ' has-status' : '') + '" role="search" data-filters autocomplete="off"><div class="search-field"><label for="search">' + bi('Search','检索') + '</label>' +
    '<input id="search" name="q" type="search" data-en-placeholder="' + placeholder[0] + '" data-zh-placeholder="' + placeholder[1] + '" placeholder="' + placeholder[0] + '"></div>' +
    '<div><label for="year">' + bi(kind === 'patents' ? 'Record year' : 'Year',kind === 'patents' ? '记录年份' : '年份') + '</label><select id="year" name="year"><option value="" data-en="All years" data-zh="全部年份">All years</option>' +
    years.map(y => '<option value="' + y + '">' + y + '</option>').join('') + (records.some(p => !p.year) ? '<option value="unknown" data-en="Year not specified" data-zh="未列年份">Year not specified</option>' : '') + '</select></div>' +
    '<div><label for="type">' + bi('Type','类型') + '</label><select id="type" name="type"><option value="" data-en="All types" data-zh="全部类型">All types</option>' +
    Object.entries(options).map(([v,n]) => '<option value="' + v + '" data-en="' + esc(n[0]) + '" data-zh="' + esc(n[1]) + '">' + esc(n[0]) + '</option>').join('') + '</select></div>' + (kind === 'patents' ? '<div class="stage-field"><label for="stage">' + bi('Status','状态') + '</label><select id="stage" name="stage"><option value="" data-en="All statuses" data-zh="全部状态">All statuses</option>' + Object.entries(data.patentStages).filter(([key])=>records.some(p=>p.stage===key)).map(([key,n])=>'<option value="' + key + '" data-en="' + esc(n.en) + '" data-zh="' + esc(n.zh) + '">' + esc(n.en) + '</option>').join('') + '</select></div>' : '') + '<button type="reset" class="reset-button">' + bi('Reset','重置') + '</button></form>' +
    '<p class="results-count" role="status" aria-live="polite" aria-atomic="true" data-results></p>';
}
function home() {
  const featuredPublications = publicPublications.filter(p => p.featured).sort((a,b) => (b.year ?? 0)-(a.year ?? 0) || a.featuredOrder-b.featuredOrder);
  const projectColumns = [
    ['funded',data.home.projectLabels.funded,['funded','institutional']],
    ['industry',data.home.projectLabels.industry,['industry']]
  ];
  const patentStats = [
    [data.patents.length,'Patent records','专利记录'],
    [data.patents.filter(p => p.type === 'granted-invention').length,'Granted inventions','授权发明'],
    [data.patents.filter(p => p.type === 'utility-model').length,'Granted utility models','授权实用新型'],
    [data.patents.filter(p => p.type === 'pending').length,'Applications','申请中']
  ];
  return '<section class="profile" aria-labelledby="profile-name"><div class="profile-nameblock"><h1 id="profile-name">' + tr(data.meta.name) + '<span class="degree">Ph.D.</span></h1></div>' +
    '<div class="profile-details"><div class="profile-affiliation"><p class="profile-role">' + tr(data.meta.title) + ' · ' + tr(data.meta.supervisionRole) + '</p><p class="profile-school">' + tr(data.meta.affiliation) + '</p><p class="profile-faculty">' + tr(data.meta.faculty) + '</p></div><div class="contact-links">' +
    emailContacts() + local('about.html',bi('About & CV','个人履历') + ' <span aria-hidden="true">↗</span>') + '</div></div>' +
    '<img class="portrait" src="assets/images/portrait.jpg" width="104" height="104" alt="Guogang Cao" data-en-alt="Portrait of Guogang Cao" data-zh-alt="曹国刚照片" fetchpriority="high"></section>' +
    '<section class="research" aria-labelledby="research-title"><h2 id="research-title" class="research-overview">' + bi('Research focus: ','研究方向：') + tr(data.home.researchFocus) + '</h2><div class="direction-grid">' +
    data.directions.map((d,i) => '<article class="direction"><span class="direction-number" aria-hidden="true">0' + (i+1) + '</span><h3>' + tr(d.title) + '</h3><p>' + tr(d.description) + '</p></article>').join('') + '</div></section>' +
    '<section class="selected-publications" aria-labelledby="selected-title">' + sectionTitle('Selected publications','代表论文','publications.html','Publication list (' + publicPublications.length + ')','论文列表（' + publicPublications.length + '）').replace('<h2>','<h2 id="selected-title">') +
    '<div class="selected-grid">' + featuredPublications.map(p => publication(p,true)).join('') + '</div></section>' +
    '<section class="featured-projects" aria-labelledby="projects-title">' + sectionTitle('Featured projects','重点项目','projects.html','All projects','全部项目').replace('<h2>','<h2 id="projects-title">') +
    '<div class="project-columns">' + projectColumns.map(([category,label,sourceCategories]) => '<section class="project-column" data-project-category="' + category + '"><h3 class="project-column-title">' + tr(label) + '</h3>' +
      sourceCategories.flatMap(sourceCategory => data.projects.filter(p => p.featured && p.category === sourceCategory).sort((a,b) => a.featuredOrder-b.featuredOrder)).map(p => project(p,true)).join('') + '</section>').join('') + '</div></section>' +
    '<section class="patent-overview" aria-labelledby="patent-overview-title">' + sectionTitle('Patents','专利成果','patents.html','All patents','全部专利').replace('<h2>','<h2 id="patent-overview-title">') +
    '<dl class="patent-stats">' + patentStats.map(([count,en,zh]) => '<div><dt>' + bi(en,zh) + '</dt><dd><span class="stat-value">' + count + '</span><span class="stat-unit">' + bi('','项') + '</span></dd></div>').join('') + '</dl><h3 id="patent-themes-title" class="sr-only">' + bi('Patent technology areas','专利技术方向') + '</h3><ul class="patent-themes" aria-labelledby="patent-themes-title">' + data.home.patentThemes.map(theme=>'<li>' + tr(theme.title) + '</li>').join('') + '</ul></section>';
}
function publicationsPage() {
  const years = [...new Set(publicPublications.map(p => p.year))].sort((a,b) => (b ?? 0)-(a ?? 0));
  return '<header class="page-heading"><p class="eyebrow">' + bi('Research output','研究成果') + '</p><h1>' + bi('Publications','论文成果') + '<span class="page-count">' + publicPublications.length + '</span></h1><p>' + bi('Journal articles and conference papers, grouped by publication year.','期刊论文与会议论文，按发表年份分组。') + '</p></header>' +
    filters('publications',publicPublications) +
    '<div class="record-groups">' + years.map(y => '<section class="year-group" data-group><h2 class="year-heading">' + (y ?? bi('Other publications','其他论文')) + '</h2><div>' + publicPublications.filter(p => p.year === y).sort(publicationOrder).map(p => publication(p)).join('') + '</div></section>').join('') + '</div>' +
    '<p class="empty-state" data-empty hidden>' + bi('No matching publications. Try another keyword or reset the filters.','没有匹配的论文。请尝试其他关键词或重置筛选。') + '</p>' + preprintsSection();
}
function projectsPage() {
  return '<header class="page-heading"><p class="eyebrow">' + bi('Research & development','科研与研发') + '</p><h1>' + bi('Projects','科研项目') + '<span class="page-count">' + data.projects.length + '</span></h1><p>' + bi('Research funding, industry-sponsored R&D and university projects.','科研基金、横向研发项目与校内项目。') + '</p></header>' +

    '<nav class="section-tabs" aria-label="Project categories">' + Object.entries(data.projectCategories).map(([key,label]) => { const count = data.projects.filter(p=>p.category===key).length; return local('projects.html#' + key,bi(label.en + ' · ' + count,label.zh + ' · ' + count)); }).join('') + '</nav>' +
    Object.entries(data.projectCategories).map(([key,label]) => '<section class="project-category" id="' + key + '"><h2>' + tr(label) + '</h2>' + data.projects.filter(p => p.category === key).map(p => project(p)).join('') + '</section>').join('');
}
function patentsPage() {
  return '<header class="page-heading"><p class="eyebrow">' + bi('Technology & intellectual property','技术与知识产权') + '</p><h1>' + bi('Patents','专利成果') + '<span class="page-count">' + data.patents.length + '</span></h1><p>' + bi('Inventions, utility models and patent applications.','发明、实用新型与申请中专利。') + '</p></header>' +
    '<div class="patent-summary" aria-label="Patent categories">' + Object.entries(patentTypes).map(([key,n]) => '<span><strong>' + data.patents.filter(p => p.type === key).length + '</strong> ' + bi(...n) + '</span>').join('') + '</div>' +

    filters('patents',data.patents) + '<div class="patent-list">' + [...data.patents].sort(patentOrder).map(patent).join('') + '</div><p class="empty-state" data-empty hidden>' + bi('No matching patents. Try another keyword or reset the filters.','没有匹配的专利。请尝试其他关键词或重置筛选。') + '</p>';
}
function aboutPage() {
  const list = items => '<ul class="cv-list">' + items.map(item=>'<li>' + tr(item) + '</li>').join('') + '</ul>';
  const experience = '<section class="about-section" id="experience"><h2>' + bi('Professional experience','工作经历') + '</h2><dl class="timeline">' +
    data.appointments.map(e => '<div><dt>' + tr(e.period) + '</dt><dd><h3>' + tr(e.institution) + '</h3><p>' + tr(e.role) + ' · ' + tr(e.department) + '</p>' + (e.departmentTransition ? '<p class="department-history">' + tr(e.departmentTransition.description) + '</p>' : '') + '<p class="cv-detail">' + tr(e.summary) + '</p></dd></div>').join('') + '</dl></section>';
  const education = '<section class="about-section" id="education"><h2>' + bi('Education','教育背景') + '</h2><dl class="timeline">' +
    data.education.map(e => '<div><dt>' + esc(e.period) + '</dt><dd><h3>' + tr(e.degree) + ' · ' + tr(e.field) + '</h3><p>' + tr(e.institution) + ' · ' + tr(e.school) + '</p><p class="cv-detail"><strong>' + bi('Thesis: ','学位论文：') + '</strong>' + tr(e.thesis) + '</p><p class="cv-detail">' + tr(e.summary) + '</p>' + (e.supervisor ? '<p class="cv-detail">' + bi('Supervisor: ','导师：') + tr(e.supervisor) + '</p>' : '') + (e.funding ? '<p class="cv-detail">' + tr(e.funding) + '</p>' : '') + '</dd></div>').join('') + '</dl></section>';
  return '<header class="page-heading"><p class="eyebrow">' + bi('Background & experience','背景与经历') + '</p><h1>' + bi('About / CV','关于 / 履历') + '</h1><p>' + tr(data.meta.name) + ' · ' + tr(data.meta.title) + ' · ' + tr(data.meta.supervisionRole) + ' · ' + tr(data.meta.affiliation) + '</p></header>' +
    '<div class="about-layout"><div>' + experience + education +
    '<section class="about-section"><h2>' + bi('Professional qualifications','专业技术资格') + '</h2>' + list(data.qualifications.map(q=>({en:q.year+' · '+q.title.en,zh:q.year+'年 · '+q.title.zh}))) + '</section>' +
    '<section class="about-section"><h2>' + bi('Academic appointments & memberships','学术兼职与会员') + '</h2>' + list(data.academicAppointments) + '</section>' +
    '<section class="about-section"><h2>' + bi('Journal & conference reviewing','期刊与会议审稿') + '</h2><h3>' + bi('Selected journals','主要期刊') + '</h3><div class="review-grid">' + list(data.reviewing.journals.filter(j=>j.selected)) + '</div><h3>' + bi('Conference','会议') + '</h3>' + list(data.reviewing.conferences) + '</section></div>' +
    '<aside class="about-aside"><section id="contact"><h2>' + bi('Contact','联系方式') + '</h2>' + emailContacts() + '<p>' + external(data.meta.chineseProfile,bi('University profile (Chinese)','学校个人主页（中文）')) + '</p></section></aside></div>';
}
function page(key, body) {
  const [en,zh] = pageNames[key];
  const enTitle = key === 'home' ? 'Guogang Cao | Medical Imaging & AI' : en + ' | Guogang Cao';
  const zhTitle = key === 'home' ? '曹国刚 | 医学影像与人工智能' : zh + ' | 曹国刚';
  const desc = key === 'home' ? 'Guogang Cao, Senior Engineer at Shanghai Institute of Technology. Ophthalmic image AI, medical image computing, and medical software & devices.' : en + ' of Guogang Cao, Senior Engineer at Shanghai Institute of Technology.';
  const zhDesc = '曹国刚，上海应用技术大学高级工程师。眼科图像智能分析、医学影像智能计算、医疗软件与装备。' + zh + '。';
  const canonical = data.meta.baseUrl + (key === 'home' ? '' : pageFile(key));
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title data-en="' + esc(enTitle) + '" data-zh="' + esc(zhTitle) + '">' + esc(enTitle) + '</title><meta name="description" content="' + esc(desc) + '" data-en-content="' + esc(desc) + '" data-zh-content="' + esc(zhDesc) + '">' +
    '<meta name="color-scheme" content="light"><meta name="theme-color" content="#f8fafc"><link rel="canonical" href="' + canonical + '">' +
    '<meta property="og:type" content="website"><meta property="og:title" content="' + esc(enTitle) + '" data-en-content="' + esc(enTitle) + '" data-zh-content="' + esc(zhTitle) + '"><meta property="og:description" content="' + esc(desc) + '" data-en-content="' + esc(desc) + '" data-zh-content="' + esc(zhDesc) + '"><meta property="og:url" content="' + canonical + '"><meta property="og:image" content="' + data.meta.baseUrl + 'assets/images/portrait.jpg">' +
    '<link rel="icon" href="assets/images/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="assets/css/site.css">' +
    '<script src="assets/js/filters.js" defer></script><script src="assets/js/site.js" defer></script>' +
    '<script type="application/ld+json">' + JSON.stringify({'@context':'https://schema.org','@type':'Person',name:'Guogang Cao',alternateName:'曹国刚',jobTitle:'Senior Engineer',url:data.meta.baseUrl,image:data.meta.baseUrl+'assets/images/portrait.jpg',affiliation:{'@type':'CollegeOrUniversity',name:'Shanghai Institute of Technology'},knowsAbout:data.directions.map(d=>d.title.en)}).replace(/</g,'\\u003c') + '</script>' +
    '</head><body class="page-' + key + '"><a class="skip-link" href="#main">' + bi('Skip to content','跳至正文') + '</a>' +
    '<header class="site-header"><div class="header-inner">' + local('index.html','<span class="brand-name"><span lang="zh-CN">' + esc(data.meta.name.zh) + '</span><span class="brand-separator" aria-hidden="true"> / </span><span lang="en">' + esc(data.meta.name.en) + '</span></span>','brand') +
    '<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-navigation">' + bi('Menu','菜单') + ' <span aria-hidden="true">☰</span></button>' +
    '<nav id="site-navigation" class="site-navigation" aria-label="Main navigation">' +
    Object.entries(pageNames).map(([k,n]) => '<a data-local href="' + pageFile(k) + '"' + (key === k ? ' aria-current="page"' : '') + '>' + bi(...n) + '</a>').join('') +
    '</nav><div class="language-switch" role="group" aria-label="Language"><button type="button" data-set-language="en" lang="en" aria-label="English" aria-pressed="true">EN</button><button type="button" data-set-language="zh" lang="zh-CN" aria-label="简体中文" aria-pressed="false">中文</button></div></div></header>' +
    '<main id="main" class="site-main" tabindex="-1">' + body + '</main><footer class="site-footer"><div><span>' + tr(data.meta.name) + ' · ' + tr(data.meta.affiliation) + '</span><span>' + tr(contentUpdateLabel) + '</span></div></footer></body></html>\n';
}
const bodies = {home:home(),publications:publicationsPage(),projects:projectsPage(),patents:patentsPage(),about:aboutPage()};
for (const [key,body] of Object.entries(bodies)) await fs.writeFile(path.join(root,pageFile(key)),page(key,body));
await fs.writeFile(path.join(root,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + Object.keys(pageNames).map(key=>'<url><loc>'+data.meta.baseUrl+(key==='home'?'':pageFile(key))+'</loc></url>').join('') + '</urlset>\n');
await fs.writeFile(path.join(root,'robots.txt'),'User-agent: *\nAllow: /Cao/\nSitemap: '+data.meta.baseUrl+'sitemap.xml\n');
console.log('Generated 5 static pages and SEO files from data/site.json.');
