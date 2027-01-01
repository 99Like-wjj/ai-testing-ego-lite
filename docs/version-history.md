# 版本演变

[English](version-history.en.md) · [本地验收步骤](v0.1.5-local-acceptance.md)

基于 Ego Lite 的 AI Testing Skill：AI 理解目标、选择方法并判断业务，Ego 操作浏览器，本地工具保存证据和交付报告。

![最新在前：0.2.5 正式版、0.2.4 正式版，其后为 0.2.3 至 0.1.2 历史版本；仅为能力示意。](images/version-history.zh-CN.png)

## v0.2.5 · 设计经验与通用规则候选（正式版本）

`0.2.5 / design-capture-1` 新增生成后的通用规则候选与交接、设计经验中的通用业务不变量与并发横切透镜，并让报告工作台在没有实际动作步骤时显示冻结计划步数。主存储仍为 v9、知识 v3、回归 v2、deliveryVersion 2；Ego 不写知识库，候选不写入 cases、报告或历史。见[设计说明](v0.2.5-design-experience-and-capture.md)、[通用规则候选与交接](../skills/ai-testing-ego-lite/references/general-rule-capture.md)和[发布验证](v0.2.5-release-validation.md)。

## v0.2.4 · 测试覆盖与前置功能缺陷（正式版本）

`0.2.4 / coverage-6` 增加五态评估、证据关联、续测清单与目标依赖提示。

AI 可以按业务依赖和可用资源选测。中途交付时，报告会标出哪些目标还缺结论。

生成报告时，工具会告诉 AI 本轮已交代几项，并列出仍缺结论的具体目标。证据不足可以明确登记“无法判断”。中途导出时，读者在进度说明中看到待收尾项，状态筛选只展示已有的五种记录。

- 顶部筛选与场景总览用紫色表示阻塞、琥珀色表示无法判断。步骤漏图时，`record` 返回观察与动作编号。AI 可以在现场补证或直接继续，报告照常导出。
- 新增目标状态「阻塞」。入账时须说明业务必经关系、不可达动作及恢复条件，指向当前运行已登记的前置违反或有证据的已评审缺陷。报告可查看受影响的目标和首次证据。
- 在用例审阅页查看来源覆盖及直接、间接的必要步骤。多个目标依赖整套计划时提示复核，AI 决定业务上是否需要拆分。
- 使用 `progress --view remaining` 查看暂缓、条件与缺口。动作、截图、接口、对话及下载原件按实际关联显示。报告继续使用用户的语言，保留[模型与思考等级来源](../skills/ai-testing-ego-lite/references/report-language-model.md)。

主存储 v9、知识 v3、回归 v2、deliveryVersion 2。新增评估字段须由新版读写。参见[本版说明](../CHANGELOG.md)、[阅读器示意](images/result-specimen.zh-CN.png)、[设计](v0.2.3-report-reading-design.md)和[验证范围](testing.md)。

## v0.2.3 · 用例与报告阅读（正式版本）

发布身份为 `0.2.3 / test-writing-4`。新增按场景/可选模块组织的用例目录、带来源的需求原文、实际步骤与证据对读，以及按任务定位对话和按缺陷归属筛选。主存储仍为 v9；旧报告不重写。见[详细设计](v0.2.3-report-reading-design.md)及[发布验证](v0.2.3-release-validation.md)。

## v0.2.2 · HTML 报告性能优化（正式版本）

一次读取主数据、完整记录按需渲染、局部切换和 bundle 原图附件加载。主存储仍 v9；旧报告不改写，完整安装包见 [v0.2.2 Release](https://github.com/99Like-wjj/ai-testing-ego-lite/releases/tag/v0.2.2)，发布检查见[发布验证](v0.2.2-release-validation.md)。核实、方案、测量及边界见[0.2.2 方案与验证](v0.2.2-report-performance.md)。

## v0.2.1 · 执行效率、测试附件、评审体验与更名（正式版本）

0.2.1 改进执行编排、按目标读取、入账结构反馈及可选用量摘要，增加测试附件入口/下载和评审导航修复；仓库、包和 Skill 标识统一为 ai-testing-ego-lite。存储仍为 v9，交付清单为 deliveryVersion 2。完整新名称安装包见 [v0.2.1 Release](https://github.com/99Like-wjj/ai-testing-ego-lite/releases/tag/v0.2.1)，验证和限制见[发布验证](v0.2.1-release-validation.md)。本机安装未因发布自动更新，历史资料不改写。

### 0.2.1 能力与验证依据（保留原说明）


- 在一次工具编排中组合已确定的本地步骤，避免只为运行脚本增加模型往返；AI仍自主判断业务路径。
- 按目标读取：progress/context默认摘要、goals索引、point完整必要语义，长内容明确导出，不覆盖原件。
- 入账即反馈：record提交收据与结构缺项分别返回，提示失败不改写已成功提交，重放仍使用原revision。
- 可选用量统计：只读显式导出、去重请求、区分缓存和推理子项；缺失保留未知，不自动计费。
- 测试附件保留已登记原件、用途与关联，支持单文件下载及静态 ZIP 合集；安全预览不执行主动内容，缺失与排除状态明确展示。
- 用例评审支持筛选巡览、历史前进/后退阅读位置恢复、通过/继续评审及意见导出；UI 标记不代替正式确认或执行授权。
- 统一新Skill身份与构建路径；用例审阅、知识读取、完整对话、证据报告、回归复用和并发约束继续适用。

存储契约仍为v9，知识为v3，回归为v2；交付清单升级为deliveryVersion 2。新CLI读取和record输出使用独立版本，详情见[格式与命令](asset-formats.md)及[工具箱](../skills/ai-testing-ego-lite/references/local-toolbox.md)。已有v0.1.9包与旧报告不自动替换。

报告继续跟随用户语言，分别记录用例生成与执行阶段的模型和思考等级来源；未知不补造，原始证据不翻译。

## v0.1.9 · 项目知识库、测试经验与离线审阅导出（正式版本）

0.1.9 新增独立知识格式v3的四类资料只读检索、可选来源处理与按任务使用，主契约仍为 v9。详见[v0.1.9 开发自测](v0.1.9-development-validation.md)；正式安装包见 [v0.1.9 Release](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/releases/tag/v0.1.9)，本轮工程检查见[发布验证](v0.1.9-release-validation.md)。

本版还补强设计/执行阶段的知识使用经验，并提供离线评审 HTML/JSON 导出。配套 [project-knowledge-maintainer](https://github.com/99Like-wjj/project-knowledge-maintainer) 创建和更新知识，Ego 独立读取格式 v3；维护仓库为私有，不自动授予访问权限。

## v0.1.8 · 正式版本

当前修订 report-language-model-1 增加报告跟随用户语言、两阶段模型与思考等级来源展示、长编号换行和基于比较基准的范围文案；原始证据不翻译，模型字段不证明业务判断正确。见[本地验证](v0.1.8-report-language-model-validation.md)。

本版增加通用对话原件及逐消息来源、步骤输入/回复摘要、完整对话侧栏/全屏和四层质量改进；范围与验证见[对话阅读设计](v0.1.8-conversation-review.md)。保留此前候选的开发记录，主v9增加可选字段，独立对话格式为1。

按已确认轻量设计开发用例版本/人工审阅、稳定编号范围、下载原件/文件检查和历史报告。主契约 v9、regressionVersion 2、networkVersion 1；旧资料保持原样，无自动迁移或旧格式兜底。范围见[开发自测](v0.1.8-development-validation.md)，正式发布检查见[发布验证](v0.1.8-release-validation.md)。

## v0.1.7 · 报告阅读、资源澄清与回归复用

该正式版为 `0.1.7 / report-step-evidence-1`，主契约 v8。整合整轮资源沟通、首次成果与回归任务/规则、独立运行绑定及逐目标比较；报告采用[实际步骤与证据并排](v0.1.7-step-evidence.md)，保留全部目标、原预期和历史，不补造执行或改写四态。此前 [v0.1.7 前瞻](v0.1.7-preview.md)保留为历史，不能把更广的效果评测规划写成全部完成。

分支核验、文档图片变更及审阅关口见[云端审阅说明](v0.1.7-cloud-review.md)。2026-10-31：[正式发布、完整安装包与校验值](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/releases/tag/v0.1.7)。验证边界见[发布验证](v0.1.7-release-validation.md)。

## v0.1.6 · 经验指南、目标评估与接口观测

2026-10-29：[完整安装包与发布说明](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/releases/tag/v0.1.6)。分离设计/执行经验，统一 v5 目标评估与报告，新增独立接口观测和跨宿主交接约定。旧格式拒绝读取、不自动转换，历史数据保持。验证边界见 [发布验证](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/blob/v0.1.6/docs/v0.1.6-release-validation.md)。

0.1.6 的变化还包括设计/执行主题及具体误判场景、串行与并行共用 observations/assessments、按目标增量更新并保留 attempt、结果与根因分离、接口正文/容量/停止交接，以及链接 CLI 入口修复。它们分别有工程、合成和隔离浏览器验证；一次用户试用不代表全部业务或宿主验收，详见上述发布验证。

### 0.1.6 能力补充与验证依据

0.1.6 不仅增加经验文档，还完成逐目标评估、串并行统一记录、接口观测和跨宿主入口修复。以下能力由当前版本继续使用；0.1.6 当时采用 v5，v0.1.7 的 v8 契约不应倒算为旧版格式。

- **按阶段使用测试经验。** 用例设计与执行经验分别提供简短入口、稳定主题索引和具体场景，覆盖前提与数据关系、边界/权限、提交未知、拖动/下载、异步观察及恢复时的误判风险。增加导航与语义走查；经验由人工维护、运行时只读，AI 根据目标与授权选择方法，不引入 RAG、自动学习或固定业务路线。

- **业务目标可分别判断。** case 保留相关流程，goals 保存有来源的独立预期；步骤、条件、必经路径是必要语义，不按点击次数扩充目标数。
- **串并行统一入账。** 串行 record 和协调者复核后的 worker import 写同一 observations/assessments/entries，串行无需虚构分派或封包才能生成目标报告。
- **业务五态与记录缺口分开。** 已验证、发现违反、无法判断、未测试由 AI 显式评估；缺少 assessment 显示为“缺少目标评估记录”，不会自动变成无法判断。
- **结果与原因分开。** 已足以证明违反时可同时记录根因未知。关键动作或结果本身尚不能确认时，具体说明证据缺口；不要求每个 UI 异常都查明后端根因。
- **保留部分完成与历史。** 父场景展示目标分布；final 按目标更新，attempt 保留历史。后续澄清/复核可关联原目标，但不覆盖首次异常或旧结论。
- **按范围观察真实接口。** 独立 Ego native 上下文采集已授权页面的 Fetch/XHR、SSE 与 WebSocket 内容，支持查询、容量控制、内容处理、停止及交接；不重发业务请求，接口成功也不自动等于业务通过。
- **修复链接入口并明确跨宿主交接。** CLI 通过目录链接启动时能够执行；补齐真实 worker、上下文、权限、在途 handle、总活动容量及全 run 包标识约定。没有固定宿主调度器，完整跨宿主链路仍需分别验收。

真实改动与验证依据见[经验开发及正文扩写](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/blob/v0.1.6/docs/v0.1.6-development-validation.md)、[目标评估](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/blob/v0.1.6/docs/v0.1.6-goal-assessment-validation.md)、[接口观测](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/blob/v0.1.6/docs/v0.1.6-network-validation.md)、[跨宿主修复整合](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/blob/v0.1.6/docs/v0.1.6-cross-host-integration.md)及[0.1.6 发布收尾](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/blob/v0.1.6/docs/v0.1.6-release-validation.md)。工程检查、合成演练、隔离浏览器观察及用户单次试用的范围分别保留，不合并成全面业务验收。

## v0.1.5 · 资源不足时主动澄清

**正式版本：2026-10-25。** [Release、安装包与校验值](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/releases/tag/v0.1.5)。已完成限定场景专项验收。 当前源码包含以下规范与文档；专项结果不代表所有模型和业务场景均已验证。

- **解决的问题：** 测试目标需要的身份、权限、项目、数据或观察条件不足时，AI 可能继续执行，却没有主动说明缺口。
- **变化：** Skill 入口明确加载资源指南，按目标判断前提，先在授权内核验；无法自行确认的实质缺口主动询问，只暂停依赖动作。用户补充后核实，再决定恢复；执行中有新依赖也适用。
- **使用收益：** 用户知道缺什么、影响哪些目标、怎样补充；独立且获授权的目标可以继续，缺资源不算通过或产品缺陷。
- **工具与升级：** 复用现有记录、证据和报告，区分验收歧义、资源可用性和操作授权；不新增资源台账 JSON 或固定业务流程。用例/结果/证据 v3、manifest/report v4 等既有格式保持。
- **本版同时新增：** 本演变页、README 入口和双语版本总览图。
- **限制：** 是否资源充分、提问内容及恢复仍由 AI 判断；辅助笔记不自动受报告校验。工程回归不能替代真实使用验收。

需要 Node.js 22+，更新时使用完整包并核对实际加载版本。完整安装包版本与 Codex Skill 元数据统一为 0.1.5，不带 dev；仓库和 Skill 更名为 ai-autonomous-testing-ego-lite。升级先核对不明安装修改与历史资产，参阅[更名与升级说明](rename-upgrade.md)。正式版本不等于所有场景已验证。

## 已发布

以下较早版本的发布时间来自各 Release 的 published_at，统一为北京时间；v0.1.5 的精确发布时间以 Release 为准。CHANGELOG 内开发/归档日期保持其原含义。

### v0.1.4 · 可配置并发与协调复核

**正式发布：2026-10-24 19:56。** [Release、安装包与校验值](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/releases/tag/v0.1.4)

- **解决的问题：** 多用例测试需要在用户设置的并发范围内分工，同时保留各用例证据、共享资源限制与复核责任。
- **主要变化：** 默认串行，用户可配置并发；原生 worker 独立封包，由协调者按原目标复核后导入。增加执行台账、Space 关联/偏差、逐目标四态和轻量查询。维护源码迁为 TypeScript，用户使用编译后的 JavaScript。
- **使用收益：** 允许独立用例并发执行；报告说明哪些目标已验证、违反、无法判断或未测试，并保留首次错误和未完成项。
- **升级影响：** 新 manifest/report 为 v4，cases/results/evidence 仍 v3；execution/configuration/workerPacket 为 v1，executionRead 为 v2。已有 v3 run 保持原格式。
- **限制：** 默认并发 1；用户上限不保证宿主跑满。Space 不保证账号或后端隔离；文件一致性不证明结论正确，历史实测限制见对应 Release。

### v0.1.3 · 图文证据与完整交付

**正式发布：2026-10-23 00:05。** [Release、安装包与校验值](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/releases/tag/v0.1.3)

- **解决的问题：** 聊天摘要和零散文件不便复核，单独复制说明文件也可能漏掉实际工具。
- **主要变化：** 增加证据登记、revision 化结果、历史尝试、进度及完整性检查。默认交付离线 HTML、JSON、Markdown；关键 UI 结果/缺陷要求真实截图。完整安装包附工具、schema 和文件清单；支持报告读回及明确标识的事后整理。
- **使用收益：** 可查看观察、理由、截图、来源与历史；缺图和未验证项保留，旧报告不被补写覆盖。
- **升级影响：** 资产改为 v3，v0.1.2 的 v2 不能直接使用；从原始需求重新整理后新建运行，不只改版本号，不自动迁移或删除。
- **限制：** hash 证明留存字节一致，不认证截图或业务结论；本地试用和合成回归不代表所有真实业务场景已验收。

### v0.1.2 · 业务意图步骤与验收澄清

**实验性预发布：2026-10-22 17:11。** [预发布说明、完整工具包与校验值](https://github.com/99Like-wjj/ai-autonomous-testing-ego-lite/releases/tag/v0.1.2)

- **解决的问题：** 不完整需求不应被编造成按钮级操作和无依据的逐步预期。
- **主要变化：** 步骤表达业务意图与必要输入；步骤检查点可选，整体 expected 和 basis 保留。clarificationQuestions 表示验收待澄清，未解决时不判 pass/fail。
- **使用收益：** AI 可按实际界面选择方法，同时保留业务目标；外部用例和 AI 生成用例均支持，也可只生成草案。
- **升级影响：** 资产仍为 v2，软件版本和资产格式独立编号。
- **限制：** 该版主要交付 JSON/Markdown，没有 v0.1.3 的图文证据交付链路，也不含 v0.1.4 并发能力。历史合成测试不代表 Windows/Ego 业务实测。

## 更早的开发历史

v0.1.0/v0.1.1 在仓库 CHANGELOG 中记录了初始工具、中文优先说明、统一步骤及用例校验。本轮历史核对未发现对应远端 Tag/Release，因此仅作为早期开发介绍，不标为已核验的正式发布。

能力归属以对应 Tag 源码、Release 和 CHANGELOG 共同核对。验收澄清在 v0.1.2 已有，v0.1.5 是补强资源充分性与主动询问。图中内容是能力示意，不能代替真实测试截图。
