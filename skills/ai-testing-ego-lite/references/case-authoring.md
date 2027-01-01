# 用例接收、版本与人工审阅（v9）

本阶段的人类阅读内容遵循[统一语言与模型来源](report-language-model.md)；记录实际生成者及已知配置，不根据当前模型补造历史来源。

若本次提供项目知识库，分析业务和设计用例时可按模块/角色定位公共规则，精确读取允许、禁止、范围及例外，再按任务需要读用户登记的入口和账号说明，不要求预建角色/环境档案或完整权限表。没有知识库不要求建库；用户已暂缓账号准备时保留条件，不重复索要。知识摘要不代替完整规则，当前页面现状不反推正确预期。

接收外部用例时保留原意、顺序要求及来源。生成用例时明确可信需求、可独立判断的预期和必要条件；不从当前 UI 现状反推验收标准。用例仍为 cases→goals，步骤不机械计成独立测试目标。

### 给评审者看的用例

按子功能的职责和验收边界划场景。功能集中在一个模块时显示「场景 → 用例」。涉及两个或更多独立模块时可显示「模块 → 场景 → 用例」。相同子功能的角色、字段、边界及数据变体放在用例层。AI 根据需求和已有功能地图确定归属及粒度。

`grouping.scenes` 以 `id`、`title`、`pointIds` 登记目录。`cases save` 的草稿可使用 `{caseId, goalId}` 指向新用例，保存后使用稳定编号。需要模块层时添加 `grouping.modules`，每个模块通过 `sceneIds` 指向自己的场景。用例与报告读取同一归属。示例见 `examples/cases-save-request.example.json`。

- 标题写出对象和要验证的行为。前提写测试身份、对象初态及可选数据须满足的条件。
- 步骤保留资料支持的入口、关键操作和核对位置。具体记录、普通输入值和下拉候选在执行时选取。需求明确规定的值、枚举和边界按原规则写入用例。
- 预期说明哪一步后，到哪里看什么，以及如何用选中的数据判断结果。可参考[购物车数量示例](case-design-methods.md#d-relation)。
- 判断候选缺失时考虑资格来源、实际列表和当前权限范围。AI 选择适用的证明方法和时点。保存、重开等阶段各有独立判据时分别写清。
- 可定位的需求原文用 `sources` 保存。引文的 `excerpt` 直接截取连续原文，`verbatim` 写入从 1 开始的 `line` 和 `column`。使用带 `file` 和 `sha256` 的 UTF-8 来源，通过 `basis.sourceRefIds` 关联到适用目标。HTML 的「需求原文」单独显示引文和定位，`basis.text` 可说明适用规则的含义。

只要求测试点时交付测试点；要求完整用例时提供可评审的前提、必要步骤、依赖及预期。AI 完成本次设计后用 cases save 保存、cases render 同源生成 HTML/Markdown，暂停依赖该设计的执行，交团队审阅。一次实际确认可覆盖整个版本，不固定增加两轮审批。

HTML默认先列出全部场景，展开后查看用例，具体用例进入三栏评审工作台。cases render交付完整离线HTML/Markdown；直接在本地HTML中填写并导出可读、可恢复的评审HTML，可选JSON。页面不连接服务器，不依赖Node或CLI常驻。保存前核对全部意见、范围和拟提交结论；文件选择器保存后读回核对，浏览器下载仅回报发起下载。取消或失败保留草稿，实际打开能力以目标宿主验证为准。cases export-review可选整理已收到文件，不是离线导出的前提。保存和展示不启动测试、不登记人工确认。

意见按当前用例编辑并暂存，切换、返回和刷新保留当前浏览器草稿。导出前核对范围及所有意见；范围外意见必须明确纳入，不能过滤丢弃。恢复文件须核对projectId、版本、指纹和编号，冲突不覆盖当前草稿。浏览器草稿只属于该入口的当前浏览器存储，不保证换浏览器或重新启动不同地址的本机会话后继承；持久交付使用已保存文件。已有意见可通过 --feedback 在生成或本机会话中显式载入，不改用例定义。

## 轻量保存

测试资料位于用户选定的私有工作目录：cases/v001.json、相邻 v001-review-01.json，以及 runs/ 下的独立运行。定义变化才保存 v002；普通复测复用 v001，只增 run。规则直接作为用例依据，任务作为场景计划，问题留在原运行；无需通用资产库、逐点文件或项目运行注册表。

新目标的 pointId 为 null，由 cases save 在整份提交中分配。已发布目标沿用编号，退役/拆分/合并显式说明，编号不复用。expectedVersion 与 previousSha256 拒绝覆盖；回执丢失重用同一请求读取已提交结果。

JSON 原件包含版本、编号计数、来源、覆盖说明、场景及变更原因。条件有稳定 id，steps.dependsOn 只表达明确依赖。goal.requiredRefs 引用 condition:id、step:id 和 requiredPath。每个 goal 有 pointId、id、title、basis、expected、planState、preparationGaps、sourceAlias、clarificationQuestions。

prepared 必须有必要计划与引用；未完整设计保留 unprepared 及缺口，不能从全量目录消失。本轮账号或数据是否就绪另记运行条件，不每轮改用例定义。参数有类型、用途及约束；绑定值独立，不全局替换或放宽预期。

## 审阅与覆盖

cases review 保存实际收到的意见/确认及真实定位，工具计算所审版本的目标及必要计划指纹。离线 HTML 导出只是反馈数据，不能仅凭 approved 字段制造人类确认。用户或明确委托的评审可一次确认所选编号；普通评论不撤销确认，较新的明确修改要求不能靠挑旧确认绕过。

重测不重复审阅未改内容。新版仅改部分目标时，匹配内容指纹的未变目标可复用旧确认；业务标准、共享约束、参数、来源或必要计划变化的影响范围重新审阅。审阅不证明本轮资源与真实操作授权。

来源覆盖区分 mapped、pending、out_of_scope、retired。新需求未形成目标时保留覆盖缺口，不编造编号或五态填平统计。方法与边界参阅[设计经验](case-design-guide.md)、[资源准备](resource-readiness.md)、[回归复用](regression-reuse.md)。

### 生成后的通用规则候选

生成或修订用例完成、交付后，如果本轮出现有明确来源、跨功能复用的已确认规则，按[通用规则候选与交接](general-rule-capture.md)在交付摘要中列出候选并询问是否交给 `project-knowledge-maintainer` 维护。默认只提示已确认候选；用户未选不交接。候选不写入 cases、审阅文件、报告或历史，Ego 不写知识库、不调用维护 Skill；单功能细节、当前观察、未确认假设和测试数据不进入候选。主存储仍为 v9，知识格式仍为 v3。

## 完整合成原件

以下仅说明 v9 结构，不是真实需求、审阅或执行证据。首次保存使用 examples/cases-save-request.example.json；下面是已保存原件的合成形态。

```json
{
  "schemaVersion": 9,
  "projectId": "example-export-project",
  "project": "Synthetic export example",
  "pointPrefix": "SAMPLE",
  "caseVersion": 1,
  "previous": null,
  "nextPointNumber": 3,
  "retiredPoints": [],
  "sources": [
    {
      "id": "synthetic-requirement",
      "locator": "Explicitly synthetic example; replace with an actual requirement.",
      "file": null,
      "sha256": null,
      "excerpt": "An authorized synthetic export preserves exact identifiers and values.",
      "limitations": [
        "Synthetic specification, not any deployed application requirement."
      ]
    }
  ],
  "coverage": [
    {
      "id": "export-values",
      "sourceRefId": "synthetic-requirement",
      "statement": "An authorized synthetic export preserves exact identifiers and values.",
      "state": "mapped",
      "pointIds": [
        "SAMPLE-TP-000001",
        "SAMPLE-TP-000002"
      ],
      "reason": "Two independent targets cover completion and content."
    }
  ],
  "cases": [
    {
      "id": "export",
      "title": "Authorized synthetic export",
      "criticalConditions": [
        {
          "id": "authorized",
          "text": "Use only an authorized synthetic environment and object."
        }
      ],
      "requiredPath": "Use the application export control and retain its real downloaded artifact.",
      "stepOrder": "strict",
      "steps": [
        {
          "id": "request",
          "action": "Use the authorized application export control once.",
          "dependsOn": []
        },
        {
          "id": "save",
          "action": "Observe the download and save its actual bytes.",
          "dependsOn": [
            "request"
          ]
        },
        {
          "id": "inspect",
          "action": "Read the exported values and compare them with the current authorized inputs.",
          "dependsOn": [
            "save"
          ]
        }
      ],
      "parameters": [
        {
          "id": "expectedId",
          "type": "string",
          "purpose": "Exact synthetic exported identifier",
          "constraints": [
            "Preserve leading zeros; do not relax the business criterion."
          ]
        }
      ],
      "goals": [
        {
          "id": "completion",
          "pointId": "SAMPLE-TP-000001",
          "title": "Download completion",
          "basis": {
            "kind": "explicit",
            "source": "Synthetic requirement",
            "text": "The application export produces an actual readable downloaded artifact.",
            "sourceRefIds": [
              "synthetic-requirement"
            ]
          },
          "expected": "Actual download completion and the preserved file can be checked.",
          "requiredRefs": [
            "condition:authorized",
            "requiredPath",
            "step:save"
          ],
          "clarificationQuestions": [],
          "planState": "prepared",
          "preparationGaps": [],
          "sourceAlias": null
        },
        {
          "id": "content",
          "pointId": "SAMPLE-TP-000002",
          "title": "Exported data integrity",
          "basis": {
            "kind": "explicit",
            "source": "Synthetic requirement",
            "text": "The export preserves the exact current input identifier and values.",
            "sourceRefIds": [
              "synthetic-requirement"
            ]
          },
          "expected": "The exported identifier equals expectedId, including leading zeros; required values and records match.",
          "requiredRefs": [
            "condition:authorized",
            "requiredPath",
            "step:inspect"
          ],
          "clarificationQuestions": [],
          "planState": "prepared",
          "preparationGaps": [],
          "sourceAlias": null
        }
      ]
    }
  ],
  "changes": [],
  "writeRequestSha256": "0000000000000000000000000000000000000000000000000000000000000000",
  "savedAt": "2026-11-01T00:00:00.000Z"
}
```

## 独立验收与本轮选测

从规则的主体、对象、状态和结果找有意义的变体。给每个目标写明样本需要满足的条件、可接受的证据和必经步骤。步骤相邻、同批操作、习惯用同一入口造数都不能单独证明依赖。逐项选择 requiredRefs，检查直接引用与 dependsOn 展开后的前置动作。validate-cases 的 sharedPlanCases 和离线审阅提示只说明整套引用相同，由 AI 判断其必要性。来源覆盖可以跳转到已映射目标。

同一次审批可以分别检查业务状态、通知与审计，复用同一操作和对象，分别使用对应的证据。明确要求“同一申请从提交到审批再送达”的整链仍保留；拆开的观察不会代替整条要求。普通数据可由 AI 在授权内准备，也可引用需求附件或既往缺陷样本。设计写样本资格，执行时核实来源、版本、真实初态。旧版本迁移必须有来自旧版本的数据，合成文件可用于等价回归，精确历史归因另需原事实。
