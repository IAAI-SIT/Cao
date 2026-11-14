# Guogang Cao — Academic Website

本仓库发布站点文件、data/site.json和维护脚本。backups/、incoming/及docs/为本地原件与核验档案，已由.gitignore保留在本地，不上传到公开仓库。以下docs/链接用于本地维护；从远端克隆后可直接运行build.mjs和preview.mjs，verify.mjs完整来源核验需配套的本地原件、历史备份与核验档案。

五个静态HTML页面，data/site.json共享内容，中英文切换、检索和筛选，无前端运行时依赖。GitHub Pages：https://iaai-sit.github.io/Cao/ 。

当前上线前检查见[检查报告](docs/preflight-2026-10-30.md)：静态5582项、浏览器40组1566项、HTTP41项通过；74个外链可访问或正常解析，1个DOI跳转已改为期刊直达。已准备[13文件发布包](docs/release-2026-10-30/cao-site.zip)及[最新截图](docs/screenshots/preflight-2026-10-30/manifest.json)。该报告记录发布前的检查时点；科研数据待核项仍保留。

前期整体审查见[五页网站整体审查](docs/overall-review-2026-10-30.md)：手机页脚已统一；论文原始来源缺口由10篇降为8篇，另列会议名、卷号、术语、标准日期、专利阶段及项目信息问题。该次共享数据保持不变，后续修正见当前上线前检查报告。

最新显示规则见[论文范围与核验信息更新](docs/display-policy-update-2026-10-30.md)：公开31篇（30篇期刊、1篇PRCV），原52篇完整留档；2010年前及其余会议论文隐藏。IEEE全称、官方标准日期和两条实审事件已更新，课题缺失字段留空。此前整体审查中的相应问题由本次账本关闭。

中文期刊补查已应用到页面：pub-36补入原刊DOI和英文题名，pub-38依据两处机构记录补全35(8)，原始来源不改；见[本轮网页更新](docs/domestic-journal-update-2026-10-30.md)。当前仍缺原刊记录7篇，其中公开显示5篇。

首页三个方向为“眼科图像智能分析、医学影像智能计算、医疗软件与装备”；首页项目两栏为“科研基金、横向研发”。中英文同步，说明与原始成果数据保留；应用记录见docs/audits/homepage-labels-update-2026-10-30.json。

首页在个人信息区下方、三个具体方向上方展示总研究方向“人工智能与医学图像分析”；中英文内容维护于home.researchFocus。

正式网站：https://iaai-sit.github.io/Cao/ 。GitHub Pages来源为redesign/academic-homepage分支的/(root)，HTTPS保持启用。已完成线上五页中英文及375/390/768/1440px验收；部署记录和截图保存在本地docs/deployment-2026-10-30/。

## 当前内容（2026-10-30）

- 原始论文52篇，公开显示31篇：用户2026简历49篇全部保留，外部核验后补入3篇正式出版成果；首页仍为原8篇代表作。
- 项目23项：科研基金10项、横向研发4项、校内项目9项；首页保留8项，合并展示为科研基金4项、横向研发4项；详情页仍保留三类。缺失字段只保留在内部核对清单。
- 专利27条：15项历史授权发明、2项授权实用新型、10项申请中。按本人确认新增2条，并将同一条A记录更新为B授权；原始公报证据与本人确认分开保存，数量不代表当前有效专利数。
- 履历展示4段工作经历、3段教育、7项学术兼职/会员，工作经历在教育前；2项历史行业标准保留在共享数据中；CCF高级会员按用户2026-10-30说明更新。
- 审稿展示六本主要期刊及MICCAI，完整原22本名单保留在数据。英文职称Senior Engineer。

本轮论文排序、项目分类、专利链接、院系沿革与邮箱保护，见[本轮更新记录](docs/order-categories-contact-2026-10-30.md)。

此前英文详情页保留中文原名的调整，见[双语题名显示记录](docs/english-original-titles-2026-10-30.md)。英文首页与中文页面保持原样，共享数据未改动。

此前完整结果、3篇补入论文、10篇仍待独立出版记录确认的论文、作者/会议信息冲突、专利疑似遗漏和项目缺失信息，见[本人确认后的更新](docs/owner-confirmations-2026-10-30.md)及[此前核对报告](docs/review-2026-10-30.md)。

## 本地预览

双击index.html，或在浏览器地址栏输入file:///D:/Research/Cao/index.html。已打开时按Ctrl+F5刷新。语言和筛选脚本均为相对路径，可直接本地文件预览。

安装Node.js18或更新版本时：

    node scripts/preview.mjs

打开http://127.0.0.1:4173/Cao/，Ctrl+C停止。可通过CAO_PREVIEW_PORT环境变量选择其他本机端口。

## 数据维护

1. 优先修改data/site.json，再运行node scripts/build.mjs与node scripts/verify.mjs。
2. currentCitation/source/original保存CV或旧主页原文，不改写为外部核验结果；外部修正记录在verification.appliedCorrections及docs/audits/。
3. 2026原始来源仍为incoming/cao_cv_2026.txt，SHA-256：002f85a23eb90e063de6e6767b508444c61ca91cafffc8a98fc4e9593067322d。指定的Cao_CV_2026_source.txt当时未找到，实际文件条数49/23/25与要求一致。
4. 新补论文使用source.kind=publisher-record，来源、身份依据、未核实字段分开记录，cvNumber为空。SSRN预印本不计正式期刊成果。
5. 不推测缺失DOI、日期、金额、编号、任期、结题状态、分区和当前专利效力。分区没有独立核实则保持空。
6. 专利type保存成果分类并随核验或本人确认更新；stage使用规范审查阶段用语。grantPublicationNumber/Date与applicationNumber及原申请日分开保存；公开年份优先与展示的授权公告年对应。两条公布日期已由本人确认更新；原日期仍保留。
7. featured控制首页论文与项目的选择；代表论文按年份倒序，同年按featuredOrder，项目继续按featuredOrder；homeSource/homeRole是首页简称。home.patentThemes的patentIds保存四个技术标签证据映射，交叉分类不累加数量。
8. appointments.duties保留完整职责，summary为网页一句话展示；department为当前学部，departmentHistory保留历史院系，departmentTransition记录2024年7月合并。reviewing.journals.selected控制精选展示。
9. 未来数据扩展需要同步来源与核验基线，不能只改固定数量使测试通过。本人确认单独记入docs/audits/user-confirmations-2026-10-30.json；项目经费显示门槛为5万元，原金额保留；当前状态优先取status，原CV状态留在statusOriginal。

10. publicationLanguage记录论文原始语种，不随网站切换语言；每年内部按期刊/会议、英文/中文、一作/通讯或共同通讯/合作作者依次排序，同优先级保留数据原序。
11. projectCategories统一三类名称；category控制详情分组和首页分组，featured不因重新分类而删除。两个政府标准制定任务保留在外部科研基金一类，原始来源不变。
12. patents.links.record对应页面显示的公布/授权文献号，links.pdf仅链接同一文献；A转B后若缺B版PDF，保留B文献页，不将A版PDF标为B。
13. meta.emailContacts保存base64编码的邮箱和双语按钮标签，网页只在点击后解码显示；可用Node的Buffer.from(address).toString('base64')维护。原始邮箱留在不可改写的来源和备份中。
14. _config.yml通过Jekyll exclude排除backups/incoming/docs/scripts/data和旧原件，不把维护资料打包为GitHub Pages网页。公开Git仓库源码及历史仍可能含邮箱；轻量混淆无法阻止能运行JavaScript的采集器。若未来使用.nojekyll或自定义Actions直接发布根目录，须显式过滤上述目录，不能假设此配置仍生效。

15. 英文详情页通过original-title/data-english-only展示中文原名，中文界面自动隐藏；论文取原始title，项目和专利取title.zh，主标题继续使用既有英文译名。首页紧凑条目不增加中文行，不重复维护题名。

16. 专利默认展示：年份倒序；同一年按授权发明、授权实用新型、申请中排列；同类按授权公告日或公布日倒序，同键保留原序。仅排序生成的页面，不重排共享数据原始记录；筛选与重置保留默认次序。

17. publicationDisplay控制公开范围；当前minimumYear=2010，会议仅保留PRCV，各记录conferenceSeries用于过滤。隐藏不删除，页面计数、筛选和搜索均只基于公开记录。
18. 标准publicationDate/implementationDate显示官方发布/实施日，dateAsRecorded保留原始日期；titleStatus=not-supplied的项目只显示已知元数据，未知标题不作替代填充。专利stageEvidence与stageHistory保留第三方事件层级及旧值。

home.projectLabels仅维护首页项目栏的中英文显示名称；projectCategories继续控制Projects详情页分类，原始项目category不随首页文案变化。

论文可选doiUrl指定已确认的期刊直达地址；仅在DOI解析地址不可用而原刊页面已核实等情况下使用。doi编号本身及原始引文不因此改写，依据记录在verification和docs/audits/。

## 备份、核验和截图

- 原主页/LaTeX：backups/original/、backups/manifest.json；cv-cao.tex已从两个公开分支的当前文件中移除，本地备份和历史版本保留。
- 历史快照：backups/pre-home-refinement/、pre-cv-2026-update/、pre-public-copy-refinement/、pre-spacing-refinement/。
- 本轮修改前：backups/pre-verification-2026-10-30/、pre-owner-confirmations-2026-10-30/、pre-order-categories-contact-2026-10-30/、pre-english-original-titles-2026-10-30/、pre-patent-order-2026-10-30/。
- 逐条外部核验、未核实项和应用账本：docs/audits/。
- 静态/HTTP/浏览器结果：docs/verification.json、http-verification.json、browser-verification.json、qa.md。
- 最新五页中英文桌面/手机截图：docs/screenshots/preflight-2026-10-30/，共24张。首页全页，其余顶部预览，另含2026年专利筛选两图和修复论文筛选两图；此前截图仍保留。
- 本机Chromium40组检查通过：五页×中英文×375/390/768/1440px，含阶段筛选、语言切换和移动菜单，无横向溢出。

2026-10-29的CV更新与对照仍见docs/cv-2026-update.md、cv-2026-reconciliation.json；这些是历史来源记录，不代替2026-10-30的外部核验结果。

网站通过redesign/academic-homepage分支根目录发布。main仅清理旧简历源文件，发布分支的三次提交已改用GitHub隐私邮箱。
