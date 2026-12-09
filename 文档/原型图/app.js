(function () {
  // ===== 拆分页面：跨模块跳转映射 =====
  var SPLIT_FILES = {
    dashboard: 'dashboard.html',
    my: 'my.html',
    todos: 'todos.html',
    requirements: 'requirements.html',
    projects: 'projects.html',
    project: 'project.html',
    task: 'project.html',
    bug: 'project.html',
    edit: 'edit.html',
    create: 'project.html',
    prototype: 'prototype.html',
    new: 'new.html',
    ai: 'ai.html',
    pipelines: 'pipeline.html',
    releases: 'release.html',
    artifacts: 'artifacts.html',
    knowledge: 'knowledge.html',
    agents: 'agents.html',
    metrics: 'metrics.html',
    settings: 'settings.html'
  };
  var SPLIT_FALLBACK = 'placeholder.html';
  var currentSplitFile = location.pathname.split('/').pop() || '';
  function splitFileForHash(hash) {
    var key = String(hash || '').replace(/^#\/?/, '').split('/')[0];
    return SPLIT_FILES[key] || SPLIT_FALLBACK;
  }
  function splitIsCrossPage(hash) {
    if (!window.PROTOTYPE_SPLIT) return false;
    var target = splitFileForHash(hash);
    return target && target !== currentSplitFile;
  }
  document.addEventListener('click', function (e) {
    if (!window.PROTOTYPE_SPLIT || !e.target.closest) return;
    var a = e.target.closest('a[href^="#/"]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (!splitIsCrossPage(href)) return;
    e.preventDefault();
    location.href = splitFileForHash(href) + href;
  }, true);
  function splitRewriteLinks() {
    if (!window.PROTOTYPE_SPLIT) return;
    document.querySelectorAll('a[href^="#/"]').forEach(function (a) {
      var href = a.getAttribute('href');
      if (splitIsCrossPage(href)) a.setAttribute('href', splitFileForHash(href) + href);
    });
  }
  function splitRedirect() {
    if (!window.PROTOTYPE_SPLIT || !location.hash || location.hash === '#/') return;
    var target = splitFileForHash(location.hash);
    if (target && target !== currentSplitFile) location.href = target + location.hash;
  }

  var titles = {
    dashboard: '工作台',
    my: '我的',
    todos: '待办中心',
    projects: '项目列表',
    project: '项目详情',
    edit: '编辑',
    prototype: '原型图',
    task: '任务详情',
    bug: 'Bug 工单详情',
    create: '新建',
    requirements: '任务',
    pipelines: '流水线',
    releases: '发布与环境',
    artifacts: '产物中心',
    knowledge: '知识库',
    new: '新建项目',
    ai: 'AI 工作台',
    agents: '智能体中心',
    metrics: '度量分析',
    settings: '设置'
  };
  var descs = {
    project: '将包含 10 个 Tab：概览、需求、任务看板、Bug 工单、流水线、测试报告、产物、发布记录、文档与风险、成员。',
    requirements: '将包含：跨项目需求列表、优先级、澄清状态、验收记录与全链路追溯。',
    pipelines: '将包含：流水线列表、运行状态、阶段耗时、失败重试与日志入口。',
    releases: '将包含：dev / test / prod 环境卡片、发布审批、一键回滚与发布记录。',
    artifacts: '将包含：AI 生成页面 / API / 文档 / 测试的预览、版本对比与验收。',
    knowledge: '将包含：项目文档、编码规范、历史代码索引，供 Agent 检索使用。',
    new: '将包含：自然语言需求输入、AI 需求澄清、技术方案与任务拆解确认。',
    agents: '将包含：Agent 列表、角色与技能配置、工具授权、运行日志。',
    metrics: '将包含：效率 / 质量 / 成本三个 Tab，含模型路由与成本分摊。',
    settings: '将包含：成员与权限 / 集成中心 / 审计日志 三个 Tab。'
  };

  // ===== 模板库数据（mock） =====
  var TEMPLATES = {
    crm: {
      code: 'CRM', name: '企业级 CRM', type: 'Web 应用', used: 6, demoProject: '1',
      desc: '客户、商机、合同与跟进记录，含权限和销售报表模块。',
      tags: ['客户 360° 画像', '销售漏斗', '字段级权限', 'Excel 导入', '销售报表'],
      wire: 'admin', screen: '客户列表',
      modules: [
        { name: '客户管理', desc: '客户/联系人档案、标签与归属' },
        { name: '商机管理', desc: '阶段推进、赢单率与销售漏斗' },
        { name: '合同管理', desc: '合同审批、回款计划与到期提醒' },
        { name: '跟进记录', desc: '拜访 / 电话 / 邮件时间线' },
        { name: '销售报表', desc: '团队业绩、目标达成与排名' },
        { name: '客户画像', desc: '360° 视图与行为洞察' },
        { name: '数据导入', desc: 'Excel 模板校验与批量导入' },
        { name: '自定义字段', desc: '字段类型、必填与布局配置' },
        { name: '权限与角色', desc: '角色授权与字段级数据隔离' },
        { name: '通知中心', desc: '待办、到期与审批消息' },
        { name: '团队协作', desc: '客户共享与协作跟进' },
        { name: '审计日志', desc: '关键操作留痕与导出' }
      ],
      requirements: [
        { title: '客户与联系人增删改查', desc: '支持批量导入、去重合并与归属转移', p: 'p0' },
        { title: '商机阶段推进', desc: '记录赢单 / 输单原因，按阶段汇总漏斗', p: 'p0' },
        { title: '角色权限与数据隔离', desc: '字段级权限，按团队隔离客户数据', p: 'p0' },
        { title: '合同与回款计划', desc: '合同审批、回款节点与到期提醒', p: 'p1' },
        { title: '销售业绩报表', desc: '团队 / 个人目标达成与排名', p: 'p1' },
        { title: '客户 360° 画像', desc: '跟进时间线与行为洞察', p: 'p2' }
      ],
      pipeline: ['需求澄清', '方案设计', 'AI 编码', '代码审查', '自动化测试', '预发验收', '发布'],
      agents: [
        { code: 'RA', role: '需求分析师', desc: '澄清需求并输出验收标准' },
        { code: 'FE', role: '前端工程师', desc: '页面、表格与交互实现' },
        { code: 'BE', role: '后端工程师', desc: 'API、数据模型与权限' },
        { code: 'QA', role: '测试工程师', desc: '用例、自动化与回归' },
        { code: 'CR', role: '代码审查员', desc: '规范、安全与性能审查' }
      ]
    },
    cs: {
      code: 'CS', name: '客服工单系统', type: '内部系统', used: 4, demoProject: '2',
      desc: '工单流转、SLA 计时、知识库与满意度评价。',
      tags: ['多渠道建单', 'SLA 计时', '超时升级', '知识库', '满意度评价'],
      wire: 'admin', screen: '工单工作台',
      modules: [
        { name: '工单创建', desc: '多渠道建单、模板与附件' },
        { name: '工单分配', desc: '自动分派、转派与抢单' },
        { name: '工单流转', desc: '状态机、处理记录与关联' },
        { name: 'SLA 计时', desc: '响应 / 解决时限与超时升级' },
        { name: '客服工作台', desc: '我的待办、会话与快捷回复' },
        { name: '知识库', desc: '分类检索、文章与工单关联' },
        { name: '满意度评价', desc: '评价邀请、评分与回访' },
        { name: '统计报表', desc: '工单量、响应时长与客服绩效' },
        { name: '权限与角色', desc: '客服组、数据范围与操作权限' }
      ],
      requirements: [
        { title: '工单全生命周期', desc: '创建、分配、流转、关单与重开', p: 'p0' },
        { title: 'SLA 计时与超时升级', desc: '响应 / 解决时限可配置，超时通知主管', p: 'p0' },
        { title: '知识库与快捷回复', desc: '工单关联文章，工作台快捷插入', p: 'p1' },
        { title: '满意度评价', desc: '关单后邀请评价，差评自动回访', p: 'p1' },
        { title: '客服绩效报表', desc: '工单量、首响时长与满意度排名', p: 'p2' }
      ],
      pipeline: ['需求澄清', '方案设计', 'AI 编码', '代码审查', '自动化测试', '预发验收', '发布'],
      agents: [
        { code: 'RA', role: '需求分析师', desc: '梳理工单状态机与 SLA 规则' },
        { code: 'BE', role: '后端工程师', desc: '工单流转、计时与通知' },
        { code: 'FE', role: '前端工程师', desc: '工作台、列表与详情页' },
        { code: 'QA', role: '测试工程师', desc: '状态流转与超时场景用例' }
      ]
    },
    ec: {
      code: 'EC', name: '电商小程序', type: '小程序', used: 8, demoProject: '3',
      desc: '商品、购物车、订单、支付与优惠券，含移动端交互规范。',
      tags: ['微信支付', '优惠券叠加', '订单状态机', '物流追踪', '会员积分'],
      wire: 'mobile', screen: '商品首页',
      modules: [
        { name: '首页推荐', desc: '轮播、活动位与猜你喜欢' },
        { name: '商品列表', desc: '分类、筛选、排序与搜索' },
        { name: '商品详情', desc: '图文、规格、库存与评价' },
        { name: '购物车', desc: '数量、勾选、失效商品处理' },
        { name: '下单结算', desc: '地址、配送方式与备注' },
        { name: '微信支付', desc: '支付调用、回调与对账' },
        { name: '订单列表', desc: '状态筛选、再次购买与取消' },
        { name: '订单详情', desc: '物流、售后与发票入口' },
        { name: '优惠券', desc: '领取、叠加规则与过期提醒' },
        { name: '会员中心', desc: '积分、等级与权益' },
        { name: '地址管理', desc: '增删改查与默认地址' },
        { name: '售后与退款', desc: '申请、审核与退款进度' },
        { name: '物流跟踪', desc: '承运商轨迹与异常提醒' },
        { name: '微信授权', desc: '登录、手机号与订阅消息' }
      ],
      requirements: [
        { title: '商品浏览与详情', desc: '分类、搜索、规格与库存展示', p: 'p0' },
        { title: '购物车与优惠券', desc: '勾选结算、叠加规则与失效处理', p: 'p0' },
        { title: '微信支付与订单', desc: '支付回调、订单状态机与对账', p: 'p0' },
        { title: '售后与物流', desc: '退款申请、审核进度与物流轨迹', p: 'p1' },
        { title: '会员与地址', desc: '积分等级、默认地址与手机号授权', p: 'p1' },
        { title: '转化埋点', desc: '曝光、加购、下单漏斗统计', p: 'p2' }
      ],
      pipeline: ['需求澄清', '方案设计', 'AI 编码', '代码审查', '自动化测试', '真机验收', '发布'],
      agents: [
        { code: 'RA', role: '需求分析师', desc: '移动端流程与交互规范' },
        { code: 'FE', role: '前端工程师', desc: '小程序页面与组件' },
        { code: 'BE', role: '后端工程师', desc: '商品、订单与支付接口' },
        { code: 'QA', role: '测试工程师', desc: '支付与订单回归' },
        { code: 'RE', role: '发布工程师', desc: '提审、灰度与回滚' }
      ]
    },
    bi: {
      code: 'BI', name: '数据看板', type: '数据应用', used: 5, demoProject: '4',
      desc: '指标定义、图表编排、订阅推送与阈值告警。',
      tags: ['多数据源', '指标口径', '拖拽图表', '定时订阅', '阈值告警'],
      wire: 'admin', screen: '指标看板',
      modules: [
        { name: '数据源接入', desc: 'MySQL / PG / API 连接与测试' },
        { name: '指标管理', desc: '指标口径、维度与版本' },
        { name: '图表编排', desc: '拖拽图表、字段与样式' },
        { name: '看板搭建', desc: '栅格布局、筛选与联动' },
        { name: '订阅推送', desc: '定时邮件 / 企微推送' },
        { name: '阈值告警', desc: '规则、通知渠道与静默期' },
        { name: '权限与脱敏', desc: '行列级权限与字段脱敏' },
        { name: '导出与分享', desc: '图片 / Excel 导出与公开链接' }
      ],
      requirements: [
        { title: '多数据源接入', desc: '连接测试、增量同步与字段映射', p: 'p0' },
        { title: '指标与看板搭建', desc: '指标口径统一，拖拽图表与筛选联动', p: 'p0' },
        { title: '订阅推送', desc: '定时邮件 / 企微推送，支持订阅权限', p: 'p1' },
        { title: '阈值告警', desc: '规则配置、通知渠道与静默期', p: 'p1' },
        { title: '行列级权限', desc: '数据脱敏与分享链接有效期', p: 'p2' }
      ],
      pipeline: ['需求澄清', '指标定义', '数据集开发', '看板搭建', '数据校验', '预发验收', '发布'],
      agents: [
        { code: 'RA', role: '需求分析师', desc: '梳理指标口径与使用场景' },
        { code: 'DE', role: '数据工程师', desc: '数据源、ETL 与指标层' },
        { code: 'FE', role: '前端工程师', desc: '图表、看板与交互' },
        { code: 'QA', role: '测试工程师', desc: '口径核对与图表回归' }
      ]
    },
    oa: {
      code: 'OA', name: 'OA 审批流', type: '内部系统', used: 7, demoProject: '5',
      desc: '表单设计、流程编排、权限控制与消息通知。',
      tags: ['可视化表单', '条件分支', '会签 / 或签', '超时催办', '代理审批'],
      wire: 'admin', screen: '审批中心',
      modules: [
        { name: '表单设计器', desc: '拖拽字段、校验与联动' },
        { name: '流程编排', desc: '节点、条件分支与会签' },
        { name: '审批中心', desc: '发起、抄送与撤回' },
        { name: '待办中心', desc: '待办 / 已办 / 我发起' },
        { name: '权限控制', desc: '表单权限、节点权限与代理' },
        { name: '消息通知', desc: '站内、邮件与企微提醒' },
        { name: '附件管理', desc: '上传、预览与归档' },
        { name: '流程监控', desc: '卡点分析、超时统计' },
        { name: '数据报表', desc: '审批量、时长与分布' },
        { name: '系统设置', desc: '组织架构、角色与字典' }
      ],
      requirements: [
        { title: '可视化表单设计', desc: '拖拽字段、校验规则与条件联动', p: 'p0' },
        { title: '多级审批流', desc: '条件分支、会签 / 或签与代理审批', p: 'p0' },
        { title: '待办与消息通知', desc: '待办 / 已办聚合，站内 + 企微提醒', p: 'p1' },
        { title: '超时提醒', desc: '节点超时升级与催办', p: 'p1' },
        { title: '流程效率报表', desc: '审批时长、卡点与部门分布', p: 'p2' }
      ],
      pipeline: ['需求澄清', '表单字段设计', '流程编排', 'AI 编码', '规则测试', '预发验收', '发布'],
      agents: [
        { code: 'RA', role: '需求分析师', desc: '梳理审批节点与表单字段' },
        { code: 'BE', role: '后端工程师', desc: '流程引擎、权限与消息' },
        { code: 'FE', role: '前端工程师', desc: '表单设计器与审批页' },
        { code: 'QA', role: '测试工程师', desc: '分支、会签与超时用例' }
      ]
    },
    mkt: {
      code: 'MKT', name: '营销活动页', type: '营销页面', used: 11, demoProject: '6',
      desc: '落地页、线索表单、埋点与 A/B 分流。',
      tags: ['模块化落地页', '线索去重', '埋点漏斗', 'A/B 分流', 'ROI 看板'],
      wire: 'landing', screen: '活动落地页',
      modules: [
        { name: '落地页搭建', desc: '区块拖拽、素材与响应式' },
        { name: '线索表单', desc: '字段配置、校验与去重' },
        { name: '埋点配置', desc: '事件、参数与转化漏斗' },
        { name: 'A/B 分流', desc: '流量比例、版本与效果对比' },
        { name: '活动规则', desc: '时间、库存与限购规则' },
        { name: '数据看板', desc: '曝光、点击、线索与 ROI' }
      ],
      requirements: [
        { title: '落地页搭建', desc: '区块拖拽、素材上传与响应式适配', p: 'p0' },
        { title: '线索表单', desc: '字段校验、去重与线索分配', p: 'p0' },
        { title: '埋点与转化', desc: '事件配置与漏斗分析', p: 'p1' },
        { title: 'A/B 分流', desc: '流量比例、版本对比与显著性提示', p: 'p1' },
        { title: '活动数据看板', desc: '曝光、点击、线索与 ROI', p: 'p2' }
      ],
      pipeline: ['需求澄清', '页面结构', 'AI 编码', '埋点校验', '兼容性测试', '预发验收', '发布'],
      agents: [
        { code: 'RA', role: '需求分析师', desc: '活动目标与转化路径' },
        { code: 'FE', role: '前端工程师', desc: '落地页与表单实现' },
        { code: 'UI', role: '设计工程师', desc: '视觉规范与素材适配' },
        { code: 'QA', role: '测试工程师', desc: '多端兼容与埋点校验' }
      ]
    }
  };

  // ===== 需求池数据（mock） =====
  var REQ_STATUS_CLASS = {
    '待澄清': 'st-wait',
    '已澄清': 'st-clarified',
    '进行中': 'st-doing',
    '待验收': 'st-review',
    '已验收': 'st-done'
  };

  var REQUIREMENTS = [
    { id: 'R-104', title: '客户导入 Excel 模板校验', project: '企业级 CRM 重构', priority: 'P1', status: '待澄清', owner: '李娜', source: '客户反馈', ago: 12, tasks: 1, ai: 58,
      desc: '导入客户 Excel 时校验模板字段与必填项，错误行需给出定位与修正建议。', focus: 'Excel 模板校验规则由谁维护？字段变更后如何同步？' },
    { id: 'R-105', title: '销售漏斗按团队汇总', project: '企业级 CRM 重构', priority: 'P2', status: '已澄清', owner: '张明', source: '内部提出', ago: 26, tasks: 3, ai: 88,
      desc: '按团队维度汇总商机漏斗，支持目标与实际对比，并可下钻到成员。', focus: '团队维度是否需要支持多层级组织？' },
    { id: 'R-102', title: '商机阶段推进与赢单原因', project: '企业级 CRM 重构', priority: 'P0', status: '进行中', owner: '张明', source: '需求评审', ago: 34, tasks: 3, ai: 92,
      desc: '商机阶段推进时记录赢单 / 输单原因，并进入销售漏斗与业绩报表。', focus: '赢单 / 输单原因是否强制填写并进入报表？' },
    { id: 'R-201', title: 'SLA 超时升级规则', project: '智能客服工单系统', priority: 'P0', status: '进行中', owner: '王磊', source: '运营提出', ago: 41, tasks: 3, ai: 90,
      desc: '按工单优先级配置响应与解决时限，超时后自动升级并通知主管。', focus: 'SLA 超时的升级对象是客服主管还是值班经理？' },
    { id: 'R-103', title: '合同到期提醒渠道配置', project: '企业级 CRM 重构', priority: 'P1', status: '已澄清', owner: '李娜', source: '客户反馈', ago: 65, tasks: 2, ai: 84,
      desc: '合同到期前按配置的提前天数发送提醒，支持站内、邮件与企微渠道。', focus: '到期提醒的提前天数是否按合同类型区分？' },
    { id: 'R-302', title: '优惠券叠加规则', project: '移动端电商小程序', priority: 'P0', status: '待澄清', owner: '王磊', source: '客户反馈', ago: 75, tasks: 2, ai: 55,
      desc: '多种优惠券在同一订单中的叠加、互斥与上限规则需要统一配置。', focus: '优惠券叠加上限由运营还是系统统一配置？' },
    { id: 'R-401', title: '指标口径版本管理', project: '数据中台报表', priority: 'P0', status: '已澄清', owner: '周敏', source: '数据团队', ago: 95, tasks: 3, ai: 89,
      desc: '指标口径变更需保留历史版本，看板可指定使用的指标版本。', focus: '指标口径变更后，历史看板是否保留旧版本？' },
    { id: 'R-202', title: '知识库文章与工单关联', project: '智能客服工单系统', priority: 'P1', status: '待澄清', owner: '陈涛', source: '客服团队', ago: 120, tasks: 1, ai: 61,
      desc: '客服处理工单时可检索并关联知识库文章，关单后沉淀为推荐内容。', focus: '文章与工单的关联由人工选择还是 AI 推荐？' },
    { id: 'R-402', title: '阈值告警静默期', project: '数据中台报表', priority: 'P1', status: '进行中', owner: '周敏', source: '运营提出', ago: 160, tasks: 2, ai: 87,
      desc: '告警规则支持配置静默期，避免同一异常在短时间内重复通知。', focus: '静默期是否支持按通知渠道分别设置？' },
    { id: 'R-203', title: '满意度差评自动回访', project: '智能客服工单系统', priority: 'P1', status: '待验收', owner: '李娜', source: '运营提出', ago: 210, tasks: 3, ai: 95,
      desc: '工单关单后邀请评价，差评自动生成回访任务并指派给客服主管。', focus: '差评回访的时限与回访人如何定义？' },
    { id: 'R-301', title: '微信支付回调对账', project: '移动端电商小程序', priority: 'P0', status: '进行中', owner: '陈涛', source: '技术债', ago: 20, tasks: 3, ai: 91,
      desc: '支付回调需幂等处理并与微信账单自动对账，差异订单生成工单。', focus: '对账差异账单是否需要人工工单跟进？' },
    { id: 'R-303', title: '订单售后与物流轨迹', project: '移动端电商小程序', priority: 'P1', status: '已澄清', owner: '陈涛', source: '需求评审', ago: 300, tasks: 2, ai: 86,
      desc: '订单详情展示物流轨迹，异常物流自动提示并可发起售后。', focus: '物流异常时是否需要自动创建售后工单？' },
    { id: 'R-601', title: '活动页 A/B 分流', project: '营销活动页生成器', priority: 'P1', status: '待澄清', owner: '张明', source: '增长团队', ago: 290, tasks: 0, ai: 52,
      desc: '同一活动支持多版本落地页，按流量比例分流并对比转化效果。', focus: 'A/B 分流是否需要按渠道单独设置比例？' },
    { id: 'R-502', title: '表单字段条件联动', project: '内部 OA 审批流', priority: 'P1', status: '进行中', owner: '赵磊', source: '需求评审', ago: 480, tasks: 2, ai: 88,
      desc: '表单字段支持按条件显示 / 隐藏与联动赋值，覆盖审批发起与处理场景。', focus: '条件联动是否需要支持跨表单取值？' },
    { id: 'R-403', title: '看板行列级权限', project: '数据中台报表', priority: 'P2', status: '待验收', owner: '李娜', source: '安全审计', ago: 1400, tasks: 2, ai: 93,
      desc: '看板数据按角色控制行级可见范围，敏感字段按权限脱敏展示。', focus: '行列级权限的授权粒度到用户还是角色？' },
    { id: 'R-404', title: '订阅推送失败重试', project: '数据中台报表', priority: 'P1', status: '待验收', owner: '周敏', source: '运营提出', ago: 2400, tasks: 3, ai: 90,
      desc: '定时订阅推送失败后按策略重试，连续失败通知看板负责人。', focus: '推送失败的重试策略与告警对象如何定义？' },
    { id: 'R-602', title: '线索表单去重', project: '营销活动页生成器', priority: 'P0', status: '已验收', owner: '陈涛', source: '客户反馈', ago: 3800, tasks: 2, ai: 94,
      desc: '线索提交时按手机号 / 邮箱去重，重复线索合并并记录来源渠道。', focus: '线索去重以手机号还是邮箱为准？' },
    { id: 'R-501', title: '审批节点超时催办', project: '内部 OA 审批流', priority: 'P1', status: '已验收', owner: '赵磊', source: '内部提出', ago: 4300, tasks: 3, ai: 97,
      desc: '审批节点超时后自动催办审批人，并可按部门配置升级规则。', focus: '超时催办的升级规则是否按部门配置？' },
    { id: 'R-503', title: '审批代理授权与撤回', project: '内部 OA 审批流', priority: 'P2', status: '已验收', owner: '赵磊', source: '安全审计', ago: 7200, tasks: 1, ai: 96,
      desc: '支持设置审批代理人与授权有效期，可随时撤回并记录审计日志。', focus: '代理审批的授权有效期与撤回方式？' }
  ];

  // ===== 项目原型（CRM）状态（mock） =====
  var PROTO = {
    projectId: '1',
    projectName: '企业级 CRM 重构',
    fileName: 'prototype-crm.html',
    currentVersion: 'v1.2',
    versions: [
      { v: 'v1.2', date: '12/06', author: '张明', note: '客户列表与导入入口', current: true },
      { v: 'v1.1', date: '12/02', author: '李娜', note: '增加批量导入', current: false },
      { v: 'v1.0', date: '11/24', author: '张明', note: '初始客户列表', current: false }
    ],
    annotations: [
      { id: 'A-1', reqId: 'R-104', version: 'v1.2', note: '导入客户入口放这里：需要支持自定义字段映射，失败时显示错误行定位。', x: 78, y: 18, author: '李娜', time: '今天 09:20' },
      { id: 'A-2', reqId: 'R-104', version: 'v1.2', note: '校验失败的行要支持下载修正模板，并保留原始 Excel。', x: 58, y: 53, author: '张明', time: '今天 09:32' },
      { id: 'A-3', reqId: 'R-103', version: 'v1.2', note: '客户行内需要展示合同到期提醒渠道与提前天数。', x: 82, y: 58, author: '李娜', time: '昨天' },
      { id: 'A-4', reqId: 'R-105', version: 'v1.2', note: '列表顶部新增「团队」筛选维度，用于销售漏斗汇总。', x: 52, y: 40, author: '张明', time: '昨天' }
    ],
    pr: null
  };

  function agoLabel(minutes) {
    if (minutes < 1) return '刚刚';
    if (minutes < 60) return minutes + ' 分钟前';
    if (minutes < 1440) return Math.floor(minutes / 60) + ' 小时前';
    if (minutes < 2880) return '昨天';
    return Math.floor(minutes / 1440) + ' 天前';
  }

  var dash = document.getElementById('view-dashboard');
  var projectsView = document.getElementById('view-projects');
  var projectView = document.getElementById('view-project');
  var newView = document.getElementById('view-new');
  var reqView = document.getElementById('view-requirements');
  var reqDetailView = document.getElementById('view-req-detail');
  var aiView = document.getElementById('view-ai');
  var protoView = document.getElementById('view-prototype');
  var taskView = document.getElementById('view-task');
  var bugView = document.getElementById('view-bug');
  var createView = document.getElementById('view-create');
  var pipelinesView = document.getElementById('view-pipelines');
  var releasesView = document.getElementById('view-releases');
  var artifactsView = document.getElementById('view-artifacts');
  var myView = document.getElementById('view-my');
  var metricsView = document.getElementById('view-metrics');
  var editView = document.getElementById('view-edit');
  var knowledgeView = document.getElementById('view-knowledge');
  var agentsView = document.getElementById('view-agents');
  var settingsView = document.getElementById('view-settings');
  // 提前初始化，避免路由切换时 render() 早于下方模块执行而报未定义
  var protoAnnModal = document.getElementById('proto-ann-modal');
  var taskConfirmModal = document.getElementById('task-confirm-modal');
  var ph = document.getElementById('view-placeholder');
  var todosView = document.getElementById('view-todos');
  var crumb = document.getElementById('crumb');
  var phTitle = document.getElementById('ph-title');
  var phDesc = document.getElementById('ph-desc');

  function showProjectTab(name) {
    var valid = ['list', 'insight', 'templates'];
    if (valid.indexOf(name) === -1) name = 'list';
    document.querySelectorAll('.page-tabs button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.ptab === name);
    });
    valid.forEach(function (k) {
      var pane = document.getElementById('ptab-' + k);
      if (pane) pane.hidden = k !== name;
    });
    if (name === 'members') renderMembersPage();
  }

  function render() {
    // 路由切换时关闭所有遮罩层，避免覆盖新页面
    if (tplModal && !tplModal.hidden) closeTplModal();
    if (reqDrawer && !reqDrawer.hidden) closeReqDrawer();
    if (reqNewModal && !reqNewModal.hidden) closeReqNewModal();
    if (protoAnnModal && !protoAnnModal.hidden) {
      protoAnnModal.hidden = true;
      pendingAnnPos = null;
      syncBodyScroll();
    }
    if (taskConfirmModal && !taskConfirmModal.hidden) {
      taskConfirmModal.hidden = true;
      taskDraft = [];
      syncBodyScroll();
    }
    var artifactDetailModal = document.getElementById('artifact-detail-modal');
    if (artifactDetailModal && !artifactDetailModal.hidden) closeArtifactDetail();
    var artifactRejectModal = document.getElementById('artifact-reject-modal');
    if (artifactRejectModal && !artifactRejectModal.hidden) closeArtifactReject();

    var raw = (location.hash || '').replace(/^#\/?/, '');
    var seg = raw.split('/').filter(Boolean);
    var key = seg[0] || 'dashboard';
    if (!titles[key]) key = 'dashboard';

    var navKey = (key === 'project' || key === 'bug' || key === 'create' || key === 'new' || key === 'prototype' || key === 'todos') ? (key === 'todos' ? 'dashboard' : 'projects') : key;
    document.querySelectorAll('.nav a[data-nav]').forEach(function (a) {
      a.classList.toggle('active', a.dataset.nav === navKey);
    });

    document.title = titles[key] + ' · AI 软件工厂';
    crumb.textContent = titles[key];

    [dash, projectsView, projectView, newView, reqView, reqDetailView, aiView, protoView,
      taskView, bugView, createView, pipelinesView, releasesView, artifactsView, myView, editView, metricsView, knowledgeView, agentsView, settingsView, todosView, ph].forEach(function (el) {
      if (el) el.hidden = true;
    });

    if (key === 'dashboard') {
      if (dash) dash.hidden = false;
    } else if (key === 'requirements') {
      if (seg[1] && reqDetailView) {
        reqDetailView.hidden = false;
        renderReqDetailPage(seg[1]);
      } else {
        if (reqView) reqView.hidden = false;
        renderRequirements();
        if (seg[1]) openReqDrawer(seg[1]);
      }
    } else if (key === 'ai') {
      if (aiView) aiView.hidden = false;
      renderAiPage(seg);
    } else if (key === 'pipelines') {
      if (pipelinesView) pipelinesView.hidden = false;
      var pipelineRunParam = seg[1] || '';
      var pipelineRunTarget = null;
      if (pipelineRunParam) {
        pipelineAllRuns().forEach(function (r) {
          if (r.id === pipelineRunParam) pipelineRunTarget = r;
        });
        if (pipelineRunTarget) {
          pipelineProject = pipelineRunTarget.project;
          activePipelineId = pipelineRunTarget.id;
        }
      }
      renderPipelines();
      if (pipelineRunTarget) openPipelineLogDrawer();
    } else if (key === 'projects') {
      if (projectsView) projectsView.hidden = false;
      showProjectTab(seg[1] || 'list');
    } else if (key === 'project') {
      if (projectView) projectView.hidden = false;
      renderProjectDetail(seg[1] || '1');
      showDetailTab(seg[2] || 'overview');
    } else if (key === 'prototype') {
      if (protoView) protoView.hidden = false;
      if (seg[2]) {
        protoFocusReqId = seg[2];
        protoCurrentPage = protoPageForReq(seg[2]);
        protoAnnotate = seg[3] === 'annotate';
      } else {
        protoFocusReqId = '';
        protoAnnotate = false;
        protoCurrentPage = 'customers';
      }
      protoPreviewVersion = PROTO.currentVersion;
      renderPrototypePage(seg[1] || '1');
    } else if (key === 'task') {
      if (taskView) taskView.hidden = false;
      renderTaskPage(seg[1] || 'T-201');
    } else if (key === 'bug') {
      if (bugView) bugView.hidden = false;
      renderBugPage(seg[1] || 'BUG-221');
    } else if (key === 'create') {
      if (!createView) {
        if (window.PROTOTYPE_SPLIT) location.href = 'project.html#/create/' + (seg[1] || 'requirement');
        return;
      }
      createView.hidden = false;
      renderCreatePage(seg[1] || 'requirement');
    } else if (key === 'artifacts') {
      if (artifactsView) artifactsView.hidden = false;
      if (seg[1] && artifactFind(seg[1])) {
        ARTIFACT_SELECTED = seg[1];
        renderArtifacts();
        openArtifactDetail(seg[1]);
      } else {
        renderArtifacts();
      }
    } else if (key === 'releases') {
      if (releasesView) releasesView.hidden = false;
      if (seg[1] && PROJECTS[seg[1]]) RELEASE_PROJECT_ID = seg[1];
      renderReleases();
    } else if (key === 'my') {
      if (myView) myView.hidden = false;
      renderMyPage();
    } else if (key === 'edit') {
      if (editView) editView.hidden = false;
      renderEditPage(seg[1] || 'task', seg[2] || '');
    } else if (key === 'agents') {
      if (agentsView) agentsView.hidden = false;
      renderSandboxesPage(seg[1] || '');
    } else if (key === 'knowledge') {
      if (knowledgeView) knowledgeView.hidden = false;
      if (seg[1]) renderKnowledgeArticle(seg[1]);
      else renderKnowledgePage();
    } else if (key === 'settings') {
      if (settingsView) settingsView.hidden = false;
      renderSettingsPage();
    } else if (key === 'metrics') {
      if (metricsView) metricsView.hidden = false;
      renderMetricsPage();
    } else if (key === 'new') {
      if (newView) newView.hidden = false;
      applyNewRoute(seg[1] || '');
    } else if (key === 'todos') {
      if (todosView) todosView.hidden = false;
      renderTodos();
    } else {
      if (ph) ph.hidden = false;
      if (phTitle) phTitle.textContent = titles[key];
      if (phDesc) phDesc.textContent = descs[key] || '此页将在后续轮次绘制。';
    }

    updateCopilotChrome();
    window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', render);

  // 角色切换：工作台 / AI 工作台同步切换为对应职责的视角
  function setRole(role) {
    document.body.dataset.role = role;
    document.querySelectorAll('.role-switch button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.role === role);
    });
  }

  var roleButtons = document.querySelectorAll('.role-switch button');
  roleButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setRole(btn.dataset.role);
      var raw = (location.hash || '').replace(/^#\/?/, '');
      var seg = raw.split('/').filter(Boolean);
      if (seg[0] === 'ai') {
        if (seg.length > 1) location.hash = '#/ai';
        else renderAiPage(seg);
      }
      window.scrollTo(0, 0);
    });
  });

  // 待办 tabs（按所在卡片隔离，避免不同角色的工作台互相影响）
  document.querySelectorAll('.tabs').forEach(function (tabs) {
    var scope = tabs.closest('.card') || document;
    tabs.querySelectorAll('button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        tabs.querySelectorAll('button').forEach(function (b) {
          b.classList.remove('active');
        });
        btn.classList.add('active');
        scope.querySelectorAll('.todo-list').forEach(function (list) {
          list.hidden = list.dataset.tab !== btn.dataset.tab;
        });
        var scroller = scope.querySelector('.card-body.scroll');
        if (scroller) scroller.scrollTop = 0;
      });
    });
  });

  // toast 提示（低保真交互反馈）
  var toast = document.getElementById('toast');
  var timer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove('show'); }, 1800);
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-tsk-assign]')) return;
    var t = e.target.closest('[data-toast]');
    if (t) showToast(t.dataset.toast);
  });

  // ===== ② 项目列表：我的项目 Tab / 表格-卡片切换 / 筛选 =====
  var activeScope = 'all';
  var activeLife = 'all';
  var projCountEl = document.getElementById('proj-count');
  var projEmptyEl = document.getElementById('proj-empty');
  var projGrid = document.getElementById('proj-grid');

  // 由表格行生成卡片视图，保证两套视图数据一致
  (function buildProjectCards() {
    var riskClass = { '正常': 'ok', '需关注': 'warn', '高风险': 'bad' };
    document.querySelectorAll('.projects-table tbody tr[data-project]').forEach(function (tr) {
      var d = tr.dataset;
      var art = document.createElement('article');
      art.className = 'proj-card';
      art.setAttribute('data-project', '');
      ['scope', 'name', 'stage', 'owner', 'type', 'risk', 'done', 'total', 'hours', 'members', 'ver'].forEach(function (k) {
        art.dataset[k] = d[k];
      });
      art.innerHTML =
        '<div class="proj-card-head">' +
          '<div class="proj-name">' + d.name + '</div>' +
          '<span class="pill ' + (riskClass[d.risk] || '') + '"><i></i>' + d.risk + '</span>' +
        '</div>' +
        '<div class="proj-card-meta">' + d.type + ' · 更新于 ' + d.updated + '</div>' +
        '<div class="proj-card-stage"><span>' + d.stage + '</span><span class="tag task">' + (d.ver || 'v1.0') + '</span></div>' +
        '<div class="progress"><div class="track"><i style="width:' + d.progress + '%"></i></div><span>' + d.progress + '%</span></div>' +
        '<div class="proj-card-meta">' + (d.done || 0) + ' / ' + (d.total || 0) + ' 任务 · ' +
          (d.members || 0) + ' 人 · ' + (d.hours || 0) + ' 工时</div>' +
        '<div class="proj-card-foot">' +
          '<span class="owner"><span class="avatar sm">' + d.owner.charAt(0) + '</span>' + d.owner + '</span>' +
          '<a class="btn sm" href="' + d.href + '">查看</a>' +
        '</div>';
      projGrid.appendChild(art);
    });
  })();

  function applyProjectFilters() {
    var q = (document.getElementById('project-search').value || '').trim().toLowerCase();
    var stage = document.getElementById('filter-stage').value;
    var owner = document.getElementById('filter-owner').value;
    var type = document.getElementById('filter-type').value;
    var risk = document.getElementById('filter-risk').value;
    var seen = {};

    document.querySelectorAll('#view-projects [data-project]').forEach(function (el) {
      var d = el.dataset;
      var ok = true;
      if (activeScope !== 'all' && d.scope.split(' ').indexOf(activeScope) === -1) ok = false;
      var life = d.stage === '待审核' ? 'review' : (d.stage === '已上线' || d.stage === '已归档') ? 'archived' : 'active';
      if (ok && activeLife !== 'all' && life !== activeLife) ok = false;
      if (ok && q && d.name.toLowerCase().indexOf(q) === -1) ok = false;
      if (ok && stage && d.stage !== stage) ok = false;
      if (ok && owner && d.owner !== owner) ok = false;
      if (ok && type && d.type !== type) ok = false;
      if (ok && risk && d.risk !== risk) ok = false;
      el.hidden = !ok;
      if (ok) seen[d.name] = true;
    });

    var n = Object.keys(seen).length;
    projCountEl.textContent = n;
    projEmptyEl.hidden = n !== 0;
  }

  document.querySelectorAll('.seg-tabs button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.seg-tabs button').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      activeScope = btn.dataset.scope;
      applyProjectFilters();
    });
  });

  document.querySelectorAll('.lifecycle-tabs button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.lifecycle-tabs button').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      activeLife = btn.dataset.life;
      applyProjectFilters();
    });
  });

  document.querySelectorAll('.page-tabs button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var name = btn.dataset.ptab;
      var target = '#/projects/' + name;
      if (location.hash === target) {
        showProjectTab(name);
      } else {
        location.hash = target;
      }
    });
  });

  document.querySelectorAll('.view-toggle button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.view-toggle button').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var showCards = btn.dataset.view === 'cards';
      document.querySelector('.projects-table').hidden = showCards;
      document.querySelector('.projects-cards').hidden = !showCards;
    });
  });

  document.getElementById('project-search').addEventListener('input', applyProjectFilters);
  ['filter-stage', 'filter-owner', 'filter-type', 'filter-risk'].forEach(function (id) {
    document.getElementById(id).addEventListener('change', applyProjectFilters);
  });
  document.getElementById('filter-reset').addEventListener('click', function () {
    document.getElementById('project-search').value = '';
    ['filter-stage', 'filter-owner', 'filter-type', 'filter-risk'].forEach(function (id) {
      document.getElementById(id).value = '';
    });
    document.querySelectorAll('.seg-tabs button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.scope === 'all');
    });
    document.querySelectorAll('.lifecycle-tabs button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.life === 'all');
    });
    activeScope = 'all';
    activeLife = 'all';
    applyProjectFilters();
  });
  applyProjectFilters();

  // ===== 全局 Copilot：固定分栏 / 自定义上下文与外观 =====
  var fab = document.getElementById('copilot-fab');
  var panel = document.getElementById('copilot-panel');
  var copilotBody = document.getElementById('copilot-body');
  var copilotInput = document.getElementById('copilot-input');
  var copilotScope = document.getElementById('copilot-scope');

  // 页面操作助手：命令随当前页面变化，点击即执行
  function currentPageKey() {
    var raw = (location.hash || '').replace(/^#\/?/, '');
    return raw.split('/').filter(Boolean)[0] || 'dashboard';
  }
  var PAGE_ACTIONS = {
    dashboard: [
      { cmd: '/新建项目', label: '新建项目', hint: '打开新建项目页', act: 'nav:#/new' },
      { cmd: '/待办', label: '查看待办', hint: '打开待办页', act: 'nav:#/todos' },
      { cmd: '/需求池', label: '打开需求池', hint: '查看全部需求', act: 'nav:#/requirements' }
    ],
    requirements: [
      { cmd: '/新建需求', label: '新建需求', hint: '打开新建需求页面', act: 'click:#req-new-btn' },
      { cmd: '/待澄清', label: '筛选待澄清', hint: '只看未澄清需求', act: 'nav:#/requirements' },
      { cmd: '/原型图', label: '打开原型图', hint: '查看 CRM 原型', act: 'nav:#/prototype/1' }
    ],
    projects: [
      { cmd: '/新建项目', label: '新建项目', hint: '打开新建项目页', act: 'nav:#/new' },
      { cmd: '/模板库', label: '打开模板库', hint: '从模板创建', act: 'nav:#/projects/templates' },
      { cmd: '/洞察', label: '项目洞察', hint: '查看成本与风险', act: 'nav:#/projects/insight' }
    ],
    project: [
      { cmd: '/新建任务', label: '新建任务', hint: '打开任务看板', act: 'nav:#/project/1/tasks' },
      { cmd: '/原型图', label: '打开原型图', hint: '查看项目原型', act: 'nav:#/prototype/1' },
      { cmd: '/AI分析', label: 'AI 工作台分析', hint: '深入分析风险', act: 'nav:#/ai' }
    ],
    prototype: [
      { cmd: '/标注', label: '添加标注', hint: '在原型上打点', act: 'click:#proto-annotate-btn' },
      { cmd: '/浏览器', label: '新标签打开', hint: '查看 HTML 原型', act: 'click:#proto-open-tab' },
      { cmd: '/版本', label: '切换版本', hint: '查看版本列表', act: 'nav:#/prototype/1' }
    ],
    ai: [
      { cmd: '/引用风险', label: '引用 K-1', hint: '加入输入框引用', act: 'click:[data-ai-ref="K-1"]' },
      { cmd: '/清空', label: '清空会话', hint: '重置当前对话', act: 'click:[data-ai-reset]' },
      { cmd: '/工作台', label: '返回工作台', hint: '打开工作台', act: 'nav:#/dashboard' }
    ]
  };
  function copilotCommands() {
    return PAGE_ACTIONS[currentPageKey()] || PAGE_ACTIONS.dashboard;
  }
  var COPILOT_CMDS = copilotCommands();

  function copilotScopeText() {
    var pageEl = document.getElementById('crumb');
    return '当前页面：' + (pageEl ? pageEl.textContent : '工作台');
  }
  function updateCopilotChrome() {
    var ctx = document.getElementById('copilot-context');
    if (ctx) ctx.textContent = copilotScopeText();
  }

  // 悬浮窗自由拉伸
  function initCopilotResizer() {
    var rz = document.getElementById('copilot-resizer');
    if (!rz) return;
    rz.addEventListener('mousedown', function (e) {
      e.preventDefault();
      var startX = e.clientX, startY = e.clientY;
      var startW = panel.offsetWidth, startH = panel.offsetHeight;
      var left = document.body.classList.contains('copilot-left');
      function move(ev) {
        var dw = left ? (startX - ev.clientX) : (ev.clientX - startX);
        var dh = startY - ev.clientY;
        var w = Math.max(280, Math.min(720, startW + dw));
        var h = Math.max(260, Math.min(window.innerHeight - 96, startH + dh));
        document.body.style.setProperty('--cop-w', w + 'px');
        document.body.style.setProperty('--cop-h', h + 'px');
      }
      function up() {
        document.removeEventListener('mousemove', move);
        document.removeEventListener('mouseup', up);
      }
      document.addEventListener('mousemove', move);
      document.addEventListener('mouseup', up);
    });
  }
  initCopilotResizer();

  function isCopilotOpen() { return document.body.classList.contains('copilot-open'); }
  function setCopilot(open) {
    if (!panel) return;
    document.body.classList.toggle('copilot-open', !!open);
    if (fab) fab.setAttribute('aria-expanded', open ? 'true' : 'false');
    panel.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (open) setTimeout(function () { if (copilotInput) copilotInput.focus(); }, 60);
  }
  if (fab) fab.addEventListener('click', function () { setCopilot(!isCopilotOpen()); });
  var copilotClose = document.getElementById('copilot-close');
  if (copilotClose) copilotClose.addEventListener('click', function () { setCopilot(false); });


  function renderCopilotCard(card) {
    if (!card) return '';
    var rows = (card.rows || []).map(function (r) {
      var act = r.act
        ? '<button class="act" data-copilot-act="' + escAttr(r.act) + '">' + escHTML(r.actLabel || '查看') + '</button>'
        : '';
      return '<div class="copilot-card-row">' +
        '<span class="tag ' + (r.cls || '') + '">' + escHTML(r.tag) + '</span>' +
        '<div style="flex:1;min-width:0"><b>' + escHTML(r.title) + '</b>' +
        (r.desc ? '<div>' + escHTML(r.desc) + '</div>' : '') + '</div>' + act + '</div>';
    }).join('');
    var foot = (card.actions || []).map(function (a) {
      return '<button class="' + (a.hl ? 'hl' : '') + '" data-copilot-act="' + escAttr(a.act) + '">' + escHTML(a.label) + '</button>';
    }).join('');
    return '<div class="copilot-card">' +
      '<div class="copilot-card-head"><span>' + escHTML(card.title) + '</span>' +
        '<span class="hint">' + escHTML(card.hint || '') + '</span></div>' +
      rows + (foot ? '<div class="copilot-card-foot">' + foot + '</div>' : '') + '</div>';
  }

  function appendMsg(text, who, card) {
    var div = document.createElement('div');
    div.className = 'msg ' + who;
    var meta = '<div class="msg-meta"><span>' + (who === 'bot' ? '✦ Copilot' : '我') +
      '</span><span>' + escHTML(copilotScopeText()) + '</span></div>';
    div.innerHTML = meta + escHTML(text) + renderCopilotCard(card);
    copilotBody.appendChild(div);
    copilotBody.scrollTop = copilotBody.scrollHeight;
  }

  function copilotReply(text) {
    var t = String(text);
    var cmds = copilotCommands();
    var page = currentPageKey();
    var scopePrefix = '（' + copilotScopeText() + '）';

    // 命中具体命令
    for (var i = 0; i < cmds.length; i++) {
      if (t.indexOf(cmds[i].cmd) > -1 || t.indexOf(cmds[i].label) > -1) {
        return {
          text: scopePrefix + '已为你找到「' + cmds[i].label + '」，点击即可执行：',
          card: {
            title: '页面操作', hint: cmds[i].cmd,
            rows: [{ tag: cmds[i].cmd, cls: 'info', title: cmds[i].label, desc: cmds[i].hint, act: cmds[i].act, actLabel: '执行' }],
            actions: []
          }
        };
      }
    }
    return {
      text: scopePrefix + '我可以直接帮你完成当前页面的操作，也可以把问题转到 AI 工作台深入分析。',
      card: {
        title: '当前页面可执行', hint: cmds.length + ' 项',
        rows: cmds.map(function (c) {
          return { tag: c.cmd, cls: '', title: c.label, desc: c.hint, act: c.act, actLabel: '执行' };
        }),
        actions: [{ label: '打开 AI 工作台', act: 'nav:#/ai', hl: true }]
      }
    };
  }

  function hideCmdMenu() {
    var m = document.getElementById('copilot-cmd-menu');
    if (m) m.remove();
  }
  function showCmdMenu(filter) {
    hideCmdMenu();
    var list = copilotCommands().filter(function (c) {
      return !filter || c.cmd.indexOf(filter) > -1 || c.label.indexOf(filter) > -1;
    });
    if (!list.length) return;
    var div = document.createElement('div');
    div.className = 'copilot-cmds';
    div.id = 'copilot-cmd-menu';
    div.innerHTML = '<div class="copilot-cmds-head">选择命令 · Esc 关闭</div>' + list.map(function (c) {
      return '<button data-copilot-cmd="' + escAttr(c.cmd) + '">' + escHTML(c.cmd) + ' ' + escHTML(c.label) +
        '<span>' + escHTML(c.hint) + '</span></button>';
    }).join('');
    copilotBody.appendChild(div);
    copilotBody.scrollTop = copilotBody.scrollHeight;
  }

  function sendCopilot(text) {
    var t = (text || '').trim();
    if (!t) return;
    hideCmdMenu();
    appendMsg(t, 'user');
    if (copilotInput) copilotInput.value = '';
    setTimeout(function () {
      var reply = copilotReply(t);
      appendMsg(reply.text, 'bot', reply.card);
    }, 320);
  }
  if (copilotInput) {
    copilotInput.addEventListener('input', function () {
      var v = copilotInput.value.trim();
      if (v.charAt(0) === '/') showCmdMenu(v.slice(1));
      else hideCmdMenu();
    });
    copilotInput.addEventListener('keydown', function (e) {
      if (e.isComposing) return;
      if (e.key === 'Escape') { hideCmdMenu(); return; }
      if (e.key === 'Enter') sendCopilot(copilotInput.value);
    });
  }
  var copilotSendBtn = document.getElementById('copilot-send');
  if (copilotSendBtn) copilotSendBtn.addEventListener('click', function () { sendCopilot(copilotInput.value); });

  document.addEventListener('click', function (e) {
    var cmdBtn = e.target.closest('[data-copilot-cmd]');
    if (cmdBtn) { sendCopilot(cmdBtn.dataset.copilotCmd); return; }
    var actBtn = e.target.closest('[data-copilot-act]');
    if (actBtn) {
      var act = actBtn.dataset.copilotAct;
      if (act.charAt(0) === '/') { sendCopilot(act); return; }
      if (act.indexOf('nav:') === 0) {
        setCopilot(false);
        location.hash = act.slice(4);
        return;
      }
      if (act.indexOf('click:') === 0) {
        var sel = act.slice(6);
        var target = document.querySelector(sel);
        if (target) { setCopilot(false); target.click(); }
        else showToast('当前页面没有该操作：' + sel);
        return;
      }
      showToast('已触发：' + act);
      return;
    }
    if (e.target.closest('[data-prompt]')) {
      sendCopilot(e.target.closest('[data-prompt]').dataset.prompt);
    }
  });

  // ===== ③ 项目详情 =====
  var PROJECTS = {
    '1':  { name: '企业级 CRM 重构', type: 'Web 应用', stage: 'AI 编码中', owner: '张明', progress: 68, eta: '12/20', risk: '正常', riskClass: 'ok' },
    '2':  { name: '智能客服工单系统', type: '内部系统', stage: '待审核', owner: '李娜', progress: 82, eta: '12/18', risk: '需关注', riskClass: 'warn' },
    '3':  { name: '移动端电商小程序', type: '小程序', stage: '需求澄清', owner: '陈涛', progress: 24, eta: '12/25', risk: '需关注', riskClass: 'warn' },
    '4':  { name: '数据中台报表', type: '数据应用', stage: '测试中', owner: '周敏', progress: 91, eta: '12/15', risk: '高风险', riskClass: 'bad' },
    '5':  { name: '内部 OA 审批流', type: '内部系统', stage: '已上线', owner: '赵磊', progress: 100, eta: '已上线', risk: '正常', riskClass: 'ok' },
    '6':  { name: '营销活动页生成器', type: '营销页面', stage: 'AI 编码中', owner: '张明', progress: 55, eta: '12/22', risk: '正常', riskClass: 'ok' },
    '7':  { name: '供应链预测看板', type: '数据应用', stage: '待发布', owner: '李娜', progress: 96, eta: '12/12', risk: '正常', riskClass: 'ok' },
    '8':  { name: '会员积分小程序', type: '小程序', stage: '测试中', owner: '王磊', progress: 88, eta: '12/19', risk: '需关注', riskClass: 'warn' },
    '9':  { name: '官网品牌改版', type: '营销页面', stage: '已归档', owner: '陈涛', progress: 100, eta: '已归档', risk: '正常', riskClass: 'ok' },
    '10': { name: '旧版库存管理系统', type: '内部系统', stage: '已归档', owner: '周敏', progress: 100, eta: '已归档', risk: '正常', riskClass: 'ok' }
  };

  function renderProjectDetail(id) {
    currentProjectId = id;
    var p = PROJECTS[id] || PROJECTS['1'];
    document.getElementById('detail-name').textContent = p.name;
    document.getElementById('detail-type').textContent = p.type;
    document.getElementById('detail-stage').textContent = p.stage;
    document.getElementById('detail-owner').textContent = p.owner;
    document.getElementById('detail-eta').textContent = p.eta;
    var risk = document.getElementById('detail-risk');
    risk.className = 'pill ' + p.riskClass;
    risk.innerHTML = '<i></i>' + p.risk;
    document.getElementById('detail-progress-fill').style.width = p.progress + '%';
    document.getElementById('detail-progress-text').textContent = p.progress + '%';
    document.getElementById('detail-progress-note').textContent =
      p.stage === '已归档' ? '项目已归档 · 只读' : '整体 AI 进度 · 5 个 Agent 协作中';
    var ov = document.getElementById('ov-progress');
    if (ov) ov.textContent = p.progress + '%';
    var moreVer = document.getElementById('proj-more-proto-ver');
    if (moreVer) moreVer.textContent = id === '1' ? PROTO.currentVersion : '—';
    renderBoard();
  }

  var DTABS = ['overview', 'requirements', 'tasks', 'bugs', 'pipeline', 'tests', 'artifacts', 'releases', 'docs', 'members'];

  function showDetailTab(name) {
    if (DTABS.indexOf(name) === -1) name = 'overview';
    document.querySelectorAll('.detail-tabs button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.dtab === name);
    });
    DTABS.forEach(function (k) {
      var pane = document.getElementById('dtab-' + k);
      if (pane) pane.hidden = k !== name;
    });
    if (name === 'members') renderMembersPage();
    if (name === 'bugs') renderBugTable();
    if (name === 'requirements') renderReqTable();
  }

  document.querySelectorAll('.detail-tabs button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var raw = (location.hash || '').replace(/^#\/?/, '');
      var seg = raw.split('/').filter(Boolean);
      var id = seg[1] || '1';
      var target = '#/project/' + id + '/' + btn.dataset.dtab;
      if (location.hash === target) showDetailTab(btn.dataset.dtab);
      else location.hash = target;
    });
  });

  var detailCopilot = document.getElementById('detail-copilot');
  if (detailCopilot) {
    detailCopilot.addEventListener('click', function () {
      setCopilot(true);
      copilotInput.value = '帮我总结一下「' + document.getElementById('detail-name').textContent + '」的当前风险';
      copilotInput.focus();
    });
  }

  // 全局版本筛选：联动阶段进度、需求与任务页签的版本上下文
  var projVerSelect = document.getElementById('proj-ver-select');
  if (projVerSelect) {
    var stageVerPanes = document.getElementById('stage-ver-panes');
    var applyProjVersion = function (v) {
      document.body.setAttribute('data-proj-version', v);
      document.querySelectorAll('[data-proj-ver-label]').forEach(function (el) {
        el.textContent = v;
      });
      if (!stageVerPanes) return;
      stageVerPanes.querySelectorAll('[data-proj-ver-pane]').forEach(function (p) {
        p.hidden = p.dataset.projVerPane !== v;
      });
    };
    projVerSelect.addEventListener('change', function () {
      applyProjVersion(projVerSelect.value);
    });
    applyProjVersion(projVerSelect.value);
  }

  // 任务：在当前标签页打开详情
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-edit-link]')) return;
    if (e.target.closest('[data-tsk-assign]')) return;
    var open = e.target.closest('[data-task-open]');
    if (open) { e.preventDefault(); openTaskTab(open.dataset.taskOpen); return; }
    var view = e.target.closest('[data-task-view]');
    if (view) { e.preventDefault(); openTaskTab(view.dataset.taskView); return; }
    var card = e.target.closest('.kcard');
    if (card && !card.closest('#view-task')) {
      var title = card.querySelector('.t');
      if (!title) return;
      var found = null;
      DEV_TASKS.forEach(function (t) { if (t.title === title.textContent) found = t; });
      if (found) openTaskTab(found.id);
      else if (card.hasAttribute('data-dyn-task')) openTaskTab(card.getAttribute('data-dyn-task'));
    }
  });

  // Bug 工单：在当前标签页查看详情
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-edit-link]')) return;
    if (e.target.closest('[data-bug-assign]')) return;
    var bug = e.target.closest('[data-bug-open]');
    if (!bug) return;
    e.preventDefault();
    window.location.href = 'project.html#/bug/' + encodeURIComponent(bug.dataset.bugOpen);
  });

  document.querySelectorAll('[data-taskview]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('[data-taskview]').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var board = btn.dataset.taskview === 'board';
      document.querySelector('.task-board').hidden = !board;
      document.querySelector('.task-list').hidden = board;
    });
  });

  // PR 选中
  document.querySelectorAll('.pr-row').forEach(function (row) {
    row.addEventListener('click', function () {
      document.querySelectorAll('.pr-row').forEach(function (r) { r.classList.remove('active'); });
      row.classList.add('active');
      var t = document.getElementById('diff-title');
      if (t) t.textContent = 'Diff · ' + row.dataset.pr;
    });
  });

  // ===== 需求数据 + 澄清状态 =====
  var REQS = [
    {
      id: 'R-101', title: '客户列表支持自定义列', p: 'P1', status: '已验收', statusKey: 'done',
      owner: '张明', accept: '12/05',
      clarify: {
        version: 'v2',
        facts: [
          ['展示范围', '客户列表（含筛选结果）'],
          ['列配置', '每人独立，最多 20 列'],
          ['共享方式', '可按角色保存视图'],
          ['必填列', '客户名称、负责人、状态']
        ],
        ac: [
          '用户可勾选展示列，配置保存到个人视图，刷新后保持。',
          '列配置最多 20 列，超出时提示并阻止保存。',
          '管理员可将视图共享给指定角色，成员默认加载共享视图。'
        ],
        questions: []
      }
    },
    {
      id: 'R-102', title: '商机阶段自动流转', p: 'P0', status: '开发中', statusKey: 'dev',
      owner: '后端 Agent', accept: '—',
      clarify: {
        version: 'v2',
        facts: [
          ['阶段定义', '线索 → 商机 → 方案 → 赢单 / 输单'],
          ['推进条件', '必须填写下一步动作与预计成交日'],
          ['回退规则', '仅负责人可回退一次并留痕'],
          ['通知', '阶段变更通知协作人']
        ],
        ac: [
          '商机阶段可按配置规则自动流转，并记录流转时间与操作人。',
          '未填写下一步动作时不允许推进，输单必须选择原因。',
          '阶段回退仅负责人可操作一次，回退记录写入审计日志。'
        ],
        questions: []
      }
    },
    {
      id: 'R-103', title: '合同到期提醒', p: 'P2', status: '待澄清', statusKey: 'clarify',
      owner: '需求 Agent', accept: '—',
      clarify: {
        version: 'v2',
        facts: function (a) {
          return [
            ['目标', '合同到期前提醒负责人跟进续约'],
            ['提醒对象', '合同负责人 + 客户对接人'],
            ['提醒渠道', a.channel || '待确认'],
            ['提前时间', a.days || '待确认'],
            ['到期后策略', a.repeat || '待确认']
          ];
        },
        ac: function (a) {
          return [
            '合同到期前 ' + (a.days || '___') + '，系统通过' + (a.channel || '___') + '向合同负责人发送提醒，内容含合同编号、客户名称与到期日。',
            '到期未续约时按「' + (a.repeat || '___') + '」执行；第 7 天升级通知销售主管。',
            '合同状态变为已续约或已终止后，提醒任务自动取消，不再发送。'
          ];
        },
        questions: [
          { id: 'channel', title: '提醒渠道用哪些？', why: '渠道决定通知模板与发送服务，会影响负责人能否及时收到提醒。', chips: ['邮件 + 企业微信', '仅邮件', '仅企业微信', '短信'] },
          { id: 'days', title: '提前多少天提醒？', why: '提前天数决定提醒任务调度，也影响续约沟通的窗口。', chips: ['30 天', '15 天', '7 天', '60 天'] },
          { id: 'repeat', title: '到期后还没续约，怎么继续提醒？', why: '到期后的提醒频率会影响打扰度和跟进效率。', chips: ['每 3 天提醒一次', '每天提醒一次', '不再提醒'] }
        ]
      }
    },
    {
      id: 'R-104', title: '客户导入支持 Excel 映射', p: 'P2', status: '开发中', statusKey: 'dev',
      owner: '前端 Agent', accept: '—',
      clarify: {
        version: 'v2',
        facts: [
          ['文件格式', 'xlsx，单文件 ≤ 10MB'],
          ['字段映射', '自动匹配 + 手动调整'],
          ['校验规则', '手机号、必填项、重复客户'],
          ['错误处理', '下载失败行并二次导入']
        ],
        ac: [
          '用户上传 xlsx 后，系统自动匹配标准字段并允许手动调整映射。',
          '导入前执行手机号、必填项与重复客户校验，展示成功 / 失败行数。',
          '失败行可下载为带错误说明的 Excel，修正后支持二次导入。'
        ],
        questions: []
      }
    },
    {
      id: 'R-105', title: '权限按部门隔离', p: 'P1', status: '待开发', statusKey: 'todo',
      owner: '张明', accept: '—',
      clarify: {
        version: 'v2',
        facts: [
          ['隔离维度', '部门'],
          ['可见范围', '本部门及下级部门'],
          ['跨部门共享', '需负责人审批'],
          ['敏感字段', '手机号对非本部门脱敏']
        ],
        ac: [
          '成员只能查看本部门及下级部门的客户数据，越权查询返回空结果。',
          '跨部门共享客户需负责人审批，审批通过后按客户维度授权。',
          '手机号等敏感字段对非本部门成员默认脱敏展示。'
        ],
        questions: []
      }
    },
    {
      id: 'R-106', title: '移动端客户详情页', p: 'P3', status: '已验收', statusKey: 'done',
      owner: '陈涛', accept: '11/28',
      clarify: {
        version: 'v2',
        facts: [
          ['承载端', '企业微信 H5'],
          ['权限', '只读 + 快捷跟进'],
          ['展示字段', '客户基础信息 + 最近 3 条跟进'],
          ['离线能力', '不支持，需联网加载']
        ],
        ac: [
          '在企微工作台打开客户详情，首屏加载时间不超过 2 秒。',
          '页面展示基础信息与最近 3 条跟进，可发起快捷跟进记录。',
          '无编辑权限的成员不展示编辑入口，接口层同步校验。'
        ],
        questions: []
      }
    },
    {
      id: 'R-107', title: '客户合并去重规则', p: 'P1', status: '待澄清', statusKey: 'clarify',
      owner: '需求 Agent', accept: '—',
      clarify: {
        version: 'v2',
        facts: function (a) {
          return [
            ['目标', '避免同一客户重复建档'],
            ['合并对象', '客户与联系人'],
            ['判重依据', a.rule || '待确认'],
            ['保留记录', a.keep || '待确认'],
            ['冲突处理', a.conflict || '待确认']
          ];
        },
        ac: function (a) {
          return [
            '当两条客户记录命中「' + (a.rule || '___') + '」时，系统提示可能重复并允许发起合并。',
            '合并后默认保留「' + (a.keep || '___') + '」，其余记录的跟进、合同、商机关联迁移到主记录。',
            '字段冲突按「' + (a.conflict || '___') + '」处理，合并前展示影响范围，合并后保留快照并支持 7 天内撤销。'
          ];
        },
        questions: [
          { id: 'rule', title: '用什么判断两个客户是同一家？', why: '判重依据决定哪些客户会被识别为重复，需要先对齐业务口径。', chips: ['统一社会信用代码', '手机号', '名称 + 地址', '手机号 + 信用代码'] },
          { id: 'keep', title: '合并后保留哪条客户记录？', why: '保留记录决定合并后以哪条数据为准，影响历史跟进归属。', chips: ['最近更新的记录', '最早创建的记录', '手动选择'] },
          { id: 'conflict', title: '字段冲突怎么处理？', why: '冲突策略决定合并后字段值如何取舍，避免误覆盖关键信息。', chips: ['逐字段选择', '以主记录为准', '保留两份备注'] }
        ]
      }
    },
    {
      id: 'R-108', title: '数据导出字段级权限', p: 'P1', status: '待澄清', statusKey: 'clarify',
      owner: '需求 Agent', accept: '—',
      clarify: {
        version: 'v2',
        facts: function (a) {
          return [
            ['目标', '按角色控制客户数据导出范围'],
            ['导出对象', '客户列表 / 联系人'],
            ['数据范围', a.scope || '待确认'],
            ['敏感字段', a.sensitive || '待确认'],
            ['审计内容', a.audit || '待确认']
          ];
        },
        ac: function (a) {
          return [
            '导出范围按「' + (a.scope || '___') + '」取数，越权数据不会出现在导出文件中。',
            '手机号、合同金额等敏感字段按「' + (a.sensitive || '___') + '」处理，并在导出预览中明确标识。',
            '每次导出写入审计日志，记录「' + (a.audit || '___') + '」，管理员可按人 / 时间检索。'
          ];
        },
        questions: [
          { id: 'scope', title: '导出时按什么范围取数？', why: '取数范围直接对应数据权限边界与合规风险。', chips: ['仅本人负责的客户', '本部门及下级部门', '按角色继承数据权限'] },
          { id: 'sensitive', title: '手机号、合同金额这类敏感字段怎么处理？', why: '敏感字段的处理方式是导出审批流程的核心。', chips: ['默认脱敏，导出需审批', '默认脱敏，导出不审批', '保持原样'] },
          { id: 'audit', title: '导出审计需要记录哪些内容？', why: '审计内容决定事后能否追溯谁在何时导出了什么。', chips: ['操作人 + 字段 + 行数 + 用途', '仅记录操作人和时间', '不做额外记录'] }
        ]
      }
    }
  ];

  var selectedReqId = 'R-103';
  var activeReqFilter = 'all';

  function getReq(id) {
    for (var i = 0; i < REQS.length; i++) {
      if (REQS[i].id === id) return REQS[i];
    }
    return null;
  }
  function ensureClarify(req) {
    var c = req.clarify;
    if (!c.answers) c.answers = {};
    if (!c.rawAnswers) c.rawAnswers = {};
    if (!c.extraChat) c.extraChat = [];
    if (req.statusKey === 'clarify') {
      if (!c.stage) c.stage = 'asking';
    } else if (c.written) {
      c.stage = 'done';
    } else if (!c.stage) {
      c.stage = 'closed';
    }
    return c;
  }
  function isAnswered(c, q) {
    return c.answers[q.id] !== undefined && c.answers[q.id] !== '';
  }
  function countAnswered(req) {
    var c = ensureClarify(req);
    var n = 0;
    (c.questions || []).forEach(function (q) { if (isAnswered(c, q)) n++; });
    return n;
  }
  function firstUnanswered(req) {
    var c = ensureClarify(req);
    var qs = c.questions || [];
    for (var i = 0; i < qs.length; i++) {
      if (!isAnswered(c, qs[i])) return qs[i];
    }
    return null;
  }
  function clarityOf(req) {
    var c = ensureClarify(req);
    var qs = c.questions || [];
    if (!qs.length || c.stage === 'done' || req.statusKey !== 'clarify') return 100;
    return Math.min(94, 40 + Math.round(54 * countAnswered(req) / qs.length));
  }
  function statusPillHTML(req) {
    var cls = req.statusKey === 'clarify' ? 'warn'
      : req.statusKey === 'dev' ? 'info'
      : req.statusKey === 'done' ? 'ok' : '';
    return '<span class="pill ' + cls + '"><i></i>' + req.status + '</span>';
  }
  function matchFilter(req, f) {
    if (f === 'clarify') return req.statusKey === 'clarify';
    if (f === 'active') return req.statusKey === 'dev' || req.statusKey === 'todo';
    if (f === 'done') return req.statusKey === 'done';
    return true;
  }
  function updateReqCounts() {
    var counts = { all: REQS.length, clarify: 0, active: 0, done: 0 };
    REQS.forEach(function (r) {
      if (r.statusKey === 'clarify') counts.clarify++;
      if (r.statusKey === 'dev' || r.statusKey === 'todo') counts.active++;
      if (r.statusKey === 'done') counts.done++;
    });
    var totalEl = document.getElementById('req-total');
    var clarifyEl = document.getElementById('req-clarify-count');
    if (totalEl) totalEl.textContent = counts.all;
    if (clarifyEl) clarifyEl.textContent = counts.clarify;
    document.querySelectorAll('[data-req-filter]').forEach(function (b) {
      var span = b.querySelector('.count');
      if (span) span.textContent = counts[b.dataset.reqFilter] || 0;
    });
  }
  function renderReqTable() {
    var tbody = document.getElementById('req-tbody');
    if (!tbody) return;
    var rows = REQS.filter(function (r) { return matchFilter(r, activeReqFilter); });
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="7"><div class="req-empty">没有符合筛选条件的需求</div></td></tr>';
      updateReqCounts();
      return;
    }
    tbody.innerHTML = rows.map(function (r) {
      var c = ensureClarify(r);
      var pending = r.statusKey === 'clarify';
      var acLen = typeof c.ac === 'function' ? 3 : (c.ac ? c.ac.length : 0);
      var ready = pending && !firstUnanswered(r);
      var sub;
      if (pending) {
        var left = (c.questions || []).length - countAnswered(r);
        sub = ready
          ? '信息已齐 · 待确认回写'
          : '还有 ' + left + ' 项待确认 · AI 理解度 ' + clarityOf(r) + '%';
      } else if (c.written) {
        sub = '已回写 ' + (c.version || 'v2') + ' · 待开发';
      } else {
        sub = '已澄清 ' + (c.version || 'v2') + ' · ' + acLen + ' 条验收标准';
      }
      var cta = '查看详情';
      return '<tr class="req-row' + (r.id === selectedReqId ? ' selected' : '') + '" data-req-id="' + r.id + '">' +
        '<td class="req-id">' + r.id + '</td>' +
        '<td><div class="req-title-cell"><span class="proj-name">' + r.title + '</span>' +
          (pending ? '<span class="req-ai-flag' + (ready ? ' ready' : '') + '">' + (ready ? '待确认回写' : 'AI 澄清中') + '</span>' : '') + '</div>' +
          '<div class="req-sub' + (pending ? ' warn' : '') + '">' + sub + '</div></td>' +
        '<td><span class="prio ' + r.p.toLowerCase() + '">' + r.p + '</span></td>' +
        '<td>' + statusPillHTML(r) + '</td>' +
        '<td>' + r.owner + '</td><td>' + r.accept + '</td>' +
        '<td><div style="display:flex;gap:6px"><button class="btn sm" data-req-assign="' + r.id + '">指定任务</button>' +
          '<button class="req-cta" data-req-detail="' + r.id + '">' + cta + '</button>' +
          '<a class="btn sm" data-edit-link href="edit.html#/edit/preq/' + r.id + '" target="_blank" rel="noopener" title="编辑项目需求">编辑</a></div></td>' +
        '</tr>';
    }).join('');
    updateReqCounts();
  }

  function escHTML(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function escAttr(s) { return escHTML(s); }
  function nowHM() {
    var d = new Date();
    var h = d.getHours(), m = d.getMinutes();
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }

  function renderUnderstanding(req) {
    var c = ensureClarify(req);
    var rows = typeof c.facts === 'function' ? c.facts(c.answers) : c.facts;
    var total = (c.questions || []).length;
    var meta = total ? (countAnswered(req) + '/' + total + ' 已确认') : '已定稿';
    return '<div class="askme-understand">' +
      '<div class="understood-title">我的理解 <span>' + meta + '</span></div>' +
      rows.map(function (row) {
        var pending = row[1] === '待确认';
        return '<div class="fact-row"><span class="k">' + row[0] + '</span>' +
          '<span class="v' + (pending ? ' pending' : '') + '">' + row[1] + '</span></div>';
      }).join('') + '</div>';
  }
  function renderSummary(req) {
    var c = ensureClarify(req);
    var rows = typeof c.facts === 'function' ? c.facts(c.answers) : c.facts;
    var ac = typeof c.ac === 'function' ? c.ac(c.answers) : c.ac;
    var rowsHTML = rows.map(function (row) {
      var pending = row[1] === '待确认';
      return '<div class="summary-row"><span class="k">' + row[0] + '</span>' +
        '<span class="v' + (pending ? ' pending' : '') + '">' + row[1] + '</span></div>';
    }).join('');
    var acHTML = ac.map(function (t, i) {
      return '<li class="ac-item"><span class="n">' + (i + 1) + '</span><span>' + t + '</span></li>';
    }).join('');
    return '<div class="summary-card">' +
      '<div class="summary-head"><span>需求摘要</span><span>' + req.id + ' · ' + (c.version || 'v2') + '</span></div>' +
      '<div class="summary-body">' + rowsHTML + '</div></div>' +
      '<div class="summary-card" style="margin-top:7px">' +
      '<div class="summary-head"><span>验收标准</span><span>' + ac.length + ' 条 · AI 生成</span></div>' +
      '<ul class="ac-list">' + acHTML + '</ul></div>';
  }
  function chipsHTML(q) {
    return '<div class="askme-chips">' + q.chips.map(function (ch) {
      return '<button class="askme-chip" data-ask-answer="' + q.id + '" data-ask-value="' + escAttr(ch) + '">' + escHTML(ch) + '</button>';
    }).join('') + '</div>';
  }
  function renderExtras(c) {
    return (c.extraChat || []).map(function (m) {
      if (m.who === 'user') return '<div class="askme-msg user">' + renderMsgRefs(m.refs) + escHTML(m.text) + '</div>';
      return '<div class="askme-msg bot"><div class="ai-name">✦ AI 工作台</div>' + escHTML(m.text) + '</div>';
    }).join('');
  }
  function renderClarifyChat(req) {
    var c = ensureClarify(req);
    var html = renderUnderstanding(req);
    var intro;
    if (req.statusKey === 'clarify' && c.stage !== 'done') {
      intro = '这条需求还比较模糊。我先不动手，逐条问清楚关键点；信息齐了再生成摘要与验收标准，确认后才回写需求。';
    } else if (c.stage === 'done') {
      intro = '已回写，需求状态更新为待开发。下面是定稿摘要。';
    } else {
      intro = '这条需求已完成澄清，下面是定稿摘要。如需补充，可以直接告诉我。';
    }
    html += '<div class="askme-msg bot"><div class="ai-name">✦ AI 工作台 · 需求澄清</div>' + intro + '</div>';

    var qs = c.questions || [];
    if (qs.length) {
      var first = firstUnanswered(req);
      qs.forEach(function (q, i) {
        var answered = isAnswered(c, q);
        if (!answered && (!first || q !== first)) return;
        var prefix = i === 0
          ? '<div class="ai-name">第 1 / ' + qs.length + ' 问</div>'
          : '<div class="askme-ack">已记录：' + escHTML(c.answers[qs[i - 1].id] || '') + '</div>';
        html += '<div class="askme-msg bot">' + prefix +
          '<div class="askme-question">' + q.title + '</div>' +
          (q.why ? '<div class="askme-why">' + q.why + '</div>' : '') + '</div>';
        if (answered) {
          html += '<div class="askme-msg user">' + escHTML(c.rawAnswers[q.id] || c.answers[q.id]) + '</div>';
        } else {
          html += chipsHTML(q);
        }
      });
      if (!first) {
        if (c.stage === 'done') {
          html += '<div class="askme-msg bot"><div class="ai-name">✦ AI 工作台</div>已回写 ' + req.id +
            '（' + (c.version || 'v2') + '）。状态已更新为待开发，验收标准已生成，阻塞已解除。</div>' +
            '<div class="askme-review">' + renderSummary(req) +
            '<div class="askme-done-note">✓ 已于 ' + (c.doneAt || '今天') + ' 回写 ' + req.id +
            '（' + (c.version || 'v2') + '）· 状态：待开发</div></div>';
        } else {
          html += '<div class="askme-msg bot"><div class="ai-name">✦ AI 工作台</div>信息齐了。请确认下面的摘要，确认后回写 ' + req.id + '。</div>' +
            '<div class="askme-review">' + renderSummary(req) +
            '<div class="askme-confirm"><span class="hint">回写后：待澄清 → 待开发 · 解除 1 个阻塞</span>' +
            '<button class="btn sm primary" data-ask-confirm="' + req.id + '">确认并回写 ' + req.id + '</button></div></div>';
        }
      }
    } else {
      html += '<div class="askme-review">' + renderSummary(req) +
        '<div class="askme-done-note">✓ 该需求已完成澄清 · 当前状态：' + req.status + '</div></div>';
    }
    html += renderExtras(c);
    return html;
  }
  // ===== AI 工作台：角色化首页 + 专注对话 =====
  var ROLE_META = {
    pm: {
      key: 'pm', label: '产品经理', accent: 'pm',
      homeTitle: '把模糊需求聊成可开发的需求',
      homeSub: '当前是产品经理视角。选一条待澄清需求加入对话，AI 会先复述理解，再逐条确认关键点，最后生成摘要与验收标准。',
      listTitle: '项目需求',
      cta: '开始澄清需求',
      inputPlaceholder: '输入回答，或点上方的快捷选项',
      composerHint: '支持一句话同时回答多个问题，例如：邮件和企业微信，提前 30 天。'
    },
    dev: {
      key: 'dev', label: '开发者', accent: 'dev',
      homeTitle: '让 AI 帮你把任务吃透',
      homeSub: '当前是开发者视角。选一个开发任务加入对话，AI 会结合需求、依赖和验收标准回答实现问题，并帮你拆测试点、识别风险。',
      listTitle: '我的开发任务',
      cta: '打开一个开发任务',
      inputPlaceholder: '问 AI：依赖哪些接口？验收标准是什么？',
      composerHint: 'AI 会结合任务上下文回答，不会直接修改代码。'
    },
    lead: {
      key: 'lead', label: '负责人', accent: 'lead',
      homeTitle: '让 AI 帮你盯风险、做准备',
      homeSub: '当前是负责人视角。选一个风险或待决策项加入对话，AI 会分析影响范围、给出处理建议，并整理需要你拍板的事项。',
      listTitle: '风险与决策',
      cta: '分析当前风险',
      inputPlaceholder: '问 AI：影响范围有多大？建议怎么处理？',
      composerHint: 'AI 会结合项目状态给出建议，最终决策仍由你确认。'
    }
  };

  // 任务详情扩展字段（工时、验收项、协作记录）
  var TASK_EXTRA = {
    'T-201': { hours: 16, spent: 11, start: '12/02', due: '12/12',
      ac: ['阶段按配置自动流转并记录时间与操作人', '非法流转返回 409 和可读原因', '流转记录写入审计日志'],
      tests: ['正常阶段推进', '非法流转拦截', '通知发送', '审计记录'],
      comments: [
        { who: '后端工程师 Agent', time: '今天 10:12', text: '阶段状态机已实现，字段冻结后即可联调。' },
        { who: '张明', time: '昨天 16:40', text: '请优先保证非法流转的错误码和文案。' }
      ] },
    'T-202': { hours: 12, spent: 0, start: '12/05', due: '12/15',
      ac: ['支持 xlsx 上传与自动字段匹配', '必填、手机号、重复客户校验通过后才允许导入', '失败行可下载并二次导入'],
      tests: ['模板校验', '必填校验', '重复客户', '失败行下载'],
      comments: [{ who: '前端工程师 Agent', time: '12 分钟前', text: '等待字段映射配置与后端对齐。' }] },
    'T-203': { hours: 10, spent: 0, start: '12/06', due: '12/16',
      ac: ['成员只能查看本部门及下级部门客户', '跨部门共享需审批', '敏感字段对非本部门脱敏'],
      tests: ['本部门可见', '跨部门拦截', '共享审批', '字段脱敏'],
      comments: [{ who: '张明', time: '18 分钟前', text: '组织架构层级待产品最终确认。' }] },
    'T-204': { hours: 8, spent: 8, start: '11/28', due: '12/06',
      ac: ['接口通过单元测试与契约测试', '鉴权失败返回 401/403', '关键操作写入审计日志'],
      tests: ['单元测试', '契约测试', '鉴权失败', '审计日志'],
      comments: [{ who: '张明', time: '24 分钟前', text: '权限中间件有 3 个用例失败，修复后再合并。' }] },
    'T-205': { hours: 6, spent: 6, start: '11/29', due: '12/05',
      ac: ['与设计稿一致', '支持账号密码与企微登录', '错误提示和加载态完整'],
      tests: ['视觉比对', '两种登录方式', '错误提示', '移动端适配'],
      comments: [{ who: '李娜', time: '32 分钟前', text: '移动端 375 宽度截图待补。' }] },
    'T-206': { hours: 6, spent: 4, start: '12/01', due: '12/10',
      ac: ['用户可勾选展示列并保存到个人视图', '列配置最多 20 列', '管理员可共享视图给角色'],
      tests: ['自定义列', '数量上限', '视图共享'],
      comments: [{ who: '前端工程师 Agent', time: '18 分钟前', text: '列配置持久化已完成 45%。' }] },
    'T-207': { hours: 8, spent: 8, start: '11/30', due: '12/08',
      ac: ['客户详情接口返回 360° 数据', '权限隔离生效', '响应时间 < 500ms'],
      tests: ['接口字段', '权限隔离', '性能'],
      comments: [] },
    'T-208': { hours: 5, spent: 5, start: '12/02', due: '12/09',
      ac: ['合同列表支持筛选与排序', '到期状态展示正确', '导出 Excel'],
      tests: ['筛选排序', '到期状态', '导出'],
      comments: [] },
    'T-209': { hours: 4, spent: 4, start: '12/03', due: '12/10',
      ac: ['登录鉴权覆盖主要场景', '异常场景有断言', 'CI 中自动执行'],
      tests: ['正常登录', '鉴权失败', 'CI 集成'],
      comments: [] }
  };
  // ===== 任务详情独立页 =====
  function getTaskById(id) {
    for (var i = 0; i < DEV_TASKS.length; i++) if (DEV_TASKS[i].id === id) return DEV_TASKS[i];
    return null;
  }

  var LS_TASK_LINKS = 'crm.taskLinks.v1';
  var LS_TASK_STATE = 'crm.taskState.v1';
  var TASK_LINK_TYPES = ['阻塞', '被阻塞', '依赖', '被依赖', '相关'];
  var TASK_ISSUE_POOL = [
    { id: 'BUG-31', title: '导入文件超过 10MB 时缺少错误提示' },
    { id: 'BUG-42', title: '字段映射下拉在 375 宽度下溢出' },
    { id: 'BUG-57', title: '重复客户校验存在误报' },
    { id: 'BUG-63', title: '导入进度条在弱网下卡住' }
  ];

  function taskHref(id) {
    return 'project.html#/task/' + encodeURIComponent(id);
  }

  function openTaskTab(id) {
    if (!id) return;
    window.location.href = taskHref(id);
  }

  function reqHref(id) {
    return 'requirements.html#/requirements/' + encodeURIComponent(id);
  }

  function openReqTab(id) {
    if (!id) return;
    window.location.href = reqHref(id);
  }

  function lsGet(key) {
    try { return JSON.parse(window.localStorage.getItem(key) || 'null'); } catch (e) { return null; }
  }

  function lsSet(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  }

  function reverseLinkType(type) {
    var map = { '阻塞': '被阻塞', '被阻塞': '阻塞', '依赖': '被依赖', '被依赖': '依赖', '相关': '相关' };
    return map[type] || '相关';
  }

  function saveTaskLinks() {
    var map = {};
    DEV_TASKS.forEach(function (t) {
      if (t.links && t.links.length) map[t.id] = t.links;
    });
    lsSet(LS_TASK_LINKS, map);
  }

  function initTaskLinks() {
    var saved = lsGet(LS_TASK_LINKS);
    if (saved) {
      DEV_TASKS.forEach(function (t) {
        if (saved[t.id]) t.links = saved[t.id];
      });
      return;
    }
    var seed = {
      'T-201': [{ id: 'T-204', type: '依赖' }],
      'T-204': [{ id: 'T-201', type: '被依赖' }],
      'T-202': [{ id: 'T-206', type: '相关' }],
      'T-206': [{ id: 'T-202', type: '相关' }],
      'T-205': [{ id: 'T-211', type: '相关' }],
      'T-211': [{ id: 'T-205', type: '相关' }]
    };
    DEV_TASKS.forEach(function (t) { t.links = seed[t.id] || []; });
    saveTaskLinks();
  }

  function addTaskLink(fromId, toId, type) {
    var from = getTaskById(fromId);
    var to = getTaskById(toId);
    if (!from || !to || fromId === toId) return false;
    from.links = from.links || [];
    to.links = to.links || [];
    if (!from.links.some(function (l) { return l.id === toId; })) {
      from.links.push({ id: toId, type: type });
    }
    if (!to.links.some(function (l) { return l.id === fromId; })) {
      to.links.push({ id: fromId, type: reverseLinkType(type) });
    }
    saveTaskLinks();
    return true;
  }

  function removeTaskLink(fromId, toId) {
    var from = getTaskById(fromId);
    var to = getTaskById(toId);
    if (from && from.links) from.links = from.links.filter(function (l) { return l.id !== toId; });
    if (to && to.links) to.links = to.links.filter(function (l) { return l.id !== fromId; });
    saveTaskLinks();
  }
  function renderTaskPage(id) {
    var root = document.getElementById('task-page');
    if (!root) return;
    var task = getTaskById(id) || DEV_TASKS[0];
    var ex = taskExtra(task.id);
    var req = getReq(task.req);
    var pct = Math.round((ex.spent / ex.hours) * 100);
    var statusCls = task.statusKey === 'review' ? 'warn' : task.statusKey === 'doing' ? 'info' : task.statusKey === 'done' ? 'ok' : '';
    var back = '<div class="task-detail-back"><a href="#/project/1/tasks">← 返回任务列表</a></div>';
    var head = '<div class="task-detail-head">' +
      '<div class="task-detail-main">' +
        '<div class="task-detail-top"><span class="rid">' + task.id + '</span>' +
          '<span class="pill ' + statusCls + '"><i></i>' + task.status + '</span>' +
          '<span class="prio ' + task.priority.toLowerCase() + '">' + task.priority + '</span></div>' +
        '<h1 id="task-detail-title">' + task.title + '</h1>' +
        '<div class="task-detail-sub">企业级 CRM 重构 · 更新于 ' + task.recent + '</div>' +
      '</div>' +
      '<div class="task-detail-actions">' +
        '<a class="btn" data-edit-link href="edit.html#/edit/task/' + task.id + '" target="_blank" rel="noopener">编辑</a>' +
        '<button class="btn" id="task-detail-comment">评论</button>' +
        '<button class="btn primary" id="task-detail-transition">' +
          (task.statusKey === 'todo' ? '开始任务' : task.statusKey === 'doing' ? '提交审核' : task.statusKey === 'review' ? '通过审核' : '已完成') +
        '</button>' +
      '</div></div>';

    var meta = '<div class="task-detail-meta">' +
      stat('负责人', task.owner) + stat('状态', task.status) +
      stat('开始时间', ex.start) + stat('预计完成', ex.due) +
      stat('预估工时', ex.hours + ' 人时') + stat('已用工时', ex.spent + ' 人时') + '</div>';

    var worklogRows = ex.worklogs.slice().reverse().map(function (w) {
      return '<div class="task-worklog-row"><span class="who">' + escHTML(w.who) + '</span>' +
        '<b>' + w.hours + ' 人时</b><span class="when">' + escHTML(w.time) + '</span></div>';
    }).join('');
    var progress = '<div class="card task-detail-card"><div class="card-head"><h3>工时进度</h3>' +
      '<span class="hint">' + ex.spent + ' / ' + ex.hours + ' 人时 · ' + pct + '%</span></div>' +
      '<div class="card-body"><div class="progress big"><div class="track"><i style="width:' + pct + '%"></i></div>' +
      '<span>' + pct + '%</span></div>' +
      (worklogRows ? '<div class="task-worklog">' + worklogRows + '</div>' : '') +
      '<div class="task-inline-form"><input id="task-worklog-input" type="number" min="0.5" step="0.5" placeholder="登记工时（人时）">' +
        '<button class="btn sm primary" id="task-worklog-add">登记</button></div>' +
      '</div></div>';

    var reqAc = [];
    if (req && req.clarify) {
      var c = ensureClarify(req);
      reqAc = typeof c.ac === 'function' ? c.ac(c.answers) : (c.ac || []);
    }
    var reqCard = '<div class="card task-detail-card"><div class="card-head"><h3>关联需求</h3>' +
      '<span class="hint">需求 → 任务双向关联</span></div><div class="card-body">' +
      (req ? '<div class="task-req-row"><div><b>' + req.id + ' ' + req.title + '</b>' +
        '<div class="task-req-meta">' + req.status + ' · ' + req.owner + ' · 优先级 ' + req.p + '</div></div>' +
        '<a class="btn sm" href="requirements.html#/requirements/' + req.id + '">查看需求 →</a></div>' +
        '<div class="task-req-ac"><b>验收标准</b><ul>' +
        reqAc.map(function (a) { return '<li>' + a + '</li>'; }).join('') +
        '</ul></div>' : '<div class="hint">暂无关联需求</div>') +
      '</div></div>';

    var taskLinks = task.links || [];
    var linkRows = taskLinks.map(function (l) {
      var lt = getTaskById(l.id);
      if (!lt) return '';
      return '<div class="task-link-row" style="cursor:default">' +
        '<span class="task-link-type">' + memEsc(l.type) + '</span>' +
        '<button class="task-inline-link" data-task-open="' + lt.id + '" title="打开任务 ' + lt.id + '">' + lt.id + ' ' + memEsc(lt.title) + '</button>' +
        '<span class="hint">' + escHTML(lt.status) + '</span>' +
        '<button class="task-link-del" data-task-unlink="' + lt.id + '" title="移除关联">✕</button>' +
      '</div>';
    }).join('');
    var linkCandidates = DEV_TASKS.filter(function (t) {
      return t.id !== task.id && !taskLinks.some(function (l) { return l.id === t.id; });
    });
    var linkForm = linkCandidates.length
      ? '<div class="task-link-form"><select id="task-link-select">' +
          linkCandidates.map(function (t) { return '<option value="' + t.id + '">' + t.id + ' ' + memEsc(t.title) + '</option>'; }).join('') +
        '</select><select id="task-link-type">' +
          TASK_LINK_TYPES.map(function (t) { return '<option>' + t + '</option>'; }).join('') +
        '</select><button class="btn sm" id="task-link-add">添加关联</button></div>'
      : '<div class="hint" style="margin-top:8px">已关联全部任务</div>';
    var linkCard = '<div class="card task-detail-card"><div class="card-head"><h3>关联任务</h3>' +
      '<span class="hint">' + taskLinks.length + ' 项 · 双向关联</span></div>' +
      '<div class="card-body">' + (linkRows || '<div class="hint">暂无关联任务</div>') + linkForm + '</div></div>';

    // ---- Jira 风格：计划字段 ----
    var watching = ex.watchers.indexOf('张明') > -1;
    var labelChips = ex.labels.map(function (l) {
      return '<span class="task-chip">' + escHTML(l) +
        '<button type="button" data-label-del="' + escAttr(l) + '" title="移除标签">✕</button></span>';
    }).join('');
    var componentChips = ex.components.map(function (c) {
      return '<span class="task-chip static">' + escHTML(c) + '</span>';
    }).join('');
    var pointsOptions = [0, 1, 2, 3, 5, 8, 13].map(function (n) {
      return '<option value="' + n + '"' + (ex.storyPoints === n ? ' selected' : '') + '>' + (n || '—') + '</option>';
    }).join('');
    var planningCard = '<div class="card task-detail-card"><div class="card-head"><h3>计划信息</h3>' +
      '<span class="hint">' + escHTML(ex.sprint) + ' · ' + escHTML(ex.version) + '</span></div><div class="card-body">' +
      '<div class="task-plan-grid">' +
        '<div class="task-plan-item"><div class="k">报告人</div><div class="v">' + escHTML(ex.reporter) + '</div></div>' +
        '<div class="task-plan-item"><div class="k">故事点</div><div class="v">' +
          '<select id="task-story-points" class="task-mini-select">' + pointsOptions + '</select></div></div>' +
        '<div class="task-plan-item"><div class="k">冲刺</div><div class="v">' + escHTML(ex.sprint) + '</div></div>' +
        '<div class="task-plan-item"><div class="k">修复版本</div><div class="v">' + escHTML(ex.version) + '</div></div>' +
      '</div>' +
      '<div class="task-plan-row"><span class="k">关注者</span>' +
        '<span class="v">' + (ex.watchers.length ? ex.watchers.map(escHTML).join('、') : '暂无') + '</span>' +
        '<button class="btn sm" type="button" data-task-watch>' + (watching ? '已关注' : '关注') + '</button></div>' +
      '<div class="task-plan-row"><span class="k">标签</span><span class="v task-chips">' +
        (labelChips || '<span class="hint">暂无标签</span>') + '</span></div>' +
      '<div class="task-inline-form"><input id="task-label-input" placeholder="添加标签…">' +
        '<button class="btn sm" id="task-label-add">添加</button></div>' +
      '<div class="task-plan-row"><span class="k">组件</span><span class="v task-chips">' +
        (componentChips || '<span class="hint">暂无组件</span>') + '</span></div>' +
      '</div></div>';

    // ---- Jira 风格：子任务 ----
    var doneSub = ex.subtasks.filter(function (s) { return s.done; }).length;
    var subRows = ex.subtasks.map(function (s) {
      return '<label class="task-check-row' + (s.done ? ' done' : '') + '">' +
        '<input type="checkbox" data-subtask-toggle="' + escAttr(s.id) + '"' + (s.done ? ' checked' : '') + '>' +
        '<span class="t">' + escHTML(s.title) + '</span>' +
        '<span class="task-check-meta">' + escHTML(s.owner) + '</span></label>';
    }).join('');
    var subtasksCard = '<div class="card task-detail-card"><div class="card-head"><h3>子任务</h3>' +
      '<span class="hint">' + doneSub + ' / ' + ex.subtasks.length + ' 完成</span></div><div class="card-body">' +
      (subRows || '<div class="hint">暂无子任务</div>') +
      '<div class="task-inline-form"><input id="task-subtask-input" placeholder="添加子任务…">' +
        '<button class="btn sm" id="task-subtask-add">添加</button></div></div></div>';

    // ---- Jira 风格：检查清单 / DoD ----
    var doneCheck = ex.checklist.filter(function (c) { return c.done; }).length;
    var checkRows = ex.checklist.map(function (c) {
      return '<label class="task-check-row' + (c.done ? ' done' : '') + '">' +
        '<input type="checkbox" data-check-toggle="' + escAttr(c.id) + '"' + (c.done ? ' checked' : '') + '>' +
        '<span class="t">' + escHTML(c.text) + '</span></label>';
    }).join('');
    var checklistCard = '<div class="card task-detail-card"><div class="card-head"><h3>检查清单</h3>' +
      '<span class="hint">' + doneCheck + ' / ' + ex.checklist.length + ' 完成</span></div><div class="card-body">' +
      (checkRows || '<div class="hint">暂无检查项</div>') +
      '<div class="task-inline-form"><input id="task-check-input" placeholder="添加检查项…">' +
        '<button class="btn sm" id="task-check-add">添加</button></div></div></div>';

    // ---- Jira 风格：附件 ----
    var attachRows = ex.attachments.map(function (a, i) {
      return '<div class="task-attach"><span class="task-attach-icon">📎</span>' +
        '<div class="task-attach-main"><b>' + escHTML(a.name) + '</b>' +
        '<span>' + escHTML(a.size) + ' · ' + escHTML(a.who) + ' · ' + escHTML(a.time) + '</span></div>' +
        '<button type="button" class="task-link-del" data-attach-del="' + i + '" title="移除附件">✕</button></div>';
    }).join('');
    var attachmentsCard = '<div class="card task-detail-card"><div class="card-head"><h3>附件</h3>' +
      '<span class="hint">' + ex.attachments.length + ' 个</span></div><div class="card-body">' +
      (attachRows || '<div class="hint">暂无附件</div>') +
      '<div class="task-inline-form"><button type="button" class="btn sm" id="task-attach-add">＋ 添加附件</button>' +
        '<span class="hint">mock：点击模拟上传</span></div></div></div>';

    // ---- Jira 风格：关联问题 ----
    var issueRows = ex.issues.map(function (it) {
      var meta = null;
      TASK_ISSUE_POOL.forEach(function (p) { if (p.id === it.id) meta = p; });
      return '<div class="task-link-row" style="cursor:default">' +
        '<span class="task-link-type">' + escHTML(it.type) + '</span>' +
        '<span class="t">' + escHTML(it.id) + ' ' + escHTML(meta ? meta.title : '') + '</span>' +
        '<button type="button" class="task-link-del" data-issue-del="' + escAttr(it.id) + '" title="移除关联">✕</button></div>';
    }).join('');
    var issueCandidates = TASK_ISSUE_POOL.filter(function (p) {
      return !ex.issues.some(function (it) { return it.id === p.id; });
    });
    var issueForm = issueCandidates.length
      ? '<div class="task-link-form"><select id="task-issue-select">' +
          issueCandidates.map(function (p) {
            return '<option value="' + p.id + '">' + p.id + ' ' + escHTML(p.title) + '</option>';
          }).join('') +
        '</select><select id="task-issue-type">' +
          TASK_LINK_TYPES.map(function (t) { return '<option>' + t + '</option>'; }).join('') +
        '</select><button class="btn sm" id="task-issue-add">添加关联</button></div>'
      : '<div class="hint" style="margin-top:8px">已关联全部问题</div>';
    var issuesCard = '<div class="card task-detail-card"><div class="card-head"><h3>关联问题</h3>' +
      '<span class="hint">' + ex.issues.length + ' 项</span></div>' +
      '<div class="card-body">' + (issueRows || '<div class="hint">暂无关联问题</div>') + issueForm + '</div></div>';

    // ---- Jira 风格：开发信息 ----
    var commitRows = ex.dev.commits.map(function (c) {
      var sp = c.indexOf(' ');
      return '<div class="task-dev-commit"><code>' + escHTML(sp > -1 ? c.slice(0, sp) : c) + '</code>' +
        '<span>' + escHTML(sp > -1 ? c.slice(sp + 1) : '') + '</span></div>';
    }).join('');
    var devCard = '<div class="card task-detail-card"><div class="card-head"><h3>开发信息</h3>' +
      '<span class="hint">代码库 · 企业级 CRM</span></div><div class="card-body">' +
      '<div class="task-dev-row"><span class="k">分支</span><code>' + escHTML(ex.dev.branch) + '</code></div>' +
      '<div class="task-dev-row"><span class="k">PR</span><span class="task-dev-link">' + escHTML(ex.dev.pr) + '</span></div>' +
      '<div class="task-dev-row"><span class="k">提交</span></div>' + commitRows +
      '</div></div>';

    // ---- Jira 风格：变更历史 ----
    var historyRows = ex.history.slice().reverse().map(function (h) {
      return '<li><span class="who">' + escHTML(h.who) + '</span> ' + escHTML(h.text) +
        '<span class="when">' + escHTML(h.time) + '</span></li>';
    }).join('');
    var historyCard = '<div class="card task-detail-card"><div class="card-head"><h3>变更历史</h3>' +
      '<span class="hint">' + ex.history.length + ' 条</span></div><div class="card-body">' +
      '<ul class="task-history">' + (historyRows || '<li class="hint">暂无记录</li>') + '</ul></div></div>';

    var descCard = '<div class="card task-detail-card"><div class="card-head"><h3>任务说明</h3></div>' +
      '<div class="card-body"><p class="task-detail-desc">' + task.desc + '</p>' +
      '<div class="task-detail-section"><h4>依赖</h4><p>' + task.deps + '</p></div>' +
      '<div class="task-detail-section"><h4>风险</h4><p>' + task.risks + '</p></div></div></div>';

    var acCard = '<div class="card task-detail-card"><div class="card-head"><h3>验收标准</h3>' +
      '<span class="hint">' + ex.ac.length + ' 项</span></div><div class="card-body">' +
      '<ul class="task-ac-list">' + ex.ac.map(function (a) { return '<li>✓ ' + a + '</li>'; }).join('') + '</ul>' +
      '<div class="task-detail-section"><h4>测试用例</h4><div class="task-test-tags">' +
      ex.tests.map(function (t) { return '<span class="tag task">' + t + '</span>'; }).join('') + '</div></div>' +
      '</div></div>';

    var flow = ['待办', 'AI 执行中', '待审核', '完成'];
    var fi = flow.indexOf(task.status);
    var timeline = '<div class="card task-detail-card"><div class="card-head"><h3>状态流转</h3></div>' +
      '<div class="card-body"><ul class="timeline compact">' + flow.map(function (s, i) {
        return '<li class="' + (i < fi ? 'done' : i === fi ? 'active' : '') + '"><span class="dot"></span>' +
          '<div class="t">' + s + '</div><div class="m">' + (i < fi ? '已完成' : i === fi ? '当前状态' : '待流转') + '</div></li>';
      }).join('') + '</ul></div></div>';

    var comments = '<div class="card task-detail-card"><div class="card-head"><h3>评论与活动</h3>' +
      '<span class="hint">' + ex.comments.length + ' 条</span></div><div class="card-body">' +
      (ex.comments.length ? ex.comments.map(function (c) {
        return '<div class="activity-row"><span class="who">' + escHTML(c.who) + '</span>' +
          '<span class="what">' + taskCommentHTML(c.text) + '</span><span class="when">' + escHTML(c.time) + '</span></div>';
      }).join('') : '<div class="hint">暂无评论</div>') +
      '<div class="chat-input" style="margin-top:12px"><input id="task-comment-input" placeholder="添加评论…（支持 @提及）">' +
      '<button class="btn sm primary" id="task-comment-send">发送</button></div>' +
      '</div></div>';

    root.innerHTML = '<div class="task-detail-wrap">' + back + head +
      '<div class="task-detail-grid"><div class="task-detail-left">' +
        meta + descCard + checklistCard + acCard + attachmentsCard + comments + historyCard +
      '</div><div class="task-detail-right">' + reqCard + planningCard + subtasksCard +
        linkCard + issuesCard + devCard + progress + timeline +
      '</div></div></div>';

    var linkAddBtn = document.getElementById('task-link-add');
    if (linkAddBtn) linkAddBtn.addEventListener('click', function () {
      var sel = document.getElementById('task-link-select');
      var typ = document.getElementById('task-link-type');
      if (sel && typ && addTaskLink(task.id, sel.value, typ.value)) {
        pushTaskHistory(ex, '添加了关联任务 ' + sel.value);
        renderTaskPage(task.id);
        showToast('已添加关联任务');
      }
    });
    root.querySelectorAll('[data-task-unlink]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var unlinked = getTaskById(btn.dataset.taskUnlink);
        removeTaskLink(task.id, btn.dataset.taskUnlink);
        pushTaskHistory(ex, '移除了关联任务 ' + (unlinked ? unlinked.id : btn.dataset.taskUnlink));
        renderTaskPage(task.id);
        showToast('已移除任务关联');
      });
    });

    var commentInput = document.getElementById('task-comment-input');
    function sendComment() {
      if (!commentInput || !commentInput.value.trim()) return;
      ex.comments.push({ who: '张明', time: '刚刚', text: commentInput.value.trim() });
      pushTaskHistory(ex, '发表了评论');
      commentInput.value = '';
      renderTaskPage(task.id);
      showToast('评论已添加');
    }
    var sendBtn = document.getElementById('task-comment-send');
    if (sendBtn) sendBtn.addEventListener('click', sendComment);
    if (commentInput) commentInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.isComposing) sendComment();
    });
    var transBtn = document.getElementById('task-detail-transition');
    if (transBtn) transBtn.addEventListener('click', function () {
      var nxt = { todo: 'doing', doing: 'review', review: 'done' }[task.statusKey];
      if (!nxt) { showToast('任务已完成'); return; }
      task.statusKey = nxt;
      task.status = { todo: '待办', doing: 'AI 执行中', review: '待审核', done: '完成' }[nxt];
      pushTaskHistory(ex, '将状态流转为「' + task.status + '」');
      renderTaskPage(task.id);
      showToast('任务已流转为「' + task.status + '」');
    });
    var commentBtn = document.getElementById('task-detail-comment');
    if (commentBtn) commentBtn.addEventListener('click', function () {
      if (commentInput) { commentInput.focus(); commentInput.scrollIntoView({ block: 'center' }); }
    });

    // ---- Jira 风格扩展交互 ----
    function bindEnter(inputId, fn) {
      var input = document.getElementById(inputId);
      if (input) input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); fn(); }
      });
    }

    var watchBtn = root.querySelector('[data-task-watch]');
    if (watchBtn) watchBtn.addEventListener('click', function () {
      var idx = ex.watchers.indexOf('张明');
      if (idx > -1) {
        ex.watchers.splice(idx, 1);
        pushTaskHistory(ex, '取消关注了任务');
      } else {
        ex.watchers.push('张明');
        pushTaskHistory(ex, '开始关注任务');
      }
      renderTaskPage(task.id);
    });

    var pointsSel = document.getElementById('task-story-points');
    if (pointsSel) pointsSel.addEventListener('change', function () {
      ex.storyPoints = Number(pointsSel.value) || 0;
      pushTaskHistory(ex, '将故事点改为 ' + (ex.storyPoints || '—'));
      renderTaskPage(task.id);
    });

    function addLabel() {
      var input = document.getElementById('task-label-input');
      var v = (input && input.value || '').trim();
      if (!v) return;
      if (ex.labels.indexOf(v) < 0) {
        ex.labels.push(v);
        pushTaskHistory(ex, '添加了标签「' + v + '」');
      }
      renderTaskPage(task.id);
    }
    var labelAddBtn = document.getElementById('task-label-add');
    if (labelAddBtn) labelAddBtn.addEventListener('click', addLabel);
    bindEnter('task-label-input', addLabel);
    root.querySelectorAll('[data-label-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var v = btn.dataset.labelDel;
        ex.labels = ex.labels.filter(function (l) { return l !== v; });
        pushTaskHistory(ex, '移除了标签「' + v + '」');
        renderTaskPage(task.id);
      });
    });

    function addSubtask() {
      var input = document.getElementById('task-subtask-input');
      var v = (input && input.value || '').trim();
      if (!v) return;
      ex.subtasks.push({ id: 's' + Date.now(), title: v, done: false, owner: '张明' });
      pushTaskHistory(ex, '添加了子任务「' + v + '」');
      renderTaskPage(task.id);
    }
    var subtaskAddBtn = document.getElementById('task-subtask-add');
    if (subtaskAddBtn) subtaskAddBtn.addEventListener('click', addSubtask);
    bindEnter('task-subtask-input', addSubtask);
    root.querySelectorAll('[data-subtask-toggle]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var s = null;
        ex.subtasks.forEach(function (x) { if (x.id === cb.dataset.subtaskToggle) s = x; });
        if (!s) return;
        s.done = cb.checked;
        pushTaskHistory(ex, (s.done ? '完成' : '重新打开') + '子任务「' + s.title + '」');
        renderTaskPage(task.id);
      });
    });

    function addCheck() {
      var input = document.getElementById('task-check-input');
      var v = (input && input.value || '').trim();
      if (!v) return;
      ex.checklist.push({ id: 'c' + Date.now(), text: v, done: false });
      pushTaskHistory(ex, '添加了检查项「' + v + '」');
      renderTaskPage(task.id);
    }
    var checkAddBtn = document.getElementById('task-check-add');
    if (checkAddBtn) checkAddBtn.addEventListener('click', addCheck);
    bindEnter('task-check-input', addCheck);
    root.querySelectorAll('[data-check-toggle]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var c = null;
        ex.checklist.forEach(function (x) { if (x.id === cb.dataset.checkToggle) c = x; });
        if (!c) return;
        c.done = cb.checked;
        pushTaskHistory(ex, (c.done ? '勾选' : '取消勾选') + '检查项「' + c.text + '」');
        renderTaskPage(task.id);
      });
    });

    var attachAddBtn = document.getElementById('task-attach-add');
    if (attachAddBtn) attachAddBtn.addEventListener('click', function () {
      var n = ex.attachments.length + 1;
      var name = '附件-' + n + '.png';
      ex.attachments.push({ name: name, size: '128 KB', who: '张明', time: '刚刚' });
      pushTaskHistory(ex, '上传了附件「' + name + '」');
      renderTaskPage(task.id);
      showToast('已模拟上传附件');
    });
    root.querySelectorAll('[data-attach-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var i = Number(btn.dataset.attachDel);
        var a = ex.attachments[i];
        if (!a) return;
        ex.attachments.splice(i, 1);
        pushTaskHistory(ex, '移除了附件「' + a.name + '」');
        renderTaskPage(task.id);
      });
    });

    function addWorklog() {
      var input = document.getElementById('task-worklog-input');
      var h = parseFloat(input && input.value);
      if (!h || h <= 0) { showToast('请输入有效工时'); return; }
      h = Math.round(h * 10) / 10;
      ex.spent = Math.round((ex.spent + h) * 10) / 10;
      ex.worklogs.push({ who: '张明', hours: h, time: '刚刚' });
      pushTaskHistory(ex, '登记了 ' + h + ' 人时');
      renderTaskPage(task.id);
      showToast('已登记 ' + h + ' 人时');
    }
    var worklogAddBtn = document.getElementById('task-worklog-add');
    if (worklogAddBtn) worklogAddBtn.addEventListener('click', addWorklog);
    bindEnter('task-worklog-input', addWorklog);

    function addIssue() {
      var sel = document.getElementById('task-issue-select');
      var typ = document.getElementById('task-issue-type');
      if (!sel || !typ) return;
      ex.issues.push({ id: sel.value, type: typ.value });
      pushTaskHistory(ex, '关联了问题 ' + sel.value + '（' + typ.value + '）');
      renderTaskPage(task.id);
      showToast('已添加关联问题');
    }
    var issueAddBtn = document.getElementById('task-issue-add');
    if (issueAddBtn) issueAddBtn.addEventListener('click', addIssue);
    root.querySelectorAll('[data-issue-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id2 = btn.dataset.issueDel;
        ex.issues = ex.issues.filter(function (it) { return it.id !== id2; });
        pushTaskHistory(ex, '移除了关联问题 ' + id2);
        renderTaskPage(task.id);
      });
    });
  }
  function stat(k, v) {
    return '<div><div class="k">' + k + '</div><div class="v">' + v + '</div></div>';
  }

  function taskExtra(id) {
    var d = TASK_EXTRA[id];
    if (!d) d = TASK_EXTRA[id] = {};
    if (d.hours == null) d.hours = 8;
    if (d.spent == null) d.spent = 0;
    if (d.start == null) d.start = '—';
    if (d.due == null) d.due = '—';
    if (!d.ac) d.ac = [];
    if (!d.tests) d.tests = [];
    if (!d.comments) d.comments = [];
    if (d.reporter == null) d.reporter = id === 'T-202' ? '李娜' : '张明';
    if (d.sprint == null) d.sprint = 'Sprint 12';
    if (d.version == null) d.version = 'v1.2';
    if (d.storyPoints == null) d.storyPoints = id === 'T-202' ? 5 : 3;
    if (!d.watchers) d.watchers = ['张明'];
    if (!d.labels) d.labels = id === 'T-202' ? ['前端', '导入'] : ['前端'];
    if (!d.components) d.components = id === 'T-202' ? ['客户导入'] : ['客户管理'];
    if (!d.subtasks) {
      d.subtasks = id === 'T-202' ? [
        { id: 's1', title: '字段映射配置与后端对齐', done: false, owner: '后端工程师 Agent' },
        { id: 's2', title: '失败行下载模板', done: true, owner: '前端工程师 Agent' },
        { id: 's3', title: '导入结果页展示', done: false, owner: '前端工程师 Agent' }
      ] : [
        { id: 's1', title: '补充接口 / 页面测试', done: true, owner: '测试工程师 Agent' }
      ];
    }
    if (!d.checklist) {
      d.checklist = [
        { id: 'c1', text: '完成自测并附关键路径截图', done: true },
        { id: 'c2', text: '补充接口 / 页面文档', done: false },
        { id: 'c3', text: '通过代码审查并合入主干', done: false }
      ];
    }
    if (!d.attachments) {
      d.attachments = id === 'T-202' ? [
        { name: '导入模板示例.xlsx', size: '24 KB', who: '李娜', time: '昨天' },
        { name: '错误行定位截图.png', size: '186 KB', who: '张明', time: '今天 10:02' }
      ] : [];
    }
    if (!d.issues) d.issues = id === 'T-202' ? [{ id: 'BUG-31', type: '阻塞' }] : [];
    if (!d.worklogs) {
      d.worklogs = d.spent > 0 ? [{ who: '张明', hours: d.spent, time: '昨天 18:00' }] : [];
    }
    if (!d.history) {
      d.history = [
        { who: '张明', text: '创建了任务', time: '12/05 09:12' },
        { who: '李娜', text: '设置了负责人与优先级', time: '12/05 09:30' }
      ];
    }
    if (!d.dev) {
      d.dev = id === 'T-202' ? {
        branch: 'feature/T-202-import-map',
        pr: 'PR !231 · 客户导入模板校验',
        commits: ['a1b2c3d 初始化导入页结构', 'e4f5g6h 接入字段映射与校验']
      } : {
        branch: 'feature/' + id.toLowerCase() + '-work',
        pr: 'PR !23' + id.slice(-1) + ' · ' + id + ' 实现',
        commits: ['a1b2c3d 初始化任务页面结构', 'e4f5g6h 接入任务接口与交互']
      };
    }
    return d;
  }

  function pushTaskHistory(ex, text) {
    if (!ex.history) ex.history = [];
    ex.history.push({ who: '张明', text: text, time: '刚刚' });
  }

  function taskCommentHTML(text) {
    return escHTML(text).replace(/@([\w一-龥]+)/g, '<b class="task-mention">@$1</b>');
  }

  // ===== Bug 工单详情独立页 =====
  var BUGS = [
    {
      id: 'BUG-221', title: '权限隔离查询返回空结果', p: 'P1', status: '待修复', pill: 'bad',
      module: '权限模块', owner: '后端工程师 Agent', reporter: '测试工程师 Agent',
      created: '今天 10:24', updated: '今天 10:24', env: 'pre-release · main · 12/09 构建',
      desc: '权限隔离上线后，非管理员账号查询本部门客户返回空结果，权限过滤条件被重复拼接。',
      steps: ['使用销售一组账号登录（非管理员）', '进入「客户列表」执行默认查询', '接口返回 200，但 data 为空数组'],
      expected: '返回本部门及下级部门客户，跨部门数据不可见。',
      actual: '本部门客户同样返回空结果，SQL 中 department_id 条件重复拼接。',
      caseName: '权限隔离查询返回空结果', caseMeta: '权限模块 · 近 7 天失败 3 次',
      req: 'R-105', task: 'T-203',
      ai: '定位到权限过滤 SQL 中 department_id 条件被拼接两次，第二次使用未初始化的上级部门 ID；建议在 service 层统一构建过滤条件，并补充部门层级回归用例。',
      history: [
        ['测试工程师 Agent', '创建了 Bug 工单并关联失败用例', '今天 10:24'],
        ['张明', '指派给后端工程师 Agent', '今天 10:31'],
        ['后端工程师 Agent', '开始排查权限过滤条件', '今天 10:40']
      ]
    },
    {
      id: 'BUG-220', title: '客户列表分页排序错误', p: 'P2', status: '处理中', pill: 'warn',
      module: '用户模块', owner: '测试工程师 Agent', reporter: '张明',
      created: '今天 09:41', updated: '今天 09:41', env: 'test · feat/customer',
      desc: '客户列表切换分页后排序条件被重置，跨页数据顺序不一致。',
      steps: ['客户列表按「最近跟进」排序', '切换到第 2 页', '观察排序字段恢复为默认'],
      expected: '翻页保持当前排序条件。',
      actual: '分页请求未携带 sort 参数，服务端回退默认排序。',
      caseName: '客户分页排序断言失败', caseMeta: '用户模块 · 近 7 天失败 2 次',
      req: 'R-101', task: 'T-206',
      ai: '分页请求构造时遗漏 sort 参数；建议将排序状态写入路由 query，并在列表初始化时恢复。',
      history: [
        ['测试工程师 Agent', '创建了 Bug 工单', '今天 09:41'],
        ['张明', '确认问题并加入当前迭代', '今天 09:52']
      ]
    },
    {
      id: 'BUG-219', title: '支付回调验签偶发超时', p: 'P2', status: '待确认', pill: 'warn',
      module: '支付模块', owner: '后端工程师 Agent', reporter: '测试工程师 Agent',
      created: '昨天 17:58', updated: '昨天 18:12', env: 'pre-release · 支付服务',
      desc: '支付回调验签在高峰期偶发超时，触发重试后仍可能失败。',
      steps: ['模拟 200 QPS 支付回调', '验签耗时超过 3s', '网关超时并触发回调重试'],
      expected: '验签在 500ms 内完成，超时可降级并记录告警。',
      actual: '验签串行执行且未缓存公钥，峰值下大量超时。',
      caseName: '支付回调验签超时', caseMeta: '支付模块 · 近 7 天失败 1 次',
      req: '', task: '',
      ai: '公钥读取放在每次请求内，建议启动时加载缓存，验签异步并行并增加超时降级。',
      history: [
        ['测试工程师 Agent', '创建了 Bug 工单', '昨天 17:58'],
        ['后端工程师 Agent', '提交修复 PR，等待测试确认', '昨天 18:12']
      ]
    },
    {
      id: 'BUG-218', title: '订单状态回调重复触发', p: 'P3', status: '已修复', pill: 'ok',
      module: '订单模块', owner: '前端工程师 Agent', reporter: '测试工程师 Agent',
      created: '昨天 14:20', updated: '昨天 15:30', env: 'test · feat/order',
      desc: '订单状态回调重复触发，状态时间线出现重复记录。',
      steps: ['创建订单并完成支付', '支付平台重复推送同一回调', '订单时间线出现两条相同状态记录'],
      expected: '同一回调仅处理一次，时间线记录唯一。',
      actual: '回调缺少幂等键校验，重复消费产生重复记录。',
      caseName: '订单状态回调重复触发', caseMeta: '订单模块 · 近 7 天失败 1 次',
      req: 'R-102', task: 'T-201',
      ai: '回调缺少幂等键校验；已增加 message_id 去重表并通过回归测试。',
      history: [
        ['测试工程师 Agent', '创建了 Bug 工单', '昨天 14:20'],
        ['前端工程师 Agent', '提交修复并关联 PR', '昨天 15:10'],
        ['张明', '回归通过，标记为已修复', '昨天 15:30']
      ]
    },
    {
      id: 'BUG-212', title: '客户导入字段映射丢失', p: 'P2', status: '已关闭', pill: '',
      module: '用户模块', owner: '数据工程师 Agent', reporter: '李娜',
      created: '11/29', updated: '12/01', env: 'test · feat/import',
      desc: '客户导入时自定义字段映射偶发丢失，导入后对应字段为空。',
      steps: ['上传包含自定义字段的 xlsx', '完成字段映射并开始导入', '导入结果中自定义字段为空'],
      expected: '导入结果保留自定义字段映射值。',
      actual: '映射配置在导入流程中被覆盖，字段值未写入。',
      caseName: '客户导入字段映射丢失', caseMeta: '用户模块 · 11/29 版本回归',
      req: 'R-104', task: 'T-202',
      ai: '映射配置使用浅拷贝，后续步骤覆盖字段；已改为深拷贝并补充单测，问题关闭。',
      history: [
        ['李娜', '创建了 Bug 工单', '11/29'],
        ['数据工程师 Agent', '修复并补充映射单测', '11/30'],
        ['张明', '验证通过，关闭工单', '12/01']
      ]
    }
  ];

  function renderBugTable() {
    var tbody = document.getElementById('bug-tbody');
    if (!tbody) return;
    var count = document.getElementById('bug-count');
    if (count) count.textContent = '共 ' + BUGS.length + ' 个 · 点击行或「查看详情」';
    tbody.innerHTML = BUGS.map(function (b) {
      var task = b.task ? getTaskById(b.task) : null;
      return '<tr data-bug-open="' + b.id + '">' +
        '<td>' + b.id + '</td>' +
        '<td><div class="proj-name">' + b.title + '</div></td>' +
        '<td><span class="prio ' + b.p.toLowerCase() + '">' + b.p + '</span></td>' +
        '<td>' + b.module + '</td>' +
        '<td>' + b.owner + '</td>' +
        '<td><span class="pill ' + b.pill + '"><i></i>' + b.status + '</span></td>' +
        '<td>' + b.updated + '</td>' +
        '<td>' + (task ? '<button class="task-inline-link" data-task-open="' + task.id + '">' + task.id + '</button>' : '—') + '</td>' +
        '<td><div style="display:flex;gap:6px"><button class="btn sm" data-bug-assign="' + b.id + '">指定任务</button><button class="btn sm" data-bug-open="' + b.id + '">查看详情</button>' +
          '<a class="btn sm" data-edit-link href="edit.html#/edit/bug/' + b.id + '" target="_blank" rel="noopener" title="编辑 Bug">编辑</a></div></td>' +
        '</tr>';
    }).join('');
  }

  function renderBugPage(id) {
    var root = document.getElementById('bug-page');
    if (!root) return;
    var bug = null;
    BUGS.forEach(function (b) { if (b.id === id) bug = b; });
    var back = '<div class="task-detail-back"><a href="#/project/1/bugs">← 返回 Bug 工单</a></div>';
    if (!bug) {
      root.innerHTML = '<div class="task-detail-wrap">' + back + '<div class="hint">未找到该 Bug 工单</div></div>';
      return;
    }

    var head = '<div class="task-detail-head">' +
      '<div class="task-detail-main">' +
        '<div class="task-detail-top"><span class="rid">' + bug.id + '</span>' +
          '<span class="pill ' + bug.pill + '"><i></i>' + bug.status + '</span>' +
          '<span class="prio ' + bug.p.toLowerCase() + '">' + bug.p + '</span></div>' +
        '<h1 id="bug-detail-title">' + bug.title + '</h1>' +
        '<div class="task-detail-sub">企业级 CRM 重构 · ' + bug.module + ' · 更新于 ' + bug.updated + '</div>' +
      '</div>' +
      '<div class="task-detail-actions">' +
        '<button class="btn" data-bug-assign="' + bug.id + '">指定任务</button>' +
        '<button class="btn primary" data-toast="低保真原型：已模拟标记为已修复">标记已修复</button>' +
      '</div></div>';

    var meta = '<div class="task-detail-meta">' +
      stat('负责人', bug.owner) + stat('报告人', bug.reporter) +
      stat('创建时间', bug.created) + stat('所属模块', bug.module) +
      stat('优先级', bug.p) + stat('状态', bug.status) + '</div>';

    var steps = bug.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('');
    var descCard = '<div class="card task-detail-card"><div class="card-head"><h3>缺陷说明</h3></div>' +
      '<div class="card-body">' +
        '<p class="task-detail-desc">' + bug.desc + '</p>' +
        '<div class="task-detail-section"><h4>复现步骤</h4><ol class="bug-steps">' + steps + '</ol></div>' +
        '<div class="task-detail-section"><h4>预期结果</h4><p>' + bug.expected + '</p></div>' +
        '<div class="task-detail-section"><h4>实际结果</h4><p>' + bug.actual + '</p></div>' +
        '<div class="task-detail-section"><h4>环境</h4><p>' + bug.env + '</p></div>' +
      '</div></div>';

    var flow = ['待修复', '处理中', '待确认', '已修复', '已关闭'];
    var fi = flow.indexOf(bug.status);
    var timeline = '<div class="card task-detail-card"><div class="card-head"><h3>状态流转</h3></div>' +
      '<div class="card-body"><ul class="timeline compact">' + flow.map(function (s, i) {
        return '<li class="' + (i < fi ? 'done' : i === fi ? 'active' : '') + '"><span class="dot"></span>' +
          '<div class="t">' + s + '</div><div class="m">' +
          (i < fi ? '已完成' : i === fi ? '当前状态' : '待流转') + '</div></li>';
      }).join('') + '</ul></div></div>';

    var relReq = bug.req
      ? '<a class="btn sm" href="requirements.html#/requirements/' + bug.req + '">' + bug.req + '</a>'
      : '<span class="hint">—</span>';
    var relTask = bug.task
      ? '<button class="task-inline-link" data-task-open="' + bug.task + '">' + bug.task + '</button>'
      : '<span class="hint">—</span>';
    var related = '<div class="card task-detail-card"><div class="card-head"><h3>关联信息</h3></div>' +
      '<div class="card-body">' +
        '<div class="task-dev-row"><span class="k">关联需求</span>' + relReq + '</div>' +
        '<div class="task-dev-row"><span class="k">关联任务</span>' + relTask + '</div>' +
        '<div class="task-dev-row"><span class="k">失败用例</span><span>' + bug.caseName + '</span></div>' +
        '<div class="task-dev-row"><span class="k">用例来源</span><span class="hint">' + bug.caseMeta + '</span></div>' +
      '</div></div>';

    var aiCard = '<div class="card task-detail-card"><div class="card-head"><h3>✦ AI 修复建议</h3></div>' +
      '<div class="card-body"><p class="task-detail-desc">' + bug.ai + '</p></div></div>';

    var history = bug.history.map(function (h) {
      return '<li><span class="who">' + h[0] + '</span> ' + h[1] + '<span class="when">' + h[2] + '</span></li>';
    }).join('');
    var historyCard = '<div class="card task-detail-card"><div class="card-head"><h3>变更历史</h3>' +
      '<span class="hint">' + bug.history.length + ' 条</span></div><div class="card-body">' +
      '<ul class="task-history">' + history + '</ul></div></div>';

    root.innerHTML = '<div class="task-detail-wrap">' + back + head +
      '<div class="task-detail-grid"><div class="task-detail-left">' + meta + descCard + timeline +
      '</div><div class="task-detail-right">' + related + aiCard + historyCard + '</div></div></div>';
  }

  // ===== 新建需求 / 任务 / Bug：独立创建页（Jira 风格） =====
  var CREATE_TYPES = {
    requirement: { label: '需求', prefix: 'R-', next: 'R-109', list: '#/project/1/requirements', back: '返回需求列表', state: '创建后进入待澄清' },
    task: { label: '任务', prefix: 'T-', next: 'T-121', list: '#/project/1/tasks', back: '返回任务看板', state: '创建后进入待办' },
    bug: { label: 'Bug 工单', prefix: 'BUG-', next: 'BUG-222', list: '#/project/1/bugs', back: '返回 Bug 工单', state: '创建后进入待修复' }
  };

  function openCreateRoute(type) {
    type = CREATE_TYPES[type] ? type : 'requirement';
    var hash = '#/create/' + type;
    if (window.PROTOTYPE_SPLIT && currentSplitFile !== 'project.html') {
      location.href = 'project.html' + hash;
      return;
    }
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  function renderCreatePage(type) {
    var root = document.getElementById('create-page');
    if (!root) return;
    type = CREATE_TYPES[type] ? type : 'requirement';
    var cfg = CREATE_TYPES[type];
    var projectOptions = ['企业级 CRM 重构', '智能客服工单系统', '移动端电商小程序', '数据中台报表'];
    var ownerOptions = ['张明', '李娜', '陈涛', '周敏', '王磊', 'AI Agent'];
    var reqOptions = ['R-101 客户列表支持自定义列', 'R-102 商机阶段自动流转', 'R-103 合同到期提醒', 'R-104 客户导入 Excel 映射', 'R-105 权限按部门隔离', 'R-106 移动端客户详情页', 'R-107 客户合并去重规则', 'R-108 数据导出字段级权限'];
    var taskOptions = ['T-201 商机阶段自动流转 API', 'T-202 客户导入 Excel 模板校验', 'T-203 权限按部门隔离方案', 'T-204 用户模块 REST API', 'T-205 登录页 UI 组件', 'T-206 客户列表自定义列'];

    var extra = '';
    if (type === 'requirement') {
      extra =
        '<label class="create-field"><span>需求来源</span><select class="select" id="create-source">' +
          ['客户反馈', '内部提出', '需求评审', '运营提出'].map(function (x) { return '<option>' + x + '</option>'; }).join('') +
        '</select></label>' +
        '<label class="create-field"><span>验收标准</span><textarea class="create-textarea" id="create-ac" placeholder="每条验收标准一行，确认后可由 AI 生成测试用例"></textarea></label>';
    } else if (type === 'task') {
      extra =
        '<label class="create-field"><span>关联需求</span><select class="select" id="create-req">' +
          reqOptions.map(function (x) { return '<option>' + x + '</option>'; }).join('') +
        '</select></label>' +
        '<label class="create-field"><span>预估工时（人时）</span><input class="input" id="create-hours" type="number" min="0.5" step="0.5" value="8"></label>';
    } else {
      extra =
        '<label class="create-field"><span>所属模块</span><select class="select" id="create-module">' +
          ['用户模块', '权限模块', '订单模块', '支付模块', '客户导入'].map(function (x) { return '<option>' + x + '</option>'; }).join('') +
        '</select></label>' +
        '<label class="create-field"><span>复现步骤</span><textarea class="create-textarea" id="create-steps" placeholder="1. 进入页面…&#10;2. 执行操作…&#10;3. 观察到…"></textarea></label>' +
        '<label class="create-field"><span>预期结果</span><input class="input" id="create-expected" placeholder="期望的正确表现"></label>' +
        '<label class="create-field"><span>实际结果</span><input class="input" id="create-actual" placeholder="当前实际表现"></label>' +
        '<label class="create-field"><span>关联任务</span><select class="select" id="create-task">' +
          taskOptions.map(function (x) { return '<option>' + x + '</option>'; }).join('') +
        '</select></label>';
    }

    root.innerHTML =
      '<div class="create-wrap">' +
        '<div class="create-head">' +
          '<div class="task-detail-back"><a href="' + cfg.list + '">← ' + cfg.back + '</a></div>' +
          '<h1 id="create-title-head">新建' + cfg.label + '</h1>' +
          '<p class="sub">企业级 CRM 重构 · ' + cfg.state + '</p>' +
        '</div>' +
        '<div class="create-grid">' +
          '<div class="card"><div class="card-body create-main">' +
            '<label class="create-field"><span>标题 <b class="req-star">*</b></span>' +
              '<input class="input" id="create-title" placeholder="简明描述要交付的内容" autofocus></label>' +
            '<label class="create-field"><span>描述</span>' +
              '<textarea class="create-textarea" id="create-desc" placeholder="补充背景、目标与约束，便于 AI 澄清与拆解"></textarea></label>' +
            extra +
          '</div></div>' +
          '<div class="card"><div class="card-body create-side">' +
            '<label class="create-field"><span>项目</span><select class="select" id="create-project">' +
              projectOptions.map(function (x) { return '<option>' + x + '</option>'; }).join('') +
            '</select></label>' +
            '<label class="create-field"><span>类型</span><select class="select" id="create-type">' +
              ['requirement', 'task', 'bug'].map(function (k) {
                return '<option value="' + k + '"' + (k === type ? ' selected' : '') + '>' + CREATE_TYPES[k].label + '</option>';
              }).join('') +
            '</select></label>' +
            '<label class="create-field"><span>优先级</span><select class="select" id="create-priority">' +
              ['P0', 'P1', 'P2', 'P3'].map(function (x) { return '<option' + (x === 'P2' ? ' selected' : '') + '>' + x + '</option>'; }).join('') +
            '</select></label>' +
            '<label class="create-field"><span>负责人</span><select class="select" id="create-owner">' +
              ownerOptions.map(function (x) { return '<option>' + x + '</option>'; }).join('') +
            '</select></label>' +
            '<label class="create-field"><span>截止时间</span><input class="input" id="create-due" type="date"></label>' +
            '<label class="create-field"><span>标签</span><input class="input" id="create-labels" placeholder="多个标签用逗号分隔"></label>' +
          '</div></div>' +
        '</div>' +
        '<div class="create-actions">' +
          '<button class="btn" id="create-cancel">取消</button>' +
          '<button class="btn primary" id="create-submit">创建' + cfg.label + '</button>' +
        '</div>' +
      '</div>';

    document.getElementById('create-cancel').addEventListener('click', function () {
      location.hash = cfg.list;
    });
    document.getElementById('create-type').addEventListener('change', function () {
      openCreateRoute(this.value);
    });
    document.getElementById('create-submit').addEventListener('click', function () {
      var titleEl = document.getElementById('create-title');
      var title = titleEl.value.trim();
      if (!title) {
        showToast('请先填写标题');
        titleEl.focus();
        return;
      }
      root.innerHTML =
        '<div class="card create-success">' +
          '<div class="create-success-icon">✓</div>' +
          '<h2>' + cfg.label + '已创建</h2>' +
          '<p><b>' + cfg.next + '</b> · ' + escHTML(title) + '</p>' +
          '<p class="hint">' + cfg.state + '，可在列表或详情页继续处理。</p>' +
          '<div class="create-success-actions">' +
            '<button class="btn" id="create-again">继续新建</button>' +
            '<a class="btn primary" href="' + cfg.list + '">' + cfg.back + '</a>' +
          '</div>' +
        '</div>';
      document.getElementById('create-again').addEventListener('click', function () {
        renderCreatePage(type);
      });
    });
  }

  var DEV_TASKS = [
    {
      id: 'T-201', title: '商机阶段自动流转 API', req: 'R-102', status: 'AI 执行中', statusKey: 'doing',
      priority: 'P0', owner: '后端工程师 Agent', progress: 70, recent: '5 分钟前',
      desc: '实现商机阶段自动流转接口，包含状态机校验、阶段变更通知和审计记录。',
      deps: '商机详情 API（已完成）、阶段配置表（字段待冻结）、消息通知服务（预发不稳定）',
      acceptance: '阶段按配置规则自动流转并记录时间与操作人；非法流转返回 409 和可读原因；流转记录写入审计日志。',
      risks: '阶段配置表字段尚未冻结，可能返工；通知服务在预发环境不稳定，联调可能阻塞。',
      prompts: ['这个任务依赖哪些接口？', '验收标准是什么？', '帮我拆一下测试点', '有哪些风险？']
    },
    {
      id: 'T-202', title: '客户导入 Excel 模板校验', req: 'R-104', status: '待办', statusKey: 'todo',
      priority: 'P1', owner: '前端工程师 Agent', progress: 0, recent: '12 分钟前',
      desc: '实现 Excel 上传后的字段映射、模板校验和错误行反馈。',
      deps: '文件上传组件、客户导入 API、字段映射配置。',
      acceptance: '支持 xlsx 上传和自动字段匹配；必填、手机号、重复客户校验通过后才允许导入；失败行可下载并二次导入。',
      risks: '字段映射配置尚未与后端对齐，接口字段可能变更。',
      prompts: ['这个任务依赖哪些接口？', '验收标准是什么？', '帮我拆一下测试点', '有哪些风险？']
    },
    {
      id: 'T-203', title: '权限按部门隔离方案', req: 'R-105', status: '待办', statusKey: 'todo',
      priority: 'P1', owner: '张明', progress: 0, recent: '18 分钟前',
      desc: '设计并落地客户数据的部门隔离规则，包含跨部门共享审批和敏感字段脱敏。',
      deps: '组织架构服务、客户查询 API、审批流。',
      acceptance: '成员只能查看本部门及下级部门客户；跨部门共享需审批；敏感字段对非本部门脱敏。',
      risks: '组织架构层级尚未最终确认，跨部门共享的审批人需要产品确认。',
      prompts: ['这个任务依赖哪些接口？', '验收标准是什么？', '帮我拆一下测试点', '有哪些风险？']
    },
    {
      id: 'T-204', title: '用户模块 REST API', req: 'R-102', status: '待审核', statusKey: 'review',
      priority: 'P0', owner: '后端工程师 Agent', progress: 100, recent: '24 分钟前',
      desc: '用户模块 REST API 已完成，等待负责人审核代码和接口文档。',
      deps: '用户模型、鉴权中间件、审计日志。',
      acceptance: '接口通过单元测试与契约测试；鉴权失败返回 401/403；关键操作写入审计日志。',
      risks: '权限中间件有 3 个测试用例失败，可能影响合并。',
      prompts: ['这个任务依赖哪些接口？', '验收标准是什么？', '帮我拆一下测试点', '有哪些风险？']
    },
    {
      id: 'T-205', title: '登录页 UI 组件', req: 'R-101', status: '待审核', statusKey: 'review',
      priority: 'P1', owner: '前端工程师 Agent', progress: 100, recent: '32 分钟前',
      desc: '登录页 UI 组件与交互已完成，等待 UI 审核。',
      deps: '设计规范 v3、表单校验组件、登录 API。',
      acceptance: '与设计稿一致；支持账号密码与企微登录；错误提示和加载态完整。',
      risks: '移动端适配尚未验证，需补充宽度 375 的截图。',
      prompts: ['这个任务依赖哪些接口？', '验收标准是什么？', '帮我拆一下测试点', '有哪些风险？']
    },
    {
      id: 'T-206', title: '客户列表自定义列', req: 'R-101', status: 'AI 执行中', statusKey: 'doing',
      priority: 'P1', owner: '前端工程师 Agent', progress: 45, recent: '18 分钟前',
      desc: '实现客户列表自定义展示列、列宽调整与个人视图保存。',
      deps: '客户列表 API、视图配置服务、表格组件。',
      acceptance: '用户可勾选展示列并保存到个人视图；列配置最多 20 列；管理员可共享视图给角色。',
      risks: '视图配置的存储结构尚未与后端对齐。',
      prompts: ['这个任务依赖哪些接口？', '验收标准是什么？', '帮我拆一下测试点', '有哪些风险？']
    },
    {
      id: 'T-207', title: '客户详情页接口', req: 'R-101', status: '完成', statusKey: 'done',
      priority: 'P1', owner: '后端工程师 Agent', progress: 100, recent: '1 小时前',
      desc: '客户详情聚合接口，返回基础信息、联系记录、商机与合同数据。',
      deps: '客户模型、权限隔离中间件、缓存服务。',
      acceptance: '客户详情接口返回 360° 数据；权限隔离生效；响应时间 < 500ms。',
      risks: '聚合查询在数据量大时可能变慢。',
      prompts: ['这个任务依赖哪些接口？', '验收标准是什么？', '帮我拆一下测试点', '有哪些风险？']
    },
    {
      id: 'T-208', title: '合同列表页', req: 'R-103', status: '完成', statusKey: 'done',
      priority: 'P2', owner: '前端工程师 Agent', progress: 100, recent: '2 小时前',
      desc: '合同列表的筛选、排序、到期状态与导出能力。',
      deps: '合同 API、导出服务、日期组件。',
      acceptance: '合同列表支持筛选与排序；到期状态展示正确；支持导出 Excel。',
      risks: '到期状态的计算口径需与财务确认。',
      prompts: ['这个任务依赖哪些接口？', '验收标准是什么？', '帮我拆一下测试点', '有哪些风险？']
    },
    {
      id: 'T-209', title: '登录鉴权测试', req: 'R-101', status: '完成', statusKey: 'done',
      priority: 'P1', owner: '测试工程师 Agent', progress: 100, recent: '昨天',
      desc: '登录与鉴权链路的自动化测试，覆盖正常与异常场景。',
      deps: '登录 API、测试账号、CI 流水线。',
      acceptance: '登录鉴权覆盖主要场景；异常场景有断言；CI 中自动执行。',
      risks: '测试账号的验证码策略可能影响自动化执行。',
      prompts: ['这个任务依赖哪些接口？', '验收标准是什么？', '帮我拆一下测试点', '有哪些风险？']
    },
    {
      id: 'T-210', title: '权限模型设计', req: 'R-105', status: '完成', statusKey: 'done',
      priority: 'P1', owner: '架构师 Agent', progress: 100, recent: '昨天',
      desc: '权限模型与部门隔离的架构设计，输出数据权限边界和接口约定。',
      deps: '组织架构服务、客户数据模型、审批流。',
      acceptance: '输出权限模型图；明确部门隔离与跨部门共享规则；评审通过。',
      risks: '组织架构层级未最终确认，模型可能需要调整。',
      prompts: ['这个任务依赖哪些接口？', '验收标准是什么？', '帮我拆一下测试点', '有哪些风险？']
    },
    {
      id: 'T-211', title: '代码审查 PR !231 登录页组件', req: 'R-101', status: 'AI 执行中', statusKey: 'doing',
      priority: 'P1', owner: '代码审查员 Agent', progress: 60, recent: '40 分钟前',
      desc: '审查登录页组件的代码规范、安全性与可维护性，输出审查意见。',
      deps: '登录页 UI 组件、代码规范、安全扫描规则。',
      acceptance: '完成 diff 审查；无高危安全问题；审查意见可执行并已回复。',
      risks: '移动端适配问题可能在审查后暴露。',
      prompts: ['这个任务依赖哪些接口？', '验收标准是什么？', '帮我拆一下测试点', '有哪些风险？']
    }
  ];

  // ===== 项目内新建 / 指定任务 =====
  var LS_CUSTOM_TASKS = 'crm.customTasks.v1';
  var LS_CUSTOM_REQS = 'crm.customReqs.v1';
  var LS_CUSTOM_BUGS = 'crm.customBugs.v1';
  var WORK_OWNERS = [
    '张明', '李娜', '王磊', '陈涛', '周敏', '赵磊', '孙悦', '吴桐', '郑楠',
    '顾言', '林晓', '何静', '罗成', '苏蔓', '方舟',
    '后端工程师 Agent', '前端工程师 Agent', '测试工程师 Agent',
    '代码审查员 Agent', '需求分析师 Agent', '架构师 Agent',
    '安全审计 Agent', '文档生成 Agent'
  ];
  var workMode = 'task-create';
  var workCtx = {};

  function workOwnerOptions(current) {
    return WORK_OWNERS.map(function (o) {
      return '<option' + (o === current ? ' selected' : '') + '>' + o + '</option>';
    }).join('');
  }

  function workPriorityOptions(current) {
    return ['P0', 'P1', 'P2', 'P3'].map(function (p) {
      return '<option' + (p === current ? ' selected' : '') + '>' + p + '</option>';
    }).join('');
  }

  function workField(label, input) {
    return '<label>' + label + input + '</label>';
  }

  function openWorkDrawer(mode, ctx) {
    workMode = mode || 'task-create';
    workCtx = ctx || {};
    var titleEl = document.getElementById('work-item-title');
    var subEl = document.getElementById('work-item-sub');
    var hintEl = document.getElementById('work-item-hint');
    var saveEl = document.getElementById('work-item-save');
    var box = document.getElementById('work-item-body');
    var drawer = document.getElementById('work-item-drawer');
    if (!box || !drawer) return;

    var title = '新建任务', sub = '创建后同步到任务看板与任务详情', save = '创建任务', hint = '';
    var html = '';

    if (workMode === 'task-create') {
      html = '<div class="agent-config-form">' +
        workField('任务标题', '<input id="wk-title" placeholder="例如：客户列表导出权限校验">') +
        workField('负责人', '<select id="wk-owner">' + workOwnerOptions('张明') + '</select>') +
        workField('优先级', '<select id="wk-priority">' + workPriorityOptions('P1') + '</select>') +
        workField('关联需求', '<select id="wk-req"><option value="">不关联</option>' +
          REQS.map(function (r) { return '<option value="' + r.id + '">' + r.id + ' ' + r.title + '</option>'; }).join('') + '</select>') +
        workField('初始状态', '<select id="wk-status"><option value="todo">待办</option><option value="doing">AI 执行中</option></select>') +
        '<label style="grid-column:1/-1">任务说明<textarea id="wk-desc" placeholder="补充任务目标、依赖与验收标准"></textarea></label>' +
        '</div>';
      hint = '任务会出现在看板「待办」列';
    } else if (workMode === 'req-create') {
      title = '新建需求'; sub = '创建后进入项目需求列表'; save = '创建需求';
      html = '<div class="agent-config-form">' +
        workField('需求标题', '<input id="wk-title" placeholder="例如：客户列表支持批量导出">') +
        workField('负责人', '<select id="wk-owner">' + workOwnerOptions('李娜') + '</select>') +
        workField('优先级', '<select id="wk-priority">' + workPriorityOptions('P1') + '</select>') +
        workField('验收时间', '<input id="wk-accept" placeholder="例如：待补充 / 12/20">') +
        '<label style="grid-column:1/-1">需求描述<textarea id="wk-desc" placeholder="描述目标用户、核心场景与验收标准"></textarea></label>' +
        '</div>';
      hint = '新需求默认状态为「待澄清」';
    } else if (workMode === 'bug-create') {
      title = '新建 Bug'; sub = '记录缺陷并指定处理人'; save = '创建 Bug';
      html = '<div class="agent-config-form">' +
        workField('Bug 标题', '<input id="wk-title" placeholder="例如：客户列表分页后排序丢失">') +
        workField('所属模块', '<input id="wk-module" placeholder="例如：用户模块">') +
        workField('优先级', '<select id="wk-priority">' + workPriorityOptions('P1') + '</select>') +
        workField('负责人', '<select id="wk-owner">' + workOwnerOptions('张明') + '</select>') +
        '<label style="grid-column:1/-1">缺陷说明<textarea id="wk-desc" placeholder="补充复现步骤、预期结果与实际结果"></textarea></label>' +
        '</div>';
      hint = '创建后进入 Bug 工单列表';
    } else if (workMode === 'req-assign') {
      var req = null;
      REQS.forEach(function (r) { if (r.id === workCtx.id) req = r; });
      if (!req) return;
      title = '指定任务'; sub = '为需求生成关联任务并指派负责人'; save = '创建并指派';
      html = '<div class="mem-perm-person"><span class="rid">' + req.id + '</span><div><b>' + req.title + '</b><span>' + req.status + ' · ' + req.p + ' · ' + req.owner + '</span></div></div>' +
        '<div class="agent-config-form">' +
        workField('任务标题', '<input id="wk-title" value="实现：' + req.title + '">') +
        workField('负责人', '<select id="wk-owner">' + workOwnerOptions('张明') + '</select>') +
        workField('优先级', '<select id="wk-priority">' + workPriorityOptions(req.p) + '</select>') +
        workField('初始状态', '<select id="wk-status"><option value="todo">待办</option><option value="doing">AI 执行中</option></select>') +
        '<label style="grid-column:1/-1">任务说明<textarea id="wk-desc" placeholder="补充实现范围与验收标准"></textarea></label>' +
        '</div>';
      hint = '任务会关联需求 ' + req.id;
    } else if (workMode === 'bug-assign') {
      var bug = null;
      BUGS.forEach(function (b) { if (b.id === workCtx.id) bug = b; });
      if (!bug) return;
      title = '指定任务'; sub = '为 Bug 生成修复任务并指派负责人'; save = '创建并指派';
      html = '<div class="mem-perm-person"><span class="rid">' + bug.id + '</span><div><b>' + bug.title + '</b><span>' + bug.module + ' · ' + bug.p + ' · ' + bug.status + '</span></div></div>' +
        '<div class="agent-config-form">' +
        workField('任务标题', '<input id="wk-title" value="修复：' + bug.title + '">') +
        workField('负责人', '<select id="wk-owner">' + workOwnerOptions(bug.owner) + '</select>') +
        workField('优先级', '<select id="wk-priority">' + workPriorityOptions(bug.p) + '</select>') +
        workField('初始状态', '<select id="wk-status"><option value="todo">待办</option><option value="doing">AI 执行中</option></select>') +
        '<label style="grid-column:1/-1">修复说明<textarea id="wk-desc" placeholder="补充修复范围与回归验证要求"></textarea></label>' +
        '</div>';
      hint = '任务会关联 Bug ' + bug.id;
    } else {
      var bt = window.projectTasksApi ? window.projectTasksApi.getTask(workCtx.id) : null;
      title = '指派任务'; sub = '修改任务负责人'; save = '保存指派';
      html = '<div class="mem-perm-person"><span class="rid">' + (workCtx.id || 'T-?') + '</span><div><b>' +
        (bt ? bt.title : '任务') + '</b><span>当前负责人：' + (bt ? bt.owner : '—') + '</span></div></div>' +
        '<div class="agent-config-form">' +
        workField('负责人', '<select id="wk-owner">' + workOwnerOptions(bt ? bt.owner : '张明') + '</select>') +
        '</div>';
      hint = '也可在任务详情中继续查看依赖与验收标准';
    }

    if (titleEl) titleEl.textContent = title;
    if (subEl) subEl.textContent = sub;
    if (saveEl) saveEl.textContent = save;
    if (hintEl) hintEl.textContent = hint;
    box.innerHTML = html;
    drawer.hidden = false;
  }

  function closeWorkDrawer() {
    var d = document.getElementById('work-item-drawer');
    if (d) d.hidden = true;
  }

  function nextCustomTaskId() {
    var max = 0;
    DEV_TASKS.forEach(function (t) {
      var n = parseInt(String(t.id).replace(/\D/g, ''), 10);
      if (n > max) max = n;
    });
    return 'T-' + (max + 1);
  }

  function persistCustomTask(task) {
    var list = lsGet(LS_CUSTOM_TASKS) || [];
    list.push(task);
    lsSet(LS_CUSTOM_TASKS, list);
  }

  function initCustomTasks() {
    var list = lsGet(LS_CUSTOM_TASKS) || [];
    list.forEach(function (t) {
      if (t && t.id && !getTaskById(t.id)) DEV_TASKS.push(t);
    });
  }

  function upsertLS(key, item) {
    var list = lsGet(key) || [];
    var found = false;
    list = list.map(function (x) {
      if (x.id === item.id) { found = true; return item; }
      return x;
    });
    if (!found) list.push(item);
    lsSet(key, list);
  }

  function poolReqFromProjectReq(req) {
    return {
      id: req.id, title: req.title, project: req.project || '企业级 CRM 重构',
      priority: req.p, status: req.status, owner: req.owner,
      source: req.source || '手动创建', ago: req.ago || 0,
      tasks: req.tasks || 0, ai: req.ai || 36,
      desc: req.desc || '', focus: req.focus || ''
    };
  }

  function initCustomProjectData() {
    (lsGet(LS_CUSTOM_REQS) || []).forEach(function (r) {
      var hit = null;
      REQS.forEach(function (x) { if (x.id === r.id) hit = x; });
      if (hit) { Object.keys(r).forEach(function (k) { hit[k] = r[k]; }); }
      else { REQS.push(r); }
      var pool = poolReqFromProjectReq(r);
      var phit = null;
      REQUIREMENTS.forEach(function (x) { if (x.id === pool.id) phit = x; });
      if (phit) { Object.keys(pool).forEach(function (k) { phit[k] = pool[k]; }); }
      else { REQUIREMENTS.unshift(pool); }
    });
    (lsGet(LS_CUSTOM_BUGS) || []).forEach(function (b) {
      var hit = null;
      BUGS.forEach(function (x) { if (x.id === b.id) hit = x; });
      if (hit) { Object.keys(b).forEach(function (k) { hit[k] = b[k]; }); }
      else { BUGS.unshift(b); }
    });
  }

  function createProjectTask(opts) {
    var statusKey = opts.statusKey || 'todo';
    var statusMap = { todo: '待办', doing: 'AI 执行中', review: '待审核', done: '完成' };
    var task = {
      id: nextCustomTaskId(),
      title: opts.title,
      req: opts.req || '',
      status: statusMap[statusKey] || '待办',
      statusKey: statusKey,
      priority: opts.priority || 'P1',
      owner: opts.owner || '张明',
      progress: 0,
      recent: '刚刚',
      desc: opts.desc || '新建任务，待补充任务说明。',
      deps: '待补充',
      acceptance: '待补充',
      risks: '—',
      prompts: ['这个任务依赖哪些接口？', '验收标准是什么？', '帮我拆一下测试点', '有哪些风险？']
    };
    DEV_TASKS.push(task);
    persistCustomTask(task);
    if (window.projectTasksApi) {
      window.projectTasksApi.addTask({
        id: task.id, title: task.title, p: task.priority, owner: task.owner,
        reqId: task.req || '—', status: statusKey, hasDetail: true, tag: '刚刚'
      });
    }
    return task;
  }

  function createProjectRequirement(opts) {
    var max = 0;
    REQS.forEach(function (r) {
      var n = parseInt(String(r.id).replace(/\D/g, ''), 10);
      if (n > max) max = n;
    });
    var req = {
      id: 'R-' + (max + 1),
      title: opts.title,
      p: opts.priority || 'P1',
      status: '待澄清',
      statusKey: 'clarify',
      owner: opts.owner || '李娜',
      accept: opts.accept || '待补充',
      project: '企业级 CRM 重构',
      source: '手动创建',
      desc: opts.desc || '待补充需求描述与验收标准。',
      ago: 0,
      ai: 36,
      tasks: 0,
      focus: '「' + opts.title + '」的目标用户与核心场景是否明确？',
      clarify: {
        version: 'v1',
        facts: [['负责人', opts.owner || '李娜'], ['优先级', opts.priority || 'P1'], ['来源', '手动创建'], ['目标', '待澄清']],
        ac: ['主流程可完整走通，关键字段校验生效', '异常场景有明确提示并可恢复', '相关操作可在审计日志中追溯'],
        questions: []
      }
    };
    REQS.unshift(req);
    upsertLS(LS_CUSTOM_REQS, req);
    if (typeof REQUIREMENTS !== 'undefined') {
      REQUIREMENTS.unshift({
        id: req.id, title: req.title, project: req.project, priority: req.p, status: '待澄清',
        owner: req.owner, source: '手动创建', ago: 0, tasks: 0, ai: 36, desc: req.desc, focus: req.focus
      });
    }
    renderReqTable();
    if (document.getElementById('req-pool-tbody')) renderRequirements();
    return req;
  }

  function createProjectBug(opts) {
    var max = 0;
    BUGS.forEach(function (b) {
      var n = parseInt(String(b.id).replace(/\D/g, ''), 10);
      if (n > max) max = n;
    });
    var bug = {
      id: 'BUG-' + (max + 1),
      title: opts.title,
      p: opts.priority || 'P1',
      status: '待修复',
      pill: 'bad',
      module: opts.module || '未分类',
      owner: opts.owner || '张明',
      reporter: '张明',
      created: '刚刚',
      updated: '刚刚',
      env: 'test · 手动创建',
      desc: opts.desc || '待补充缺陷说明。',
      steps: ['待补充复现步骤'],
      expected: '待补充',
      actual: '待补充',
      caseName: '手动创建',
      caseMeta: '新建 Bug',
      req: '',
      task: '',
      ai: '待 AI 分析与定位。',
      history: [['张明', '创建了 Bug 工单', '刚刚']]
    };
    BUGS.unshift(bug);
    upsertLS(LS_CUSTOM_BUGS, bug);
    renderBugTable();
    return bug;
  }

  function saveWorkDrawer() {
    var val = function (id) { var el = document.getElementById(id); return el ? el.value : ''; };
    var owner = val('wk-owner') || '张明';

    if (workMode === 'task-assign') {
      if (window.projectTasksApi) window.projectTasksApi.assignTask(workCtx.id, owner);
      var dt = getTaskById(workCtx.id);
      if (dt) { dt.owner = owner; saveTaskState(); }
      closeWorkDrawer();
      showToast('已指派给 ' + owner);
      return;
    }

    var title = val('wk-title').trim();
    if (!title) { showToast('请填写标题'); return; }
    var priority = val('wk-priority') || 'P1';

    if (workMode === 'task-create') {
      var task = createProjectTask({
        title: title, owner: owner, priority: priority,
        req: val('wk-req'), desc: val('wk-desc'), statusKey: val('wk-status') || 'todo'
      });
      closeWorkDrawer();
      showToast('已创建任务 ' + task.id + ' · 指派给 ' + owner);
    } else if (workMode === 'req-create') {
      var req = createProjectRequirement({
        title: title, owner: owner, priority: priority,
        accept: val('wk-accept'), desc: val('wk-desc')
      });
      closeWorkDrawer();
      showToast('已创建需求 ' + req.id);
    } else if (workMode === 'bug-create') {
      var bug = createProjectBug({
        title: title, owner: owner, priority: priority,
        module: val('wk-module'), desc: val('wk-desc')
      });
      closeWorkDrawer();
      showToast('已创建 Bug ' + bug.id);
    } else if (workMode === 'req-assign') {
      var targetReq = null;
      REQS.forEach(function (r) { if (r.id === workCtx.id) targetReq = r; });
      if (!targetReq) { closeWorkDrawer(); return; }
      var reqTask = createProjectTask({
        title: title, owner: owner, priority: priority, req: targetReq.id,
        desc: val('wk-desc'), statusKey: val('wk-status') || 'todo'
      });
      targetReq.tasks = (targetReq.tasks || 0) + 1;
      upsertLS(LS_CUSTOM_REQS, targetReq);
      renderReqTable();
      if (reqDrawer && !reqDrawer.hidden && selectedReqId === targetReq.id) openProjectReqDetail(targetReq.id);
      closeWorkDrawer();
      showToast('已为 ' + targetReq.id + ' 创建任务 ' + reqTask.id);
    } else if (workMode === 'bug-assign') {
      var targetBug = null;
      BUGS.forEach(function (b) { if (b.id === workCtx.id) targetBug = b; });
      if (!targetBug) { closeWorkDrawer(); return; }
      var bugTask = createProjectTask({
        title: title, owner: owner, priority: priority, req: targetBug.req || '',
        desc: val('wk-desc'), statusKey: val('wk-status') || 'todo'
      });
      targetBug.task = bugTask.id;
      targetBug.owner = owner;
      targetBug.updated = '刚刚';
      targetBug.history.push(['张明', '指定修复任务 ' + bugTask.id + ' 并指派给 ' + owner, '刚刚']);
      upsertLS(LS_CUSTOM_BUGS, targetBug);
      renderBugTable();
      if (typeof bugView !== 'undefined' && bugView && !bugView.hidden) renderBugPage(targetBug.id);
      closeWorkDrawer();
      showToast('已为 ' + targetBug.id + ' 创建修复任务 ' + bugTask.id);
    }
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-work-close]')) { closeWorkDrawer(); return; }
    if (e.target.closest('#work-item-save')) { saveWorkDrawer(); return; }
    var ta = e.target.closest('[data-tsk-assign]');
    if (ta) { e.preventDefault(); openWorkDrawer('task-assign', { id: ta.dataset.tskAssign }); return; }
    var ra = e.target.closest('[data-req-assign]');
    if (ra) { e.preventDefault(); openWorkDrawer('req-assign', { id: ra.dataset.reqAssign }); return; }
    var ba = e.target.closest('[data-bug-assign]');
    if (ba) { e.preventDefault(); openWorkDrawer('bug-assign', { id: ba.dataset.bugAssign }); return; }
  });

  (function bindWorkButtons() {
    var tskNew = document.getElementById('tsk-new-btn');
    if (tskNew) tskNew.addEventListener('click', function () { openCreateRoute('task'); });
    var reqNew = document.getElementById('proj-req-new-btn');
    if (reqNew) reqNew.addEventListener('click', function () { openCreateRoute('requirement'); });
    var bugNew = document.getElementById('bug-new-btn');
    if (bugNew) bugNew.addEventListener('click', function () { openCreateRoute('bug'); });
  })();

  window.addEventListener('load', function () {
    if (!window.projectTasksApi) return;
    (lsGet(LS_CUSTOM_TASKS) || []).forEach(function (t) {
      window.projectTasksApi.addTask({
        id: t.id, title: t.title, p: t.priority, owner: t.owner,
        reqId: t.req || '—', status: t.statusKey || 'todo', hasDetail: true, tag: '自定义'
      });
    });
  });

  var LEAD_ITEMS = [
    {
      id: 'K-1', title: '权限模块 3 个测试用例失败', kind: '风险', status: '待处理', statusKey: 'risk',
      severity: 'P1', owner: '后端工程师 Agent', recent: '今天',
      meta: '阻塞权限模块回归，影响 R-105 验收', desc: '权限中间件在部门隔离场景下有 3 个用例失败，导致 R-105 无法进入预发验收。',
      impact: 'R-105 权限按部门隔离无法进入预发验收；影响本周 1 个里程碑和 1 个发布窗口。',
      options: '回滚权限变更，先恢复测试环境（低风险，约 2 小时）；保留变更，补充测试 mock 数据后重跑（中风险，约 4 小时）；升级为 P1 缺陷，安排人工排查（高成本，最稳妥）。',
      decision: '是否接受回滚权限变更，优先保证今天 18:00 的预发验收。',
      prompts: ['影响范围有多大？', '建议怎么处理？', '需要我拍板什么？', '还有其他风险吗？']
    },
    {
      id: 'K-2', title: 'R-103 合同提醒规则待澄清', kind: '阻塞', status: '待澄清', statusKey: 'block',
      severity: 'P1', owner: '需求 Agent', recent: '1 小时前',
      meta: '阻塞 1 个开发任务', desc: '合同到期提醒的渠道、提前天数和到期后策略尚未确认，开发任务无法开始。',
      impact: '阻塞 R-103 的开发排期；如果今天不能澄清，会影响 12/20 的上线计划。',
      options: '由产品经理确认渠道和提醒策略；采用历史 CRM 项目默认规则；延后该需求到下一迭代。',
      decision: '今天是否需要产品经理介入完成澄清，还是先按默认规则开发。',
      prompts: ['影响范围有多大？', '建议怎么处理？', '需要我拍板什么？', '还有其他风险吗？']
    },
    {
      id: 'K-3', title: '流水线 #140 失败', kind: '告警', status: '待处理', statusKey: 'risk',
      severity: 'P1', owner: '后端工程师 Agent', recent: '2 小时前',
      meta: 'feat/permission 构建失败', desc: '权限分支在单元测试阶段失败，流水线 #140 未进入部署。',
      impact: '阻塞权限模块合并；影响 R-105 的提测时间。',
      options: '修复失败用例后重跑；跳过失败用例并记录技术债；回滚分支到上一个可用版本。',
      decision: '是否允许跳过当前失败用例，先让权限分支进入预发。',
      prompts: ['影响范围有多大？', '建议怎么处理？', '需要我拍板什么？', '还有其他风险吗？']
    },
    {
      id: 'K-4', title: '发布审批：CRM v1.8', kind: '决策', status: '待审批', statusKey: 'decision',
      severity: 'P2', owner: '张明', recent: '今天',
      meta: '预计今天 18:00 发布', desc: 'CRM v1.8 已完成预发验收，等待负责人确认发布窗口。',
      impact: '影响本次 6 个需求的交付；发布后需同步更新客户通知和内部公告。',
      options: '按计划今天 18:00 发布；改到明天上午发布；仅发布 P0/P1 需求。',
      decision: '是否按计划在 18:00 发布 CRM v1.8。',
      prompts: ['影响范围有多大？', '建议怎么处理？', '需要我拍板什么？', '还有其他风险吗？']
    }
  ];

  function currentRole() {
    var r = document.body.dataset.role;
    return ROLE_META[r] ? r : 'lead';
  }
  function roleMeta(role) {
    return ROLE_META[role] || ROLE_META.pm;
  }
  function roleItems(role) {
    if (role === 'pm') {
      return REQS.slice().sort(function (a, b) {
        var ap = a.statusKey === 'clarify' ? 0 : 1;
        var bp = b.statusKey === 'clarify' ? 0 : 1;
        return ap - bp;
      });
    }
    if (role === 'dev') return DEV_TASKS;
    return LEAD_ITEMS;
  }
  function findRoleItem(role, id) {
    if (role === 'pm') return getReq(id);
    var arr = role === 'dev' ? DEV_TASKS : LEAD_ITEMS;
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].id === id) return arr[i];
    }
    return null;
  }
  function activeAiItem() {
    var raw = (location.hash || '').replace(/^#\/?/, '');
    var seg = raw.split('/').filter(Boolean);
    if (seg[0] !== 'ai' || !seg[1]) return null;
    return findRoleItem(currentRole(), seg[1]);
  }
  function roleStatusPill(role, item) {
    if (role === 'dev') {
      var cls = item.statusKey === 'review' ? 'warn' : item.statusKey === 'doing' ? 'info' : '';
      return '<span class="pill ' + cls + '"><i></i>' + item.status + '</span>';
    }
    var kcls = item.kind === '决策' ? 'info' : item.kind === '已解除' ? 'ok' : 'warn';
    var klabel = item.kind + (item.severity ? ' · ' + item.severity : '');
    return '<span class="pill ' + kcls + '"><i></i>' + klabel + '</span>';
  }

  function renderAiSideItem(role, item, activeId) {
    var active = item.id === activeId;
    var top, meta, cta;
    if (role === 'pm') {
      var pending = item.statusKey === 'clarify';
      var ready = pending && !firstUnanswered(item);
      var c = ensureClarify(item);
      top = '<span class="ai-side-id">' + item.id + '</span>' + statusPillHTML(item);
      meta = item.owner + ' · ' + (pending
        ? (ready ? '信息已齐，待确认回写' : 'AI 理解度 ' + clarityOf(item) + '%')
        : '已澄清 ' + (c.version || 'v2') + ' · ' + ((typeof c.ac === 'function') ? 3 : (c.ac ? c.ac.length : 0)) + ' 条验收标准');
      cta = '加入引用 →';
    } else if (role === 'dev') {
      var stCls = item.statusKey === 'review' ? 'warn' : item.statusKey === 'doing' ? 'info' : '';
      top = '<span class="ai-side-id">' + item.id + '</span><span class="ai-side-status ' + stCls + '">' + item.status + '</span>';
      meta = item.req + ' · ' + item.owner + ' · ' + item.progress + '%';
      cta = '加入引用 →';
    } else {
      var kCls = item.kind === '决策' ? 'info' : item.kind === '已解除' ? 'ok' : 'warn';
      var kLabel = item.kind + (item.severity ? ' · ' + item.severity : '');
      top = '<span class="ai-side-id">' + item.id + '</span><span class="ai-side-status ' + kCls + '">' + kLabel + '</span>';
      meta = item.owner + ' · ' + item.status;
      cta = '加入引用 →';
    }
    return '<button class="ai-side-item' + (active ? ' active' : '') + '" data-ai-ref="' + item.id + '">' +
      '<div class="ai-side-item-top">' + top + '</div>' +
      '<div class="ai-side-title">' + item.title + '</div>' +
      '<div class="ai-side-meta">' + meta + '</div>' +
      '<span class="ai-side-cta">' + cta + '</span></button>';
  }

  function renderAiSideList(role, activeId) {
    var meta = roleMeta(role);
    var items = roleItems(role);
    var hint = items.length + ' 项';
    if (role === 'pm') {
      var pending = items.filter(function (r) { return r.statusKey === 'clarify'; }).length;
      hint = pending + ' 待澄清 · ' + items.length + ' 项';
    }
    return '<div class="card ai-side-card">' +
      '<div class="ai-side-head"><h3>' + meta.listTitle + '</h3><span class="hint">' + hint + '</span></div>' +
      '<div class="ai-side-scroll"><div class="ai-side-list">' +
      items.map(function (it) { return renderAiSideItem(role, it, activeId); }).join('') +
      '</div></div></div>';
  }

  var aiRailCollapsed = false;
  var AI_CODING_SESSION_ID = null;
  var aiRefs = [];

  function renderRefChips() {
    var box = document.getElementById('ai-refs');
    if (!box) return;
    if (!aiRefs.length) { box.innerHTML = ''; box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = '<span class="ai-refs-label">引用</span>' + aiRefs.map(function (r) {
      return '<span class="ai-ref-chip">' + escHTML(r.id) + ' ' + escHTML(r.title) +
        '<button data-ai-ref-remove="' + escAttr(r.id) + '" aria-label="移除引用">✕</button></span>';
    }).join('');
  }
  function addAiRef(id) {
    var item = findRoleItem(currentRole(), id);
    if (!item) return;
    if (aiRefs.some(function (r) { return r.id === id; })) {
      showToast('已引用 ' + id);
    } else {
      aiRefs.push({ id: id, title: item.title });
      renderRefChips();
      showToast('已将 ' + id + ' 加入输入框引用');
    }
    var input = document.getElementById('ai-input');
    if (input) input.focus();
  }
  function pushUserMsg(chat, text) {
    chat.push({ who: 'user', text: text, refs: aiRefs.slice() });
  }
  function renderMsgRefs(refs) {
    if (!refs || !refs.length) return '';
    return '<div class="msg-refs">' + refs.map(function (r) {
      return '<span class="msg-ref">↳ ' + escHTML(r.id) + ' ' + escHTML(r.title) + '</span>';
    }).join('') + '</div>';
  }
  var AI_HOME_CHAT = {
    pm: [],
    dev: [],
    lead: []
  };

  function homeChatFor(role) {
    if (!AI_HOME_CHAT[role] || !AI_HOME_CHAT[role].length) {
      AI_HOME_CHAT[role] = [{
        who: 'bot',
        text: role === 'pm'
          ? '已接入「企业级 CRM 重构」。当前 4 条需求待澄清，你可以直接问我需求细节，或从右侧引用一条开始澄清。'
          : role === 'dev'
            ? '已接入「企业级 CRM 重构」。当前 5 个开发任务，2 个待审核。你可以问我依赖、验收标准、测试点或风险，或从右侧引用一个任务。'
            : '已接入「企业级 CRM 重构」。当前 4 项风险与决策。你可以问影响范围、处理建议或需要拍板的事项，也可以从右侧引用一项。'
      }, {
        who: 'user',
        text: role === 'pm' ? '哪些需求还不明确？' : role === 'dev' ? '哪些任务卡住了？' : '今天有哪些风险要处理？'
      }, {
        who: 'bot',
        text: role === 'pm'
          ? '最需要先澄清的是 R-103 合同提醒规则（渠道和提前天数未定），它阻塞了 1 个开发任务；其次是 R-104 导入模板校验。右侧引用任意一条，我会先复述理解再逐条确认。'
          : role === 'dev'
            ? 'T-201 商机流转 API 依赖的阶段配置表字段尚未冻结，T-204 权限中间件有 3 个用例失败待审核。引用任务后我可以展开依赖与验收标准。'
            : '最需要关注的是 K-1 权限模块 3 个测试用例失败，阻塞 R-105 预发验收；K-2 合同提醒规则待澄清也阻塞了 1 个任务。右侧引用一项，我会给出影响与建议。',
        links: role === 'pm' ? ['R-103', 'R-104'] : role === 'dev' ? ['T-201', 'T-204'] : ['K-1', 'K-2']
      }];
    }
    return AI_HOME_CHAT[role];
  }
  function roleHomeSub(role) {
    var items = roleItems(role);
    if (role === 'pm') {
      var pending = items.filter(function (r) { return r.statusKey === 'clarify'; }).length;
      return '当前项目：企业级 CRM 重构 · ' + pending + ' 条需求待澄清 · 先澄清，再生成验收标准';
    }
    if (role === 'dev') {
      var review = items.filter(function (t) { return t.statusKey === 'review'; }).length;
      return '当前项目：企业级 CRM 重构 · ' + items.length + ' 个开发任务 · ' + review + ' 个待审核';
    }
    var decisions = items.filter(function (k) { return k.kind === '决策'; }).length;
    return '当前项目：企业级 CRM 重构 · ' + items.length + ' 项风险与决策 · ' + decisions + ' 项待拍板';
  }
  function focusSub(role, item) {
    if (role === 'pm') {
      var c = ensureClarify(item);
      var state;
      if (item.statusKey !== 'clarify') state = c.written ? '已回写' : '已完成澄清';
      else state = firstUnanswered(item) ? '信息不足，先澄清' : '信息已齐，待确认回写';
      return '企业级 CRM 重构 · ' + item.status + ' · AI 理解度 ' + clarityOf(item) + '% · ' + state;
    }
    if (role === 'dev') {
      return item.req + ' · ' + item.owner + ' · ' + item.status + ' · ' + item.progress + '% · 先确认上下文，再给执行建议';
    }
    return item.kind + (item.severity ? ' · ' + item.severity : '') + ' · ' + item.owner + ' · 先确认影响，再给行动建议';
  }
  function composerPlaceholder(role, isHome, item) {
    if (isHome) {
      if (role === 'pm') return '描述你要澄清的需求，或从右侧选择一条';
      if (role === 'dev') return '问 AI 任务问题，或从右侧选择一个任务';
      return '问 AI 风险问题，或从右侧选择一项';
    }
    return roleMeta(role).inputPlaceholder;
  }
  function composerHint(role, isHome) {
    if (isHome) {
      return role === 'pm'
        ? '信息不足时，我会先追问，不会直接动手。'
        : 'AI 会先确认上下文，再给建议。';
    }
    return role === 'pm'
      ? '信息不足时 AI 只会追问，不会直接回写。'
      : 'AI 会先确认上下文，再给行动建议。';
  }
  function renderShellHead(role, meta, item, isHome) {
    var title = isHome ? 'AI 工作台' : (item.id + ' ' + item.title);
    var sub = isHome ? roleHomeSub(role) : focusSub(role, item);
    var back = isHome ? '' : '<button class="link-btn ai-back" data-ai-home>← 工作台</button>';
    var headPill = isHome ? '' : (role === 'pm' ? statusPillHTML(item) : roleStatusPill(role, item));
    var reset = '';
    if (!isHome) {
      if (role === 'pm') {
        var c = ensureClarify(item);
        if (item.statusKey === 'clarify' && c.stage !== 'done') reset = '<button class="btn sm" data-ai-reset>重置澄清</button>';
      } else {
        reset = '<button class="btn sm" data-ai-reset>清空会话</button>';
      }
    }
    var railLabel = role === 'pm' ? '需求' : role === 'dev' ? '任务' : '风险';
    var railCount = roleItems(role).length;
    var railToggleText = aiRailCollapsed ? railLabel + '列表 ' + railCount : '收起列表';
    return '<div class="ai-shell-head">' +
      '<div class="ai-shell-head-main">' + back +
        '<div class="ai-head-titlerow">' +
          '<span class="ai-role-chip ' + meta.accent + '">' + meta.label + '</span>' +
          '<h1>' + title + '</h1>' + headPill +
        '</div>' +
        '<div class="ai-head-sub">' + sub + '</div>' +
      '</div>' +
      '<div class="ai-head-actions">' +
        '<span class="ai-principle">✦ 先澄清 · 后行动</span>' +
        '<button class="btn sm" data-ai-connect>连接 Agent</button>' +
        '<button class="ai-rail-toggle" data-ai-rail-toggle>' + railToggleText + '</button>' +
        reset +
      '</div></div>';
  }
  function renderRoleStarters(role) {
    var items = roleItems(role);
    var picks = role === 'pm'
      ? items.filter(function (r) { return r.statusKey === 'clarify'; })
      : (role === 'dev'
        ? items.filter(function (t) { return t.statusKey === 'review' || t.statusKey === 'doing'; })
        : items.filter(function (k) { return k.kind === '风险' || k.kind === '决策' || k.kind === '阻塞'; }));
    var scanLabel = role === 'pm' ? '检查哪些需求还不明确'
      : role === 'dev' ? '我有哪些任务要处理'
        : '今天有哪些风险要处理';
    var html = '<button data-ai-scan>✦ ' + scanLabel + '</button>';
    picks.slice(0, 2).forEach(function (it) {
      html += '<button data-ai-ref="' + it.id + '">引用 ' + it.id + ' ' + it.title + '</button>';
    });
    return '<div class="ai-starters">' + html + '</div>';
  }
  function renderHomeChat(role) {
    return homeChatFor(role).map(function (m) {
      if (m.who === 'user') return '<div class="askme-msg user">' + renderMsgRefs(m.refs) + escHTML(m.text) + '</div>';
      var links = '';
      if (m.links && m.links.length) {
        links = '<div class="ai-home-msg-links">' + m.links.map(function (id) {
          var it = findRoleItem(role, id);
          return '<button data-ai-ref="' + id + '">' + id + ' ' + (it ? it.title : '') + '</button>';
        }).join('') + '</div>';
      }
      return '<div class="askme-msg bot"><div class="ai-name">✦ AI 工作台</div>' + escHTML(m.text) + links + '</div>';
    }).join('');
  }
  function renderAiShell(role, meta, item, isHome, chatHTML) {
    var quick = (!isHome && role !== 'pm') ? renderQuickPrompts(role, item) : '';
    return '<div class="ai-shell' + (aiRailCollapsed ? ' rail-collapsed' : '') + '">' +
      renderShellHead(role, meta, item, isHome) +
      '<div class="ai-shell-body">' +
        '<main class="ai-conv">' +
          '<div class="ai-conv-scroll" id="ai-chat-scroll"><div class="ai-conv-inner">' + chatHTML + '</div></div>' +
          '<div class="ai-composer"><div class="ai-composer-inner">' +
            (quick ? '<div class="ai-quick">' + quick + '</div>' : '') +
            '<div class="ai-refs" id="ai-refs"></div>' +
            '<div class="ai-composer-row"><input id="ai-input" placeholder="' + composerPlaceholder(role, isHome, item) + '"><button class="btn primary" id="ai-send">发送</button></div>' +
            '<div class="ai-composer-hint"><span>' + composerHint(role, isHome) + '</span><span>' + (isHome ? '先聊清楚，再行动' : (role === 'pm' ? '回车发送' : 'AI 会先确认')) + '</span></div>' +
          '</div></div>' +
        '</main>' +
        '<div class="ai-resizer" id="ai-resizer" title="拖拽调整宽度"></div>' +
        '<aside class="ai-rail">' + renderAiSideList(role, isHome ? null : item.id) + '</aside>' +
      '</div></div>';
  }
  function renderAiHome(role, meta) {
    var intro = '<div class="ai-conv-intro"><span>✦</span>' +
      '<div><b>' + escHTML(meta.homeTitle) + '</b><p>' + escHTML(meta.homeSub) + '</p></div></div>';
    var chat = intro + aiCodingHomeCard() + renderRoleStarters(role) + renderHomeChat(role);
    return renderAiShell(role, meta, null, true, chat);
  }
  function renderQuickPrompts(role, item) {
    return (item.prompts || []).map(function (p) {
      return '<button data-ai-prompt="' + escAttr(p) + '">' + escHTML(p) + '</button>';
    }).join('');
  }
  function ensureRoleChat(role, item) {
    if (!item.chat) {
      item.chat = [{
        who: 'bot',
        text: role === 'dev'
          ? '已载入任务 ' + item.id + '「' + item.title + '」。在给执行建议前，我会先确认依赖和验收标准；你可以问我依赖、验收标准、测试点或风险。'
          : '已载入「' + item.id + ' ' + item.title + '」。在给行动建议前，我会先确认影响范围和你的决策偏好；你可以问我影响范围、处理建议或需要拍板的决策。'
      }];
    }
    return item.chat;
  }
  function renderRoleContext(role, item) {
    var facts;
    if (role === 'dev') {
      var req = getReq(item.req);
      facts = [
        ['关联需求', item.req + ' ' + (req ? req.title : '')],
        ['负责人', item.owner],
        ['状态', item.status + ' · ' + item.progress + '%'],
        ['优先级', item.priority]
      ];
    } else {
      facts = [
        ['类型', item.kind + (item.severity ? ' · ' + item.severity : '')],
        ['负责人', item.owner],
        ['状态', item.status],
        ['影响', item.meta]
      ];
    }
    return '<div class="askme-understand">' +
      '<div class="understood-title">' + (role === 'dev' ? '任务上下文' : '风险上下文') + ' <span>' + item.id + '</span></div>' +
      facts.map(function (f) {
        return '<div class="fact-row"><span class="k">' + f[0] + '</span><span class="v">' + f[1] + '</span></div>';
      }).join('') +
      '<div class="fact-row"><span class="k">说明</span><span class="v">' + item.desc + '</span></div></div>';
  }
  function renderRoleChat(role, item) {
    var chat = ensureRoleChat(role, item);
    var html = renderRoleContext(role, item);
    html += chat.map(function (m) {
      if (m.who === 'user') return '<div class="askme-msg user">' + renderMsgRefs(m.refs) + escHTML(m.text) + '</div>';
      return '<div class="askme-msg bot"><div class="ai-name">✦ AI 工作台</div>' + escHTML(m.text) + '</div>';
    }).join('');
    return html;
  }
  function roleReply(role, item, text) {
    var t = String(text);
    if (/直接|帮我|处理|修复|发布|回滚|执行|搞定|安排/.test(t) &&
        !/依赖|验收|测试|风险|影响|建议|方案|标准/.test(t)) {
      return role === 'dev'
        ? '在动手前，我需要先确认：你是想先复现问题、改接口，还是只补测试？确认后我再给执行步骤。'
        : '在给建议前，我需要先确认：你更关心上线时间、风险可控，还是成本最小？确认后我再给行动建议。';
    }
    if (role === 'dev') {
      if (/依赖|接口/.test(t)) return '任务 ' + item.id + ' 的依赖：' + item.deps + '。';
      if (/验收|标准|完成/.test(t)) return '验收标准：' + item.acceptance;
      if (/测试|用例|覆盖/.test(t)) return '建议拆成 3 类测试点：主流程、异常输入、权限与边界；重点覆盖「' + item.acceptance.split('；')[0] + '」。';
      if (/风险|阻塞|问题/.test(t)) return '当前风险：' + item.risks;
      if (/进度|排期|多久/.test(t)) return '当前进度 ' + item.progress + '%，状态为「' + item.status + '」。建议先处理依赖中的未冻结项。';
      return '已记录到 ' + item.id + ' 的协作上下文。你可以继续问依赖、验收标准、测试点或风险。';
    }
    if (/影响|范围|波及/.test(t)) return '影响范围：' + item.impact;
    if (/建议|处理|方案|怎么办/.test(t)) return '可选方案：' + item.options;
    if (/拍板|决策|需要我|确认/.test(t)) return '需要你拍板：' + item.decision;
    if (/状态|进展|如何/.test(t)) return '当前状态：' + item.status + '；' + item.desc;
    return '已记录到 ' + item.id + ' 的协作上下文。你可以继续问影响范围、处理建议或需要拍板的决策。';
  }

  function renderAiFocus(role, meta, item) {
    var chat = role === 'pm' ? renderClarifyChat(item) : renderRoleChat(role, item);
    return renderAiShell(role, meta, item, false, chat);
  }
  function aiCodingHomeCard() {
    var sessions = SBX_SESSIONS.filter(function (s) { return s.status === '进行中'; }).slice(0, 3);
    var rows = sessions.map(function (s) {
      var agent = sbxAgentFind(s.agentId);
      var env = agent ? sbxEnvMeta(agent.platform) : sbxEnvMeta('custom');
      var sandbox = sbxFind(s.sandboxId);
      return '<div class="coding-home-row" data-coding-session="' + s.id + '">' +
        '<span class="coding-env ' + env.cls + '">' + env.code + '</span>' +
        '<div class="coding-home-main"><b>' + s.title + '</b><em>' +
          (agent ? agent.name : 'Coding Agent') + ' · ' + (sandbox ? sandbox.name : '') + ' · ' + s.owner + ' 发起</em></div>' +
        sbxAvatars(s.participants, 3) +
        '<button class="btn sm" data-coding-session="' + s.id + '">查看</button></div>';
    }).join('');
    return '<div class="coding-home-card"><div class="coding-home-head">' +
      '<div><b>共享 Coding Agent 会话</b><span>查看不同成员的 AI 会话，或连接沙盒里的 Agent</span></div>' +
      '<button class="btn sm primary" data-ai-connect>连接 Agent</button></div>' +
      '<div class="coding-home-list">' + (rows || '<div class="hint">暂无进行中的 Coding Agent 会话，点击「连接 Agent」开始。</div>') + '</div></div>';
  }

  function aiCanManage(session, sandbox) {
    if (!session || !sandbox) return false;
    if (session.owner === SBX_CURRENT_USER) return true;
    var me = sandbox.members.filter(function (m) { return m.name === SBX_CURRENT_USER; })[0];
    return !!me && me.permission === '管理';
  }

  function renderAiCodingView(id) {
    var s = sbxSessionFind(id);
    if (!s) {
      return '<div class="coding-missing"><b>会话不存在或已删除</b><p>返回 AI 工作台重新连接 Coding Agent。</p><button class="btn primary" data-ai-home>返回 AI 工作台</button></div>';
    }
    AI_CODING_SESSION_ID = id;
    sbxPersist();
    var sb = sbxFind(s.sandboxId);
    var agent = sbxAgentFind(s.agentId);
    var env = agent ? sbxEnvMeta(agent.platform) : sbxEnvMeta('custom');
    var ended = s.status === '已结束';
    var joined = s.participants.indexOf(SBX_CURRENT_USER) > -1;
    var canRun = !ended && sb && sb.status === '运行中' && agent && agent.status === '运行中';
    var me = sb ? sb.members.filter(function (m) { return m.name === SBX_CURRENT_USER; })[0] : null;
    var canJoin = !me || me.permission !== '旁观';
    var canSend = canRun && joined && canJoin;
    var canManage = aiCanManage(s, sb);
    var logs = s.logs.map(function (l) {
      if (l.type === 'system') return '<div class="coding-system">' + l.time + ' · ' + escHTML(l.text) + '</div>';
      if (l.type === 'user') {
        return '<div class="askme-msg user">' + escHTML(l.text) + '<span class="coding-msg-meta">' + l.who + ' · ' + l.time + '</span></div>';
      }
      return '<div class="askme-msg bot"><div class="ai-name">✦ ' + escHTML(l.who) + '</div>' + escHTML(l.text) +
        '<span class="coding-msg-meta">' + l.who + ' · ' + l.time + '</span></div>';
    }).join('');
    var shared = SBX_SESSIONS.filter(function (x) { return x.sandboxId === s.sandboxId && x.id !== s.id; });
    var railItems = shared.map(function (x) {
      var xa = sbxAgentFind(x.agentId);
      return '<button class="coding-session-link' + (x.status === '进行中' ? '' : ' muted') + '" data-coding-session="' + x.id + '">' +
        '<div class="coding-session-link-top"><b>' + x.title + '</b>' + sbxSessionPill(x.status) + '</div>' +
        '<div class="coding-session-link-meta">' + (xa ? xa.name : '') + ' · ' + x.owner + ' · ' + x.participants.length + ' 人</div>' +
        '</button>';
    }).join('');
    var head = '<div class="ai-shell-head coding-shell-head"><div class="ai-shell-head-main">' +
      '<button class="link-btn ai-back" data-ai-home>← AI 工作台</button>' +
      '<div class="ai-head-titlerow"><span class="ai-role-chip dev">Coding Agent</span><h1>' + (agent ? agent.name : '共享会话') + '</h1>' + sbxStatusPill(s.status) + '</div>' +
      '<div class="ai-head-sub">' + (sb ? sb.name : '') + ' · ' + env.label + ' · 发起人 ' + s.owner + ' · ' + s.participants.length + ' 人共享</div>' +
      '</div><div class="ai-head-actions">' +
        '<span class="ai-principle">项目内自动可见</span>' +
        (ended ? '' : '<button class="btn sm" data-ai-invite>邀请成员</button>') +
        (!joined && !ended && canJoin ? '<button class="btn sm primary" data-ai-session-join>加入会话</button>'
          : (!joined && !ended && !canJoin ? '<span class="pill">旁观权限</span>' : '')) +
        (canManage && !ended ? '<button class="btn sm" data-ai-session-end>结束会话</button>' : '') +
        '<button class="btn sm" data-ai-home>返回工作台</button>' +
      '</div></div>';
    var banner = '<div class="coding-session-banner"><span>' + (ended ? '会话已结束，记录仍对项目成员可见' : '共享会话已开启 · 项目成员可查看并加入') + '</span>' +
      '<span class="hint">沙盒额度 ' + (sb ? sb.quota : 0) + '% · ' + (agent ? agent.image : '') + '</span></div>';
    var composer = '<div class="ai-composer"><div class="ai-composer-inner">' +
      '<div class="ai-composer-row"><input id="coding-input"' + (canSend ? '' : ' disabled') + ' placeholder="' +
        (ended ? '会话已结束' : !joined ? '加入会话后可发送指令' : !canRun ? 'Agent 未运行，暂时无法发送' : '在共享会话中输入指令或消息…') + '">' +
        '<button class="btn primary" id="coding-send"' + (canSend ? '' : ' disabled') + '>发送</button></div>' +
      '<div class="ai-composer-hint"><span>会话、上下文与用量由项目成员共享</span><span>' + s.status + '</span></div>' +
    '</div></div>';
    var rail = '<aside class="ai-rail"><div class="ai-side-card"><div class="ai-side-head"><h3>共享会话</h3><span class="hint">' + shared.length + ' 个</span></div>' +
      '<div class="ai-side-scroll"><div class="ai-side-list coding-session-list">' + (railItems || '<div class="hint" style="padding:8px">暂无其它共享会话</div>') + '</div>' +
      '<div class="coding-rail-section"><h4>会话成员</h4>' + sbxAvatars(s.participants, 6) +
        '<div class="coding-rail-hint">项目成员自动可见，邀请后可加入协作</div></div>' +
      '<div class="coding-rail-section"><h4>Agent 信息</h4>' +
        '<div class="coding-kv"><span>平台</span><b>' + env.label + '</b></div>' +
        '<div class="coding-kv"><span>镜像</span><b>' + (agent ? agent.image : '—') + '</b></div>' +
        '<div class="coding-kv"><span>沙盒</span><b>' + (sb ? sb.name : '—') + '</b></div>' +
        '<div class="coding-kv"><span>额度</span><b>' + (sb ? sb.quota : 0) + '%</b></div>' +
        '<a class="coding-rail-link" href="agents.html#/agents/' + s.sandboxId + '">沙盒管理 →</a>' +
      '</div></div></div></aside>';
    return '<div class="ai-shell coding-shell">' + head + '<div class="ai-shell-body">' +
      '<main class="ai-conv"><div class="ai-conv-scroll" id="coding-chat-scroll"><div class="ai-conv-inner">' +
        banner + logs +
      '</div></div>' + composer + '</main>' + rail + '</div></div>';
  }

  function openAiConnectModal() {
    var modal = document.getElementById('ai-connect-modal');
    var list = document.getElementById('ai-connect-list');
    if (!modal || !list) return;
    var running = SBX_AGENTS.filter(function (a) {
      var sb = sbxFind(a.sandboxId);
      return a.status === '运行中' && sb && sb.status === '运行中';
    });
    var groups = [];
    running.forEach(function (a) {
      var g = null;
      for (var i = 0; i < groups.length; i++) if (groups[i].sandboxId === a.sandboxId) g = groups[i];
      if (!g) { g = { sandboxId: a.sandboxId, agents: [] }; groups.push(g); }
      g.agents.push(a);
    });
    list.innerHTML = groups.length ? groups.map(function (g) {
      var sb = sbxFind(g.sandboxId);
      return '<div class="coding-connect-group"><div class="coding-connect-title"><b>' + (sb ? sb.name : '') + '</b>' +
        '<span>' + (sb ? sb.project : '') + ' · 项目内共享</span></div>' +
        g.agents.map(function (a) {
          var env = sbxEnvMeta(a.platform);
          return '<div class="coding-connect-agent"><span class="coding-env ' + env.cls + '">' + env.code + '</span>' +
            '<div><b>' + a.name + '</b><em>' + env.label + ' · ' + a.image + ' · ' + sbxAgentSessions(a.id).length + ' 个会话</em></div>' +
            '<button class="btn sm primary" data-ai-connect-agent="' + a.id + '">连接</button></div>';
        }).join('') + '</div>';
    }).join('') : '<div class="coding-missing"><b>暂无运行中的 Coding Agent</b><p>请先在智能体中心启动沙盒或 Agent。</p></div>';
    modal.hidden = false;
    syncBodyScroll();
  }
  function closeAiConnectModal() {
    var modal = document.getElementById('ai-connect-modal');
    if (modal) modal.hidden = true;
    syncBodyScroll();
  }

  function openAiInviteModal() {
    var s = sbxSessionFind(AI_CODING_SESSION_ID);
    var sb = s ? sbxFind(s.sandboxId) : null;
    var modal = document.getElementById('ai-invite-modal');
    var list = document.getElementById('ai-invite-list');
    if (!s || !sb || !modal || !list) return;
    var candidates = sb.members.filter(function (m) { return s.participants.indexOf(m.name) === -1; });
    list.innerHTML = candidates.length ? candidates.map(function (m) {
      return '<label class="coding-invite-item"><input type="checkbox" value="' + m.name + '" data-ai-invite-member> ' +
        sbxAvatar(m.name) + '<span>' + m.name + '<em>' + m.permission + '</em></span></label>';
    }).join('') : '<div class="hint">项目成员都已在会话中</div>';
    modal.hidden = false;
    syncBodyScroll();
  }
  function closeAiInviteModal() {
    var modal = document.getElementById('ai-invite-modal');
    if (modal) modal.hidden = true;
    syncBodyScroll();
  }
  function confirmAiInvite() {
    var s = sbxSessionFind(AI_CODING_SESSION_ID);
    if (!s) return;
    var added = [];
    document.querySelectorAll('[data-ai-invite-member]').forEach(function (cb) {
      if (cb.checked && s.participants.indexOf(cb.value) === -1) {
        s.participants.push(cb.value);
        added.push(cb.value);
      }
    });
    if (added.length) {
      s.logs.push({ type: 'system', who: '系统', time: '刚刚', text: added.join('、') + ' 加入共享会话' });
      closeAiInviteModal();
      renderAiPage(['ai', 'session', s.id]);
      showToast('已邀请 ' + added.join('、') + ' 加入会话');
    } else {
      showToast('请选择要邀请的成员');
    }
  }

  function aiCodingSend() {
    var s = sbxSessionFind(AI_CODING_SESSION_ID);
    var input = document.getElementById('coding-input');
    var sb = s ? sbxFind(s.sandboxId) : null;
    var agent = s ? sbxAgentFind(s.agentId) : null;
    if (!s || !input || !sb || !agent || s.status === '已结束' || sb.status !== '运行中' || agent.status !== '运行中') return;
    var me = sb.members.filter(function (m) { return m.name === SBX_CURRENT_USER; })[0];
    if (me && me.permission === '旁观') { showToast('当前为旁观权限，无法发送指令'); return; }
    if (s.participants.indexOf(SBX_CURRENT_USER) === -1) { showToast('请先加入会话'); return; }
    var text = input.value.trim();
    if (!text) return;
    s.logs.push({ type: 'user', who: SBX_CURRENT_USER, time: '刚刚', text: text });
    input.value = '';
    renderAiPage(['ai', 'session', s.id]);
    setTimeout(function () {
      var current = sbxSessionFind(s.id);
      if (!current || current.status === '已结束') return;
      current.logs.push({ type: 'env', who: sbxEnvMeta(agent.platform).label, time: '刚刚', text: '已在沙盒内执行：' + text.slice(0, 32) + (text.length > 32 ? '…' : '') + '。输出与改动已同步到共享会话。' });
      sbxPersist();
      if (AI_CODING_SESSION_ID === s.id) renderAiPage(['ai', 'session', s.id]);
    }, 700);
  }
  function aiCodingJoin() {
    var s = sbxSessionFind(AI_CODING_SESSION_ID);
    var sb = s ? sbxFind(s.sandboxId) : null;
    if (!s) return;
    var me = sb ? sb.members.filter(function (m) { return m.name === SBX_CURRENT_USER; })[0] : null;
    if (me && me.permission === '旁观') { showToast('当前为旁观权限，无法加入会话'); return; }
    if (s.participants.indexOf(SBX_CURRENT_USER) === -1) {
      s.participants.push(SBX_CURRENT_USER);
      s.logs.push({ type: 'system', who: '系统', time: '刚刚', text: SBX_CURRENT_USER + ' 加入共享会话' });
    }
    renderAiPage(['ai', 'session', s.id]);
    showToast('已加入共享会话');
  }
  function aiCodingEnd() {
    var s = sbxSessionFind(AI_CODING_SESSION_ID);
    var sb = s ? sbxFind(s.sandboxId) : null;
    if (!s || !aiCanManage(s, sb)) return;
    s.status = '已结束';
    s.duration = s.duration || '刚刚';
    s.logs.push({ type: 'system', who: '系统', time: '刚刚', text: '会话已结束，快照已保存' });
    renderAiPage(['ai', 'session', s.id]);
    showToast('共享会话已结束');
  }

  function renderAiPage(seg) {
    var root = document.getElementById('ai-workspace');
    if (!root) return;
    if (!seg) {
      var raw = (location.hash || '').replace(/^#\/?/, '');
      seg = raw.split('/').filter(Boolean);
    }
    if (seg[1] === 'session' && seg[2]) {
      root.innerHTML = renderAiCodingView(seg[2]);
      var codingScroll = document.getElementById('coding-chat-scroll');
      if (codingScroll) codingScroll.scrollTop = codingScroll.scrollHeight;
      return;
    }
    var role = currentRole();
    var meta = roleMeta(role);
    var item = seg[1] ? findRoleItem(role, seg[1]) : null;
    if (item) {
      if (role === 'pm') selectedReqId = item.id;
      root.innerHTML = renderAiFocus(role, meta, item);
      renderRefChips();
      initAiResizer();
      var chat = document.getElementById('ai-chat-scroll');
      if (chat) chat.scrollTop = chat.scrollHeight;
    } else {
      root.innerHTML = renderAiHome(role, meta);
      renderRefChips();
      initAiResizer();
      var homeScroll = document.getElementById('ai-chat-scroll');
      if (homeScroll) homeScroll.scrollTop = homeChatFor(role).length ? homeScroll.scrollHeight : 0;
    }
  }

  function interpretAnswer(q, text) {
    var t = String(text).replace(/\s+/g, '');
    if (q.chips) {
      for (var i = 0; i < q.chips.length; i++) {
        if (q.chips[i].replace(/\s+/g, '') === t) return q.chips[i];
      }
    }
    if (q.id === 'channel') {
      var mail = /邮件/.test(t), wecom = /企业微信|企微/.test(t), sms = /短信/.test(t);
      if (mail && wecom) return '邮件 + 企业微信';
      if (mail) return '仅邮件';
      if (wecom) return '仅企业微信';
      if (sms) return '短信';
    }
    if (q.id === 'days') {
      var m = t.match(/(\d+)\s*天/);
      if (m) return m[1] + ' 天';
    }
    if (q.id === 'repeat') {
      if (/不再|不提醒|取消/.test(t)) return '不再提醒';
      if (/每天/.test(t)) return '每天提醒一次';
      if (/3天|三天|每三/.test(t)) return '每 3 天提醒一次';
    }
    if (q.id === 'rule') {
      if (/手机号/.test(t) && /信用/.test(t)) return '手机号 + 信用代码';
      if (/统一社会|信用代码/.test(t)) return '统一社会信用代码';
      if (/手机号/.test(t)) return '手机号';
      if (/名称|地址/.test(t)) return '名称 + 地址';
    }
    if (q.id === 'keep') {
      if (/最近|更新/.test(t)) return '最近更新的记录';
      if (/最早|创建/.test(t)) return '最早创建的记录';
      if (/手动|选择/.test(t)) return '手动选择';
    }
    if (q.id === 'conflict') {
      if (/逐字段|字段/.test(t)) return '逐字段选择';
      if (/主记录/.test(t)) return '以主记录为准';
      if (/备注|两份/.test(t)) return '保留两份备注';
    }
    if (q.id === 'scope') {
      if (/本人/.test(t)) return '仅本人负责的客户';
      if (/部门|下级/.test(t)) return '本部门及下级部门';
      if (/角色|继承/.test(t)) return '按角色继承数据权限';
    }
    if (q.id === 'sensitive') {
      if (/审批/.test(t)) return '默认脱敏，导出需审批';
      if (/脱敏/.test(t)) return '默认脱敏，导出不审批';
      if (/原样|不脱敏|保持/.test(t)) return '保持原样';
    }
    if (q.id === 'audit') {
      if (/不做|不记录|不需要/.test(t)) return '不做额外记录';
      if (/操作人|字段|行数|用途/.test(t)) return '操作人 + 字段 + 行数 + 用途';
      if (/时间|仅记录/.test(t)) return '仅记录操作人和时间';
    }
    return null;
  }

  function answerQuestion(qid, value, raw) {
    if (currentRole() !== 'pm') return;
    var req = activeAiItem();
    if (!req) return;
    selectedReqId = req.id;
    var c = ensureClarify(req);
    c.answers[qid] = value;
    c.rawAnswers[qid] = raw || value;
    c.extraChat = [];
    c.stage = firstUnanswered(req) ? 'asking' : 'review';
    renderAiPage(['ai', req.id]);
    renderReqTable();
  }

  function confirmWriteback(id) {
    var req = getReq(id);
    if (!req) return;
    var c = ensureClarify(req);
    if (req.statusKey !== 'clarify' || c.stage === 'done') return;
    if (firstUnanswered(req)) {
      showToast('还有问题没有确认');
      return;
    }
    c.stage = 'done';
    c.written = true;
    c.doneAt = '今天 ' + nowHM();
    c.version = 'v2';
    req.status = '待开发';
    req.statusKey = 'todo';
    req.owner = '张明';
    if (req.id === 'R-103') {
      var riskRow = document.getElementById('risk-r103');
      if (riskRow) riskRow.hidden = true;
      var riskCount = document.getElementById('risk-count');
      if (riskCount) riskCount.textContent = '1 项';
      LEAD_ITEMS.forEach(function (k) {
        if (k.id === 'K-2') {
          k.kind = '已解除';
          k.status = '已解除';
          k.statusKey = 'ok';
          k.severity = '';
        }
      });
    }
    var remainingClarify = REQS.filter(function (r) { return r.statusKey === 'clarify'; }).length;
    var kpiDelta = document.getElementById('kpi-clarify-delta');
    if (kpiDelta) kpiDelta.textContent = remainingClarify + ' 个待澄清';
    renderReqTable();
    renderAiPage(['ai', req.id]);
    showToast('已回写至 ' + req.id + ' · 需求状态更新为待开发');
  }

  function sendPmMessage(req, v) {
    var c = ensureClarify(req);
    var first = firstUnanswered(req);
    if (!first && c.stage === 'review') {
      if (/确认|可以|回写|没问题|同意/.test(v)) {
        confirmWriteback(req.id);
        return;
      }
      pushUserMsg(c.extraChat, v);
      c.extraChat.push({ who: 'bot', text: '信息已经齐了，回复“确认”或点按钮即可回写；要修改请告诉我是哪一项。' });
      renderAiPage(['ai', req.id]);
      return;
    }
    if (c.stage === 'done' || c.stage === 'closed') {
      pushUserMsg(c.extraChat, v);
      c.extraChat.push({ who: 'bot', text: '已记入澄清记录。如需调整验收标准，可在需求详情中发起变更。' });
      renderAiPage(['ai', req.id]);
      return;
    }
    if (!first) return;
    var qs = c.questions || [];
    var matched = [];
    for (var i = 0; i < qs.length; i++) {
      var q = qs[i];
      if (isAnswered(c, q)) continue;
      var parsed = interpretAnswer(q, v);
      if (!parsed) break;
      matched.push({ q: q, value: parsed });
    }
    if (matched.length) {
      matched.forEach(function (m, idx) {
        c.answers[m.q.id] = m.value;
        c.rawAnswers[m.q.id] = idx === 0 ? v : m.value;
      });
      c.extraChat = [];
      c.stage = firstUnanswered(req) ? 'asking' : 'review';
      renderAiPage(['ai', req.id]);
      renderReqTable();
      return;
    }
    var looksLikeQuestion = /[?？]|为什么|怎么|能否|是否|建议/.test(v);
    pushUserMsg(c.extraChat, v);
    c.extraChat.push({
      who: 'bot',
      text: looksLikeQuestion
        ? '当前需要你确认的是「' + first.title + '」。' + (first.why || '') + ' 你可以直接点上方选项，或告诉我你的判断。'
        : '我还没把这句话对应到「' + first.title + '」。可以点上方选项，或换个说法（例如直接说渠道、天数）。'
    });
    renderAiPage(['ai', req.id]);
    if (!looksLikeQuestion) showToast('没识别出答案，请点快捷选项或换个说法');
  }

  function sendRoleMessage(role, item, text) {
    ensureRoleChat(role, item);
    pushUserMsg(item.chat, text);
    item.chat.push({ who: 'bot', text: roleReply(role, item, text) });
    renderAiPage(['ai', item.id]);
  }

  function sendHomeScan(role) {
    var chat = homeChatFor(role);
    var q = role === 'pm' ? '帮我检查哪些需求还不明确'
      : role === 'dev' ? '我有哪些任务要处理'
        : '今天有哪些风险要处理';
    pushUserMsg(chat, q);
    var items = roleItems(role);
    var picks, text;
    if (role === 'pm') {
      picks = items.filter(function (r) { return r.statusKey === 'clarify'; });
      text = picks.length
        ? '我检查到 ' + picks.length + ' 条需求信息还不完整：' + picks.map(function (r) { return r.id + ' ' + r.title; }).join('、') + '。先选一条，我会逐条问清楚再生成验收标准。'
        : '当前需求都已澄清，没有明显的信息缺口。';
    } else if (role === 'dev') {
      picks = items.filter(function (t) { return t.statusKey === 'review' || t.statusKey === 'doing'; });
      text = '当前有 ' + picks.length + ' 个任务需要关注：' + picks.map(function (t) { return t.id + ' ' + t.title; }).join('、') + '。先选一个，我会先确认依赖和验收标准，再给执行建议。';
    } else {
      picks = items.filter(function (k) { return k.kind === '风险' || k.kind === '决策' || k.kind === '阻塞'; });
      text = '今天有 ' + picks.length + ' 项风险与决策：' + picks.map(function (k) { return k.id + ' ' + k.title; }).join('、') + '。先选一个，我会先确认影响范围，再给行动建议。';
    }
    chat.push({ who: 'bot', text: text, links: picks.slice(0, 4).map(function (x) { return x.id; }) });
    renderAiPage(['ai']);
  }

  function sendHomeText(role, text) {
    var chat = homeChatFor(role);
    pushUserMsg(chat, text);
    var items = roleItems(role);
    var matched = null;
    for (var i = 0; i < items.length; i++) {
      if (text.indexOf(items[i].id) > -1 || text.indexOf(items[i].title) > -1) {
        matched = items[i];
        break;
      }
    }
    if (matched) {
      chat.push({ who: 'bot', text: '好的，进入 ' + matched.id + '。我会先复述理解，再逐条问清楚关键点。' });
      location.hash = '#/ai/' + matched.id;
      return;
    }
    var candidates;
    if (role === 'pm') {
      candidates = items.filter(function (r) { return r.statusKey === 'clarify'; });
      if (!candidates.length) candidates = items.slice(0, 3);
    } else if (role === 'dev') {
      candidates = items.filter(function (t) { return t.statusKey === 'review' || t.statusKey === 'doing'; });
      if (!candidates.length) candidates = items.slice(0, 3);
    } else {
      candidates = items.filter(function (k) { return k.kind === '风险' || k.kind === '决策' || k.kind === '阻塞'; });
      if (!candidates.length) candidates = items.slice(0, 3);
    }
    var asking;
    if (role === 'pm') {
      asking = /哪些|哪条|遗漏|不明确|检查|模糊/.test(text)
        ? '我检查了一下，当前有 ' + candidates.length + ' 条需求信息不完整。先确认你想澄清哪一条：'
        : '在动手前，我需要先确认你要处理哪条需求。当前信息不完整的是：';
    } else if (role === 'dev') {
      asking = '在给执行建议前，先确认你要处理哪个任务：';
    } else {
      asking = '在给建议前，先确认你想看哪项风险或决策：';
    }
    chat.push({ who: 'bot', text: asking, links: candidates.slice(0, 3).map(function (x) { return x.id; }) });
    renderAiPage(['ai']);
    var input = document.getElementById('ai-input');
    if (input) input.focus();
  }

  // 右栏宽度拖拽
  var aiRailWidth = 300;
  function initAiResizer() {
    var rz = document.getElementById('ai-resizer');
    if (!rz) return;
    rz.addEventListener('mousedown', function (e) {
      e.preventDefault();
      rz.classList.add('dragging');
      var startX = e.clientX;
      var startW = aiRailWidth;
      function move(ev) {
        aiRailWidth = Math.max(220, Math.min(620, startW + (startX - ev.clientX)));
        document.documentElement.style.setProperty('--ai-rail-w', aiRailWidth + 'px');
      }
      function up() {
        rz.classList.remove('dragging');
        document.removeEventListener('mousemove', move);
        document.removeEventListener('mouseup', up);
      }
      document.addEventListener('mousemove', move);
      document.addEventListener('mouseup', up);
    });
  }

  function toggleAiRail() {
    aiRailCollapsed = !aiRailCollapsed;
    var shell = document.querySelector('.ai-shell');
    if (shell) shell.classList.toggle('rail-collapsed', aiRailCollapsed);
    var role = currentRole();
    var label = role === 'pm' ? '需求' : role === 'dev' ? '任务' : '风险';
    var btn = document.querySelector('[data-ai-rail-toggle]');
    if (btn) btn.textContent = aiRailCollapsed ? label + '列表 ' + roleItems(role).length : '收起列表';
  }

  function sendAiText(explicit) {
    var role = currentRole();
    var item = activeAiItem();
    var input = document.getElementById('ai-input');
    var v = (explicit !== undefined && explicit !== null ? explicit : (input ? input.value : '')).trim();
    if (!v) return;
    if (input) input.value = '';
    aiRefs = [];
    renderRefChips();
    if (!item) {
      sendHomeText(role, v);
      return;
    }
    if (role === 'pm') sendPmMessage(item, v);
    else sendRoleMessage(role, item, v);
  }

  function resetActiveAi() {
    var role = currentRole();
    var item = activeAiItem();
    if (!item) return;
    if (role === 'pm') {
      if (item.statusKey !== 'clarify') {
        showToast('该需求已完成澄清');
        return;
      }
      var c = ensureClarify(item);
      c.answers = {};
      c.rawAnswers = {};
      c.extraChat = [];
      c.stage = 'asking';
      c.written = false;
      c.doneAt = null;
      showToast('已重置 ' + item.id + ' 的澄清进度');
    } else {
      item.chat = [];
      showToast('已清空当前会话');
    }
    renderAiPage(['ai', item.id]);
    renderReqTable();
  }

  var aiRoot = document.getElementById('view-ai');
  if (aiRoot) {
    aiRoot.addEventListener('click', function (e) {
      if (e.target.closest('[data-ai-home]')) {
        location.hash = '#/ai';
        return;
      }
      if (e.target.closest('[data-ai-scan]')) {
        sendHomeScan(currentRole());
        return;
      }
      if (e.target.closest('[data-ai-rail-toggle]')) {
        toggleAiRail();
        return;
      }
      var refBtn = e.target.closest('[data-ai-ref]');
      if (refBtn) { addAiRef(refBtn.dataset.aiRef); return; }
      var removeRef = e.target.closest('[data-ai-ref-remove]');
      if (removeRef) {
        aiRefs = aiRefs.filter(function (r) { return r.id !== removeRef.dataset.aiRefRemove; });
        renderRefChips();
        return;
      }
      var openBtn = e.target.closest('[data-ai-open]');
      if (openBtn) {
        location.hash = '#/ai/' + openBtn.dataset.aiOpen;
        return;
      }
      var chip = e.target.closest('[data-ask-answer]');
      if (chip) {
        answerQuestion(chip.dataset.askAnswer, chip.dataset.askValue, chip.dataset.askValue);
        return;
      }
      var confirmBtn = e.target.closest('[data-ask-confirm]');
      if (confirmBtn) {
        confirmWriteback(confirmBtn.dataset.askConfirm);
        return;
      }
      if (e.target.closest('[data-ai-reset]')) {
        resetActiveAi();
        return;
      }
      var promptBtn = e.target.closest('[data-ai-prompt]');
      if (promptBtn) {
        sendAiText(promptBtn.dataset.aiPrompt);
        return;
      }
      if (e.target.closest('#ai-send')) {
        sendAiText();
      }
    });
    aiRoot.addEventListener('keydown', function (e) {
      if (e.target && e.target.id === 'ai-input' && !e.isComposing && e.key === 'Enter') {
        sendAiText();
      }
    });
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    if (e.target.closest('[data-ai-connect]')) { openAiConnectModal(); return; }
    var connectAgent = e.target.closest('[data-ai-connect-agent]');
    if (connectAgent) { closeAiConnectModal(); sbxConnectAgent(connectAgent.dataset.aiConnectAgent); return; }
    var codingSession = e.target.closest('[data-coding-session]');
    if (codingSession) { location.hash = '#/ai/session/' + codingSession.dataset.codingSession; return; }
    if (e.target.closest('#coding-send')) { aiCodingSend(); return; }
    if (e.target.closest('[data-ai-session-join]')) { aiCodingJoin(); return; }
    if (e.target.closest('[data-ai-session-end]')) { aiCodingEnd(); return; }
    if (e.target.closest('[data-ai-invite]')) { openAiInviteModal(); return; }
    if (e.target.closest('[data-ai-connect-close]')) { closeAiConnectModal(); return; }
    if (e.target.closest('[data-ai-invite-close]')) { closeAiInviteModal(); return; }
    if (e.target.closest('#ai-invite-confirm')) { confirmAiInvite(); return; }
  });

  document.addEventListener('keydown', function (e) {
    if (e.target && e.target.id === 'coding-input' && !e.isComposing && e.key === 'Enter') {
      e.preventDefault();
      aiCodingSend();
    }
  });

  var reqToolbar = document.querySelector('.req-toolbar');
  if (reqToolbar) {
    reqToolbar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-req-filter]');
      if (!b) return;
      activeReqFilter = b.dataset.reqFilter;
      document.querySelectorAll('[data-req-filter]').forEach(function (x) {
        x.classList.toggle('active', x === b);
      });
      renderReqTable();
    });
  }
  var reqTbody = document.getElementById('req-tbody');
  if (reqTbody) {
    reqTbody.addEventListener('click', function (e) {
      var detail = e.target.closest('[data-req-detail]');
      if (detail) {
        selectedReqId = detail.dataset.reqDetail;
        renderReqTable();
        openProjectReqDetail(selectedReqId);
        return;
      }
      if (e.target.closest('button,a,input,select')) return;
      var row = e.target.closest('tr[data-req-id]');
      if (!row) return;
      selectedReqId = row.dataset.reqId;
      renderReqTable();
      openProjectReqDetail(selectedReqId);
    });
  }

  renderReqTable();

  // ===== 需求池 =====
  var reqDrawer = document.getElementById('req-drawer');
  var reqNewModal = document.getElementById('req-new-modal');
  var reqStatusFilter = '全部';
  var reqSelected = {};
  var reqPage = 1;
  var REQ_PAGE_SIZE = 10;
  var currentReqId = null;
  var reqNextNumber = (function () {
    var max = 0;
    REQUIREMENTS.forEach(function (r) {
      var n = parseInt(r.id.replace(/\D/g, ''), 10);
      if (n > max) max = n;
    });
    return max + 1;
  })();

  var WORK_TYPE = 'req';
  var LS_WORK_TASK_STATUS = 'crm.workTaskStatus.v1';
  var LS_WORK_BUG_STATUS = 'crm.workBugStatus.v1';
  var TASK_FLOW = { '待办': 'AI 执行中', 'AI 执行中': '待审核', '待审核': '完成' };
  var TASK_STATUS_KEY = { '待办': 'todo', 'AI 执行中': 'doing', '待审核': 'review', '完成': 'done' };
  var BUG_FLOW = { '待确认': '待修复', '待修复': '处理中', '处理中': '已修复', '已修复': '已关闭' };
  var BUG_PILL = { '待确认': 'warn', '待修复': 'bad', '处理中': 'warn', '已修复': 'ok', '已关闭': '' };

  function loadWorkStatusOverrides() {
    var taskOverrides = lsGet(LS_WORK_TASK_STATUS) || {};
    DEV_TASKS.forEach(function (t) {
      if (taskOverrides[t.id]) {
        t.status = taskOverrides[t.id];
        t.statusKey = TASK_STATUS_KEY[t.status] || 'todo';
      }
    });
    var bugOverrides = lsGet(LS_WORK_BUG_STATUS) || {};
    BUGS.forEach(function (b) {
      if (bugOverrides[b.id]) {
        b.status = bugOverrides[b.id];
        b.pill = BUG_PILL[b.status] || '';
      }
    });
  }
  loadWorkStatusOverrides();

  function saveTaskStatus(id, status) {
    var o = lsGet(LS_WORK_TASK_STATUS) || {};
    o[id] = status;
    lsSet(LS_WORK_TASK_STATUS, o);
  }
  function saveBugStatus(id, status) {
    var o = lsGet(LS_WORK_BUG_STATUS) || {};
    o[id] = status;
    lsSet(LS_WORK_BUG_STATUS, o);
  }
  function workProjectOfTask(t) {
    var r = t.req ? findReq(t.req) : null;
    return r ? r.project : '—';
  }
  function workProjectOfBug(b) {
    var r = b.req ? findReq(b.req) : null;
    return r ? r.project : '—';
  }
  function taskStatusPill(status) {
    var cls = status === '完成' ? 'ok' : status === '待审核' ? 'warn' : status === 'AI 执行中' ? 'info' : '';
    return '<span class="pill ' + cls + '"><i></i>' + status + '</span>';
  }
  function bugStatusPill(b) {
    return '<span class="pill ' + (b.pill || '') + '"><i></i>' + b.status + '</span>';
  }
  function advanceTaskStatus(id) {
    var t = null;
    DEV_TASKS.forEach(function (x) { if (x.id === id) t = x; });
    if (!t) return;
    var next = TASK_FLOW[t.status];
    if (!next) { showToast('该任务已完成，无后续状态'); return; }
    t.status = next;
    t.statusKey = TASK_STATUS_KEY[next] || 'todo';
    t.recent = '刚刚';
    saveTaskStatus(id, next);
    renderRequirements();
    showToast(t.id + ' 已流转为「' + next + '」');
  }
  function advanceBugStatus(id) {
    var b = null;
    BUGS.forEach(function (x) { if (x.id === id) b = x; });
    if (!b) return;
    var next = BUG_FLOW[b.status];
    if (!next) { showToast('该 Bug 已关闭，无后续状态'); return; }
    b.status = next;
    b.pill = BUG_PILL[next] || '';
    b.updated = '刚刚';
    saveBugStatus(id, next);
    renderRequirements();
    showToast(b.id + ' 已流转为「' + next + '」');
  }

  function findReq(id) {
    for (var i = 0; i < REQUIREMENTS.length; i++) {
      if (REQUIREMENTS[i].id === id) return REQUIREMENTS[i];
    }
    return null;
  }

  function reqPill(status) {
    return '<span class="pill ' + (REQ_STATUS_CLASS[status] || '') + '"><i></i>' + status + '</span>';
  }

  function reqPrio(priority) {
    return '<span class="prio ' + priority.toLowerCase() + '">' + priority + '</span>';
  }

  function reqCounts() {
    var c = { '全部': REQUIREMENTS.length };
    REQUIREMENTS.forEach(function (r) {
      c[r.status] = (c[r.status] || 0) + 1;
    });
    return c;
  }

  function getFilteredReqs() {
    var q = (document.getElementById('req-search').value || '').trim().toLowerCase();
    var project = document.getElementById('req-filter-project').value;
    var priority = document.getElementById('req-filter-priority').value;
    var owner = document.getElementById('req-filter-owner').value;
    var list = REQUIREMENTS.filter(function (r) {
      if (reqStatusFilter !== '全部' && r.status !== reqStatusFilter) return false;
      if (project && r.project !== project) return false;
      if (priority && r.priority !== priority) return false;
      if (owner && r.owner !== owner) return false;
      if (q) {
        var hay = (r.id + ' ' + r.title + ' ' + r.project + ' ' + r.source).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    var sort = document.getElementById('req-sort').value;
    if (sort === 'priority') {
      list.sort(function (a, b) {
        if (a.priority !== b.priority) return a.priority < b.priority ? -1 : 1;
        return a.ago - b.ago;
      });
    } else if (sort === 'ai') {
      list.sort(function (a, b) { return a.ai - b.ai || a.ago - b.ago; });
    } else {
      list.sort(function (a, b) { return a.ago - b.ago; });
    }
    return list;
  }

  function workFilterValues() {
    return {
      q: (document.getElementById('req-search').value || '').trim().toLowerCase(),
      project: document.getElementById('req-filter-project').value,
      priority: document.getElementById('req-filter-priority').value,
      owner: document.getElementById('req-filter-owner').value,
      sort: document.getElementById('req-sort').value
    };
  }

  function getFilteredTasks() {
    var f = workFilterValues();
    var list = DEV_TASKS.filter(function (t) {
      if (reqStatusFilter !== '全部' && t.status !== reqStatusFilter) return false;
      if (f.project && workProjectOfTask(t) !== f.project) return false;
      if (f.priority && t.priority !== f.priority) return false;
      if (f.owner && t.owner !== f.owner) return false;
      if (f.q) {
        var hay = (t.id + ' ' + t.title + ' ' + t.owner + ' ' + t.req + ' ' + workProjectOfTask(t)).toLowerCase();
        if (hay.indexOf(f.q) === -1) return false;
      }
      return true;
    });
    if (f.sort === 'priority') {
      list.sort(function (a, b) { return a.priority < b.priority ? -1 : a.priority > b.priority ? 1 : 0; });
    }
    return list;
  }

  function getFilteredBugs() {
    var f = workFilterValues();
    var list = BUGS.filter(function (b) {
      if (reqStatusFilter !== '全部' && b.status !== reqStatusFilter) return false;
      if (f.project && workProjectOfBug(b) !== f.project) return false;
      if (f.priority && b.p !== f.priority) return false;
      if (f.owner && b.owner !== f.owner) return false;
      if (f.q) {
        var hay = (b.id + ' ' + b.title + ' ' + b.module + ' ' + b.owner + ' ' + b.req + ' ' + workProjectOfBug(b)).toLowerCase();
        if (hay.indexOf(f.q) === -1) return false;
      }
      return true;
    });
    if (f.sort === 'priority') {
      list.sort(function (a, b) { return a.p < b.p ? -1 : a.p > b.p ? 1 : 0; });
    }
    return list;
  }

  function taskCounts() {
    var c = { '全部': DEV_TASKS.length };
    DEV_TASKS.forEach(function (t) { c[t.status] = (c[t.status] || 0) + 1; });
    return c;
  }
  function bugCounts() {
    var c = { '全部': BUGS.length };
    BUGS.forEach(function (b) { c[b.status] = (c[b.status] || 0) + 1; });
    return c;
  }

  function reqPagedData() {
    var list = getFilteredReqs();
    var pages = Math.max(1, Math.ceil(list.length / REQ_PAGE_SIZE));
    if (reqPage > pages) reqPage = pages;
    if (reqPage < 1) reqPage = 1;
    var start = (reqPage - 1) * REQ_PAGE_SIZE;
    return { list: list, pages: pages, pageItems: list.slice(start, start + REQ_PAGE_SIZE) };
  }

  function selectedReqIds() {
    return Object.keys(reqSelected).filter(function (id) { return reqSelected[id]; });
  }

  function clearReqSelection() {
    reqSelected = {};
    document.getElementById('req-batch').hidden = true;
    document.getElementById('req-selected-count').textContent = '0';
    document.getElementById('req-batch-status').value = '';
    document.querySelectorAll('[data-req-check]').forEach(function (cb) {
      cb.checked = false;
      var tr = cb.closest('tr');
      if (tr) tr.classList.remove('selected');
    });
    var all = document.getElementById('req-check-all');
    if (all) { all.checked = false; all.indeterminate = false; }
  }

  function updateBatchBar() {
    var n = selectedReqIds().length;
    document.getElementById('req-batch').hidden = n === 0;
    document.getElementById('req-selected-count').textContent = n;
  }

  function updateCheckAll() {
    var ids = reqPagedData().pageItems.map(function (r) { return r.id; });
    var all = document.getElementById('req-check-all');
    if (!all) return;
    if (!ids.length) {
      all.checked = false;
      all.indeterminate = false;
      return;
    }
    var sel = ids.filter(function (id) { return reqSelected[id]; }).length;
    all.checked = sel === ids.length;
    all.indeterminate = sel > 0 && sel < ids.length;
  }

  function workKpiHTML() {
    if (WORK_TYPE === 'req') {
      var c = reqCounts();
      return '<div class="kpi"><div class="label">需求总数</div><div class="value">' + c['全部'] + '</div><div class="delta">跨 6 个项目 · 本周新增 6 条</div></div>' +
        '<div class="kpi"><div class="label">待澄清</div><div class="value">' + (c['待澄清'] || 0) + '</div><div class="delta warn">2 条超过 2 天未澄清</div></div>' +
        '<div class="kpi"><div class="label">进行中</div><div class="value">' + (c['进行中'] || 0) + '</div><div class="delta up">3 条由 Agent 执行中</div></div>' +
        '<div class="kpi"><div class="label">待验收</div><div class="value">' + (c['待验收'] || 0) + '</div><div class="delta">建议今日完成验收</div></div>';
    }
    if (WORK_TYPE === 'task') {
      var t = taskCounts();
      return '<div class="kpi"><div class="label">任务总数</div><div class="value">' + t['全部'] + '</div><div class="delta">复用项目任务 · 支持状态流转</div></div>' +
        '<div class="kpi"><div class="label">待办</div><div class="value">' + (t['待办'] || 0) + '</div><div class="delta warn">等待开始</div></div>' +
        '<div class="kpi"><div class="label">AI 执行中</div><div class="value">' + (t['AI 执行中'] || 0) + '</div><div class="delta up">Agent 正在执行</div></div>' +
        '<div class="kpi"><div class="label">待审核</div><div class="value">' + (t['待审核'] || 0) + '</div><div class="delta">等待负责人审核</div></div>';
    }
    var b = bugCounts();
    return '<div class="kpi"><div class="label">Bug 总数</div><div class="value">' + b['全部'] + '</div><div class="delta">复用项目 Bug · 支持状态流转</div></div>' +
      '<div class="kpi"><div class="label">待修复</div><div class="value">' + (b['待修复'] || 0) + '</div><div class="delta bad">需尽快处理</div></div>' +
      '<div class="kpi"><div class="label">处理中</div><div class="value">' + (b['处理中'] || 0) + '</div><div class="delta warn">正在修复</div></div>' +
      '<div class="kpi"><div class="label">已修复</div><div class="value">' + (b['已修复'] || 0) + '</div><div class="delta up">待回归关闭</div></div>';
  }

  function workStatusTabsHTML(counts) {
    var statuses = WORK_TYPE === 'req' ? ['全部', '待澄清', '已澄清', '进行中', '待验收', '已验收']
      : WORK_TYPE === 'task' ? ['全部', '待办', 'AI 执行中', '待审核', '完成']
      : ['全部', '待确认', '待修复', '处理中', '已修复', '已关闭'];
    return statuses.map(function (s) {
      return '<button class="' + (reqStatusFilter === s ? 'active' : '') + '" data-req-status="' + s + '">' + s +
        ' <span class="count">' + (counts[s] || 0) + '</span></button>';
    }).join('');
  }

  function renderWorkSortOptions() {
    var el = document.getElementById('req-sort');
    if (!el) return;
    var current = el.value;
    var opts = WORK_TYPE === 'req'
      ? [['updated', '最近更新'], ['priority', '优先级'], ['ai', '澄清度（低 → 高）']]
      : [['updated', '最近更新'], ['priority', '优先级']];
    el.innerHTML = opts.map(function (o) {
      return '<option value="' + o[0] + '">' + o[1] + '</option>';
    }).join('');
    var valid = opts.some(function (o) { return o[0] === current; });
    el.value = valid ? current : 'updated';
  }

  function workTableHeadHTML() {
    if (WORK_TYPE === 'task') {
      return '<tr><th>任务</th><th>项目</th><th>优先级</th><th>状态</th><th>负责人</th><th>关联需求</th><th>更新时间</th><th>操作</th></tr>';
    }
    if (WORK_TYPE === 'bug') {
      return '<tr><th>Bug</th><th>模块</th><th>优先级</th><th>状态</th><th>负责人</th><th>关联需求</th><th>更新时间</th><th>操作</th></tr>';
    }
    return '<tr><th><input type="checkbox" class="req-check" id="req-check-all" aria-label="全选当前需求"></th>' +
      '<th>需求</th><th>项目</th><th>优先级</th><th>状态</th><th>负责人</th><th>关联任务</th><th>更新时间</th><th></th></tr>';
  }

  function workEmptyRow(label) {
    return '<tr><td colspan="' + (WORK_TYPE === 'req' ? 9 : 8) + '" class="req-pool-empty">' + label + '</td></tr>';
  }

  function taskRowHTML(t) {
    var next = TASK_FLOW[t.status];
    var project = workProjectOfTask(t);
    return '<tr class="work-row">' +
      '<td><div class="req-cell"><div class="title">' + t.title + '</div>' +
        '<div class="sub">' + t.id + ' · 关联 ' + (t.req || '—') + '</div></div></td>' +
      '<td>' + project + '</td>' +
      '<td>' + reqPrio(t.priority) + '</td>' +
      '<td>' + taskStatusPill(t.status) + '</td>' +
      '<td><span class="owner"><span class="avatar sm">' + t.owner.charAt(0) + '</span>' + t.owner + '</span></td>' +
      '<td>' + (t.req || '—') + '</td>' +
      '<td class="muted">' + t.recent + '</td>' +
      '<td><div class="work-actions"><button class="btn sm" data-task-open="' + t.id + '">查看</button>' +
        (next ? '<button class="btn sm" data-task-flow="' + t.id + '" title="流转到 ' + next + '">→ ' + next + '</button>' : '') +
      '</div></td></tr>';
  }

  function bugRowHTML(b) {
    var next = BUG_FLOW[b.status];
    return '<tr class="work-row">' +
      '<td><div class="req-cell"><div class="title">' + b.title + '</div>' +
        '<div class="sub">' + b.id + ' · 报告人 ' + b.reporter + '</div></div></td>' +
      '<td>' + b.module + '</td>' +
      '<td>' + reqPrio(b.p) + '</td>' +
      '<td>' + bugStatusPill(b) + '</td>' +
      '<td><span class="owner"><span class="avatar sm">' + b.owner.charAt(0) + '</span>' + b.owner + '</span></td>' +
      '<td>' + (b.req || '—') + '</td>' +
      '<td class="muted">' + b.updated + '</td>' +
      '<td><div class="work-actions"><button class="btn sm" data-bug-open="' + b.id + '">查看</button>' +
        (next ? '<button class="btn sm" data-bug-flow="' + b.id + '" title="流转到 ' + next + '">→ ' + next + '</button>' : '') +
      '</div></td></tr>';
  }

  function renderRequirements() {
    if (!document.getElementById('work-kpi-grid')) return;
    var rc = reqCounts();
    var tc = taskCounts();
    var bc = bugCounts();
    var countReq = document.getElementById('worktype-count-req');
    var countTask = document.getElementById('worktype-count-task');
    var countBug = document.getElementById('worktype-count-bug');
    if (countReq) countReq.textContent = rc['全部'];
    if (countTask) countTask.textContent = tc['全部'];
    if (countBug) countBug.textContent = bc['全部'];
    document.querySelectorAll('[data-worktype]').forEach(function (b) {
      b.classList.toggle('active', b.dataset.worktype === WORK_TYPE);
    });

    var counts = WORK_TYPE === 'req' ? rc : WORK_TYPE === 'task' ? tc : bc;
    var pageSub = document.getElementById('work-page-sub');
    if (pageSub) {
      pageSub.textContent = WORK_TYPE === 'req'
        ? '跨项目需求总览 · 共 ' + rc['全部'] + ' 条 · 待澄清 ' + (rc['待澄清'] || 0) + ' · 待验收 ' + (rc['待验收'] || 0)
        : WORK_TYPE === 'task'
          ? '跨项目任务总览 · 共 ' + tc['全部'] + ' 条 · 待办 ' + (tc['待办'] || 0) + ' · 待审核 ' + (tc['待审核'] || 0)
          : '跨项目 Bug 总览 · 共 ' + bc['全部'] + ' 个 · 待修复 ' + (bc['待修复'] || 0) + ' · 处理中 ' + (bc['处理中'] || 0);
    }
    var newWrap = document.getElementById('req-new-wrap');
    if (newWrap) newWrap.hidden = WORK_TYPE !== 'req';
    var searchEl = document.getElementById('req-search');
    if (searchEl) {
      searchEl.placeholder = WORK_TYPE === 'req' ? '搜索需求标题 / 编号 / 项目…'
        : WORK_TYPE === 'task' ? '搜索任务标题 / 编号 / 负责人…'
        : '搜索 Bug / 模块 / 负责人…';
    }

    document.getElementById('work-kpi-grid').innerHTML = workKpiHTML();
    document.getElementById('req-status-tabs').innerHTML = workStatusTabsHTML(counts);
    renderWorkSortOptions();

    document.getElementById('work-list-title').textContent =
      WORK_TYPE === 'req' ? '需求列表' : WORK_TYPE === 'task' ? '任务列表' : 'Bug 列表';
    document.getElementById('work-list-hint').textContent =
      WORK_TYPE === 'req' ? '点击行查看详情 · 支持批量流转' : '点击查看详情 · 支持状态流转';
    document.getElementById('work-footnote').textContent =
      WORK_TYPE === 'req'
        ? '需求池 · 数据为 mock · 支持按项目 / 优先级 / 负责人筛选，点击行查看 AI 澄清上下文'
        : WORK_TYPE === 'task'
          ? '任务池 · 复用项目任务数据 · 状态流转会同步到任务详情'
          : 'Bug 工单 · 复用项目 Bug 数据 · 状态流转会同步到工单详情';

    var table = document.querySelector('.req-pool-table');
    if (table) table.classList.toggle('work-items-table', WORK_TYPE !== 'req');
    document.getElementById('work-table-head').innerHTML = workTableHeadHTML();
    var tbody = document.getElementById('req-pool-tbody');
    var total = WORK_TYPE === 'req' ? REQUIREMENTS.length : WORK_TYPE === 'task' ? DEV_TASKS.length : BUGS.length;
    var resultCount = 0;
    var sortNote = '';

    if (WORK_TYPE === 'req') {
      var paged = reqPagedData();
      var list = paged.list;
      resultCount = list.length;
      if (!list.length) {
        tbody.innerHTML = workEmptyRow('没有符合条件的需求，试试调整筛选条件');
      } else {
        tbody.innerHTML = paged.pageItems.map(function (r) {
          var linkedTasks = DEV_TASKS.filter(function (t) { return t.req === r.id; });
          var taskCell = linkedTasks.length
            ? '<div class="req-task-links">' + linkedTasks.map(function (t) {
                return '<button class="task-inline-link" data-task-open="' + t.id + '" title="打开任务 ' + t.id + '">' + t.id + '</button>';
              }).join('') + '</div>'
            : (r.tasks
                ? r.tasks + ' 个任务 · ' + (r.status === '已验收' ? 100 : r.status === '待验收' ? 90 : r.status === '进行中' ? 60 : 20) + '%'
                : '—');
          return '<tr class="req-pool-row' + (reqSelected[r.id] ? ' selected' : '') + '" data-req-row="' + r.id + '">' +
            '<td><input type="checkbox" class="req-check" data-req-check="' + r.id + '"' + (reqSelected[r.id] ? ' checked' : '') + '></td>' +
            '<td><div class="req-cell"><div class="title">' + r.title + '</div>' +
              '<div class="sub">' + r.id + ' · ' + r.source + ' <span class="ai-chip">AI 澄清度 ' + r.ai + '%</span></div></div></td>' +
            '<td>' + r.project + '</td>' +
            '<td>' + reqPrio(r.priority) + '</td>' +
            '<td>' + reqPill(r.status) + '</td>' +
            '<td><span class="owner"><span class="avatar sm">' + r.owner.charAt(0) + '</span>' + r.owner + '</span></td>' +
            '<td class="req-task-cell">' + taskCell + '</td>' +
            '<td class="muted">' + agoLabel(r.ago) + '</td>' +
            '<td><div class="work-actions"><button class="btn sm" data-req-open="' + r.id + '" title="打开需求详情">查看</button>' +
              '<a class="btn sm" data-edit-link href="edit.html#/edit/req/' + r.id + '" target="_blank" rel="noopener" title="编辑需求">编辑</a></div></td>' +
          '</tr>';
        }).join('');
      }
      sortNote = { updated: '按最近更新排序', priority: '按优先级排序', ai: '按 AI 澄清度升序' }[document.getElementById('req-sort').value] || '按最近更新排序';
      renderReqPager(list.length, paged.pages);
      updateBatchBar();
      updateCheckAll();
    } else if (WORK_TYPE === 'task') {
      var tasks = getFilteredTasks();
      resultCount = tasks.length;
      tbody.innerHTML = tasks.length ? tasks.map(taskRowHTML).join('') : workEmptyRow('没有符合条件的任务，试试调整筛选条件');
      document.getElementById('req-pager').innerHTML = '';
      document.getElementById('req-batch').hidden = true;
      sortNote = document.getElementById('req-sort').value === 'priority' ? '按优先级排序' : '按最近更新排序';
    } else {
      var bugs = getFilteredBugs();
      resultCount = bugs.length;
      tbody.innerHTML = bugs.length ? bugs.map(bugRowHTML).join('') : workEmptyRow('没有符合条件的 Bug，试试调整筛选条件');
      document.getElementById('req-pager').innerHTML = '';
      document.getElementById('req-batch').hidden = true;
      sortNote = document.getElementById('req-sort').value === 'priority' ? '按优先级排序' : '按最近更新排序';
    }

    document.getElementById('req-result-count').textContent =
      '共 ' + resultCount + (WORK_TYPE === 'bug' ? ' 个' : ' 条') + (resultCount !== total ? '（已筛选）' : '');
    document.getElementById('req-sort-note').textContent = sortNote;
  }

  function renderReqPager(total, pages) {
    var el = document.getElementById('req-pager');
    if (!el) return;
    if (!total) { el.innerHTML = '<span class="req-pager-total">暂无数据</span>'; return; }
    var start = 1, end = pages;
    if (pages > 7) {
      start = Math.max(1, reqPage - 2);
      end = Math.min(pages, reqPage + 2);
      if (reqPage <= 4) { start = 1; end = 5; }
      if (reqPage >= pages - 3) { start = pages - 4; end = pages; }
    }
    var nums = '';
    if (start > 1) {
      nums += '<button class="btn sm" data-req-page="1">1</button>';
      if (start > 2) nums += '<span class="req-pager-ellipsis">…</span>';
    }
    for (var i = start; i <= end; i++) {
      nums += '<button class="btn sm' + (i === reqPage ? ' primary' : '') + '" data-req-page="' + i + '">' + i + '</button>';
    }
    if (end < pages) {
      if (end < pages - 1) nums += '<span class="req-pager-ellipsis">…</span>';
      nums += '<button class="btn sm" data-req-page="' + pages + '">' + pages + '</button>';
    }
    el.innerHTML = '<span class="req-pager-total">第 ' + reqPage + ' / ' + pages + ' 页 · 每页 ' + REQ_PAGE_SIZE + ' 条</span>' +
      '<div class="req-pager-btns">' +
        '<button class="btn sm" data-req-page="prev"' + (reqPage <= 1 ? ' disabled' : '') + '>上一页</button>' +
        nums +
        '<button class="btn sm" data-req-page="next"' + (reqPage >= pages ? ' disabled' : '') + '>下一页</button>' +
      '</div>';
  }

  function resetReqFilters() {
    document.getElementById('req-search').value = '';
    document.getElementById('req-filter-project').value = '';
    document.getElementById('req-filter-priority').value = '';
    document.getElementById('req-filter-owner').value = '';
    document.getElementById('req-sort').value = 'updated';
    reqStatusFilter = '全部';
    reqPage = 1;
    clearReqSelection();
    renderRequirements();
  }

  var worktypeTabs = document.getElementById('worktype-tabs');
  if (worktypeTabs) {
    worktypeTabs.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-worktype]');
      if (!btn) return;
      WORK_TYPE = btn.dataset.worktype;
      reqStatusFilter = '全部';
      reqPage = 1;
      clearReqSelection();
      var sort = document.getElementById('req-sort');
      if (sort) sort.value = 'updated';
      renderRequirements();
    });
  }

  var reqStatusTabs = document.getElementById('req-status-tabs');
  if (reqStatusTabs) {
    reqStatusTabs.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-req-status]');
      if (!btn) return;
      reqStatusFilter = btn.dataset.reqStatus;
      reqPage = 1;
      clearReqSelection();
      renderRequirements();
    });
  }

  ['req-search'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', function () {
      reqPage = 1;
      clearReqSelection();
      renderRequirements();
    });
  });
  ['req-filter-project', 'req-filter-priority', 'req-filter-owner', 'req-sort'].forEach(function (id) {
    document.getElementById(id).addEventListener('change', function () {
      reqPage = 1;
      clearReqSelection();
      renderRequirements();
    });
  });
  document.getElementById('req-filter-reset').addEventListener('click', resetReqFilters);

  document.addEventListener('change', function (e) {
    if (!e.target || e.target.id !== 'req-check-all') return;
    var visible = reqPagedData().pageItems;
    if (e.target.checked) {
      visible.forEach(function (r) { reqSelected[r.id] = true; });
    } else {
      visible.forEach(function (r) { delete reqSelected[r.id]; });
    }
    renderRequirements();
  });

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-req-page]');
    if (!btn || !document.getElementById('req-pool-tbody')) return;
    var attr = btn.getAttribute('data-req-page');
    var pages = reqPagedData().pages;
    if (attr === 'prev') {
      if (reqPage > 1) reqPage--;
    } else if (attr === 'next') {
      if (reqPage < pages) reqPage++;
    } else {
      reqPage = parseInt(attr, 10) || 1;
    }
    renderRequirements();
    var table = document.querySelector('.req-pool-table');
    if (table && table.scrollIntoView) {
      try { table.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      catch (err) { table.scrollIntoView(); }
    }
  });

  document.addEventListener('click', function (e) {
    var taskFlow = e.target.closest('[data-task-flow]');
    if (taskFlow) { advanceTaskStatus(taskFlow.dataset.taskFlow); return; }
    var bugFlow = e.target.closest('[data-bug-flow]');
    if (bugFlow) { advanceBugStatus(bugFlow.dataset.bugFlow); return; }
  });

  document.getElementById('req-pool-tbody').addEventListener('click', function (e) {
    var openBtn = e.target.closest('[data-req-open]');
    if (openBtn) { openReqTab(openBtn.dataset.reqOpen); return; }
    if (e.target.closest('input,button,a,select,label')) return;
    var tr = e.target.closest('tr[data-req-row]');
    if (tr) openReqDrawer(tr.dataset.reqRow);
  });

  document.getElementById('req-pool-tbody').addEventListener('change', function (e) {
    var cb = e.target.closest('[data-req-check]');
    if (!cb) return;
    var id = cb.dataset.reqCheck;
    if (cb.checked) reqSelected[id] = true;
    else delete reqSelected[id];
    var tr = cb.closest('tr');
    if (tr) tr.classList.toggle('selected', cb.checked);
    updateBatchBar();
    updateCheckAll();
  });

  document.getElementById('req-batch-clear').addEventListener('click', function () {
    clearReqSelection();
    renderRequirements();
  });

  document.getElementById('req-batch-apply').addEventListener('click', function () {
    var target = document.getElementById('req-batch-status').value;
    var ids = selectedReqIds();
    if (!target) { showToast('请选择要流转的目标状态'); return; }
    if (!ids.length) return;
    ids.forEach(function (id) {
      var r = findReq(id);
      if (r) { r.status = target; r.ago = 0; }
    });
    clearReqSelection();
    renderRequirements();
    if (currentReqId) {
      var cur = findReq(currentReqId);
      if (cur) renderReqDrawer(cur);
    }
    showToast('已将 ' + ids.length + ' 条需求流转为「' + target + '」');
  });

  // ---- 需求详情抽屉 ----
  var REQ_AI_TIPS = {
    '待澄清': '检测到边界条件与验收标准尚未明确，建议先补充异常流程、权限与数据范围。',
    '已澄清': '需求已具备开发条件，可一键生成任务并启动流水线。',
    '进行中': 'Agent 正在执行，最近一次流水线运行成功；建议关注接口联调进度。',
    '待验收': '已生成验收清单，建议重点验证权限、异常路径与数据一致性。',
    '已验收': '验收已通过，交付物已归档；可继续追踪线上反馈。'
  };

  function reqQuestions(req) {
    var list = [
      { q: req.focus, why: '影响范围与规则仍需确认' },
      { q: '异常与边界场景（超时、重复提交、无权限）如何处理？', why: '避免验收阶段返工' },
      { q: '与现有「' + req.project + '」哪些模块存在联动？', why: '确认依赖与回归范围' }
    ];
    (req.extraQuestions || []).forEach(function (q) {
      list.push({ q: q, why: 'AI 补充建议' });
    });
    return list;
  }

  function reqCriteriaList(req) {
    var list = [
      '「' + req.title + '」主流程可完整走通，关键字段校验生效',
      '异常与超时场景有明确提示，且可恢复到正常状态',
      '无权限用户无法查看或操作相关数据',
      '相关操作留痕，可在审计日志中检索'
    ];
    (req.extraCriteria || []).forEach(function (c) { list.push(c); });
    return list;
  }

  function reqLinkedTasksHTML(req) {
    var list = DEV_TASKS.filter(function (t) { return t.req === req.id; });
    if (!list.length) return '<div class="hint">暂无系统任务关联</div>';
    return '<div class="req-linked-tasks">' + list.map(function (t) {
      var cls = t.statusKey === 'doing' ? 'info' : t.statusKey === 'review' ? 'warn' : t.statusKey === 'done' ? 'ok' : '';
      return '<button class="task-link-row" data-task-open="' + t.id + '" title="打开任务">' +
        '<span class="rid">' + t.id + '</span><span class="t">' + t.title + '</span>' +
        '<span class="pill ' + cls + '"><i></i>' + t.status + '</span>' +
        '<span class="task-link-open">↗</span></button>';
    }).join('') + '</div>';
  }

  function reqTasksHTML(req) {
    if (!req.tasks) {
      return '<div class="req-tasks"><div class="req-task" style="justify-content:center;color:var(--muted)">尚未拆解任务 · 澄清后可自动生成</div></div>';
    }
    var names = ['接口与数据模型', '页面与交互', '自动化测试'];
    var agents = ['后端工程师 Agent', '前端工程师 Agent', '测试工程师 Agent'];
    var states;
    if (req.status === '已验收') {
      states = [['已完成', 'done'], ['已完成', 'done'], ['已完成', 'done']];
    } else if (req.status === '待验收') {
      states = [['已完成', 'done'], ['已完成', 'done'], ['待验收', '']];
    } else if (req.status === '进行中') {
      states = [['已完成', 'done'], ['进行中', 'doing'], ['待办', '']];
    } else {
      states = [['待办', ''], ['待办', ''], ['待办', '']];
    }
    var rows = '';
    for (var i = 0; i < req.tasks; i++) {
      rows += '<div class="req-task"><span class="t">' + names[i] + '</span>' +
        '<span class="who">' + agents[i] + '</span>' +
        '<span class="st ' + states[i][1] + '">' + states[i][0] + '</span></div>';
    }
    return '<div class="req-tasks">' + rows + '</div>';
  }

  function reqTimelineHTML(req) {
    var steps = ['待澄清', '已澄清', '进行中', '待验收', '已验收'];
    var idx = steps.indexOf(req.status);
    return '<ul class="req-timeline">' + steps.map(function (s, i) {
      var cls = i < idx ? 'done' : (i === idx ? 'active' : '');
      var note = i < idx ? '已完成' : (i === idx ? '当前状态' : '待流转');
      return '<li class="' + cls + '"><span class="dot"></span>' + s +
        ' <span style="font-weight:400;color:var(--muted)">· ' + note + '</span></li>';
    }).join('') + '</ul>';
  }

  function renderReqDrawer(req) {
    var head = document.getElementById('req-drawer-head');
    var body = document.getElementById('req-drawer-body');
    var foot = document.getElementById('req-drawer-foot');

    head.innerHTML =
      '<div class="h-main">' +
        '<div class="req-drawer-top">' +
          '<span class="rid">' + req.id + '</span>' +
          reqPill(req.status) + reqPrio(req.priority) +
        '</div>' +
        '<div class="req-drawer-title" id="req-drawer-title">' + req.title + '</div>' +
      '</div>' +
      '<button class="icon-btn" data-req-close aria-label="关闭需求详情">✕</button>';

    var answered = req.status !== '待澄清';
    var linkedTaskCount = DEV_TASKS.filter(function (t) { return t.req === req.id; }).length;
    var questions = reqQuestions(req).map(function (item, i) {
      return '<div class="req-question' + (answered ? ' answered' : '') + '">' +
        '<span class="q-n">' + (answered ? '✓' : (i + 1)) + '</span>' +
        '<div class="q-body">' + item.q +
          '<small>' + (answered ? '已确认 · ' + req.owner : item.why) + '</small></div></div>';
    }).join('');

    var criteria = reqCriteriaList(req).map(function (text, i) {
      var done = req.acDone && req.acDone[i];
      return '<li class="' + (done ? 'done' : '') + '" data-req-ac="' + i + '">' +
        '<span class="box">✓</span><span>' + text + '</span></li>';
    }).join('');

    body.innerHTML =
      '<div class="drawer-section">' +
        '<div class="req-meta-grid">' +
          '<div><div class="k">所属项目</div><div class="v">' + req.project + '</div></div>' +
          '<div><div class="k">负责人</div><div class="v">' + req.owner + '</div></div>' +
          '<div><div class="k">来源</div><div class="v">' + req.source + '</div></div>' +
          '<div><div class="k">更新时间</div><div class="v">' + agoLabel(req.ago) + '</div></div>' +
          '<div><div class="k">关联任务</div><div class="v">' +
            (linkedTaskCount ? linkedTaskCount + ' 个关联任务'
              : (req.devTasks && req.devTasks.length ? req.devTasks.length + ' 个开发任务' : (req.tasks ? req.tasks + ' 个' : '尚未拆解'))) +
          '</div></div>' +
          '<div><div class="k">优先级</div><div class="v">' + reqPrio(req.priority) + '</div></div>' +
        '</div>' +
      '</div>' +
      '<div class="drawer-section">' +
        '<h4>需求描述</h4><p class="req-desc">' + req.desc + '</p>' +
      '</div>' +
      '<div class="drawer-section">' +
        '<h4>原型图</h4>' + reqProtoSectionHTML(req) +
      '</div>' +
      '<div class="drawer-section">' +
        '<div class="req-ai">' +
          '<div class="req-ai-head"><b>✦ AI 澄清助手</b>' +
            '<span class="req-ai-score">' + req.ai + '<small>%</small></span></div>' +
          '<div class="req-ai-bar"><i style="width:' + req.ai + '%"></i></div>' +
          '<p class="req-ai-tip">' + (REQ_AI_TIPS[req.status] || REQ_AI_TIPS['待澄清']) + '</p>' +
          '<div class="req-ai-actions">' +
            '<button class="btn sm" data-req-ai="question">✦ 补充澄清问题</button>' +
            '<button class="btn sm" data-req-ai="criteria">✦ 生成验收标准</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="drawer-section">' +
        '<h4>澄清问题 · ' + reqQuestions(req).length + ' 条</h4>' +
        '<div class="req-questions">' + questions + '</div>' +
      '</div>' +
      '<div class="drawer-section">' +
        '<h4>验收标准 · 点击勾选</h4>' +
        '<ul class="req-ac">' + criteria + '</ul>' +
      '</div>' +
      (req.devTasks && req.devTasks.length
        ? '<div class="drawer-section">' +
            '<h4>开发任务 · ' + devTaskDoneCount(req) + ' / ' + req.devTasks.length + ' 完成</h4>' +
            reqDevTasksHTML(req) +
          '</div>'
        : '<div class="drawer-section">' +
            '<h4>关联任务</h4>' + reqTasksHTML(req) +
          '</div>') +
      '<div class="drawer-section">' +
        '<h4>系统任务 · ' + linkedTaskCount + '（点击打开任务）</h4>' + reqLinkedTasksHTML(req) +
      '</div>' +
      '<div class="drawer-section">' +
        '<h4>状态流转</h4>' + reqTimelineHTML(req) +
      '</div>';

    var next = { '待澄清': '已澄清', '已澄清': '进行中', '进行中': '待验收', '待验收': '已验收' }[req.status];
    var nextLabel = { '待澄清': '标记已澄清', '已澄清': '开始开发', '进行中': '提交验收', '待验收': '验收通过' }[req.status];
    var revertBtn = req.status === '待澄清' ? '' :
      '<button class="btn sm" data-req-revert="待澄清">' +
        (req.status === '已验收' ? '重新打开' : '退回澄清') + '</button>';
    var primary = next
      ? '<button class="btn sm primary" data-req-transition="' + next + '">' + nextLabel + '</button>'
      : '<button class="btn sm primary" disabled>已验收完成</button>';

    var tasksIncomplete = req.status === '进行中' && req.devTasks && req.devTasks.length &&
      devTaskDoneCount(req) < req.devTasks.length;
    if (tasksIncomplete) {
      primary = '<button class="btn sm primary" disabled title="开发任务完成后才能提交验收">提交验收</button>';
    }

    var protoBlocked = req.project === PROTO.projectName && !req.protoMergedVersion;
    if (req.status === '已澄清' && protoBlocked) {
      primary = '<button class="btn sm primary" disabled title="原型 PR 合并后才能开始开发">开始开发</button>';
    }

    foot.innerHTML =
      '<div class="hint">状态：' + req.status + ' · 更新于 ' + agoLabel(req.ago) +
        (tasksIncomplete ? ' · 开发任务未全部完成' : '') +
        (req.status === '已澄清' && protoBlocked ? ' · 原型未合并' : '') + '</div>' +
      '<div class="actions">' + revertBtn +
        '<button class="btn sm" data-req-close>关闭</button>' + primary +
      '</div>';
    scheduleProtoEmbedFit();
  }

  function reqDetailVisible() {
    return !!(reqDetailView && !reqDetailView.hidden && document.getElementById('req-detail-page'));
  }

  // 需求详情独立页
  function renderReqDetailPage(id) {
    var root = document.getElementById('req-detail-page');
    if (!root) return;
    var req = findReq(id) || getReq(id);
    if (!req) {
      root.innerHTML = '<div class="task-detail-wrap"><div class="task-detail-back"><a href="#/requirements">← 返回需求池</a></div>' +
        '<div class="card"><div class="card-body"><div class="hint">未找到需求 ' + escHTML(id) + '</div></div></div></div>';
      return;
    }
    currentReqId = req.id;
    var linkedTasks = DEV_TASKS.filter(function (t) { return t.req === req.id; });
    var next = { '待澄清': '已澄清', '已澄清': '进行中', '进行中': '待验收', '待验收': '已验收' }[req.status];
    var nextLabel = { '待澄清': '标记已澄清', '已澄清': '开始开发', '进行中': '提交验收', '待验收': '验收通过' }[req.status];
    var revertBtn = req.status === '待澄清' ? '' :
      '<button class="btn" data-req-revert="待澄清">' + (req.status === '已验收' ? '重新打开' : '退回澄清') + '</button>';
    var primary = next
      ? '<button class="btn primary" data-req-transition="' + next + '">' + nextLabel + '</button>'
      : '<button class="btn primary" disabled>已验收完成</button>';
    var tasksIncomplete = req.status === '进行中' && req.devTasks && req.devTasks.length &&
      devTaskDoneCount(req) < req.devTasks.length;
    if (tasksIncomplete) {
      primary = '<button class="btn primary" disabled title="开发任务完成后才能提交验收">提交验收</button>';
    }
    var protoBlocked = req.project === PROTO.projectName && !req.protoMergedVersion;
    if (req.status === '已澄清' && protoBlocked) {
      primary = '<button class="btn primary" disabled title="原型 PR 合并后才能开始开发">开始开发</button>';
    }

    var answered = req.status !== '待澄清';
    var questions = reqQuestions(req).map(function (item, i) {
      return '<div class="req-question' + (answered ? ' answered' : '') + '">' +
        '<span class="q-n">' + (answered ? '✓' : (i + 1)) + '</span>' +
        '<div class="q-body">' + item.q +
        '<small>' + (answered ? '已确认 · ' + req.owner : item.why) + '</small></div></div>';
    }).join('');

    var criteria = reqCriteriaList(req).map(function (text, i) {
      var done = req.acDone && req.acDone[i];
      return '<li class="' + (done ? 'done' : '') + '" data-req-ac="' + i + '">' +
        '<span class="box">✓</span><span>' + text + '</span></li>';
    }).join('');

    var head = '<div class="task-detail-head">' +
      '<div class="task-detail-main">' +
        '<div class="task-detail-top"><span class="rid">' + req.id + '</span>' + reqPill(req.status) + reqPrio(req.priority) + '</div>' +
        '<h1>' + req.title + '</h1>' +
        '<div class="task-detail-sub">' + req.project + ' · 负责人 ' + req.owner + ' · 更新于 ' + agoLabel(req.ago) + '</div>' +
      '</div>' +
      '<div class="task-detail-actions">' + revertBtn + primary + '</div>' +
    '</div>';

    var metaCard = '<div class="card task-detail-card"><div class="card-head"><h3>基本信息</h3></div>' +
      '<div class="card-body"><div class="detail-grid">' +
        detailItem('所属项目', escHTML(req.project)) +
        detailItem('负责人', escHTML(req.owner)) +
        detailItem('来源', escHTML(req.source)) +
        detailItem('更新时间', agoLabel(req.ago)) +
        detailItem('优先级', reqPrio(req.priority)) +
        detailItem('关联任务', linkedTasks.length ? linkedTasks.length + ' 个任务' : (req.tasks ? req.tasks + ' 个' : '尚未拆解')) +
      '</div></div></div>';

    var descCard = '<div class="card task-detail-card"><div class="card-head"><h3>需求描述</h3></div>' +
      '<div class="card-body"><p class="req-desc">' + req.desc + '</p></div></div>';

    var protoCard = '<div class="card task-detail-card"><div class="card-head"><h3>原型图</h3></div>' +
      '<div class="card-body">' + reqProtoSectionHTML(req) + '</div></div>';

    var questionCard = '<div class="card task-detail-card"><div class="card-head"><h3>澄清问题</h3>' +
      '<span class="hint">' + reqQuestions(req).length + ' 条</span></div>' +
      '<div class="card-body"><div class="req-questions">' + questions + '</div></div></div>';

    var criteriaCard = '<div class="card task-detail-card"><div class="card-head"><h3>验收标准</h3>' +
      '<span class="hint">点击勾选</span></div>' +
      '<div class="card-body"><ul class="req-ac">' + criteria + '</ul></div></div>';

    var aiCard = '<div class="card task-detail-card"><div class="card-head"><h3>AI 澄清助手</h3>' +
      '<span class="hint">澄清度 ' + req.ai + '%</span></div>' +
      '<div class="card-body"><div class="req-ai">' +
        '<div class="req-ai-bar"><i style="width:' + req.ai + '%"></i></div>' +
        '<p class="req-ai-tip">' + (REQ_AI_TIPS[req.status] || REQ_AI_TIPS['待澄清']) + '</p>' +
        '<div class="req-ai-actions">' +
          '<button class="btn sm" data-req-ai="question">✦ 补充澄清问题</button>' +
          '<button class="btn sm" data-req-ai="criteria">✦ 生成验收标准</button>' +
        '</div>' +
      '</div></div></div>';

    var taskTotal = linkedTasks.length + ((req.devTasks && req.devTasks.length) ? req.devTasks.length : 0);
    var tasksCard = '<div class="card task-detail-card"><div class="card-head"><h3>关联任务</h3>' +
      '<span class="hint">' + taskTotal + ' 项</span></div><div class="card-body">' +
      '<div class="detail-title">系统任务 · ' + linkedTasks.length + '</div>' + reqLinkedTasksHTML(req) +
      (req.devTasks && req.devTasks.length
        ? '<div class="detail-title">开发任务 · ' + devTaskDoneCount(req) + ' / ' + req.devTasks.length + ' 完成</div>' + reqDevTasksHTML(req)
        : '') +
      '</div></div>';

    var flowCard = '<div class="card task-detail-card"><div class="card-head"><h3>状态流转</h3></div>' +
      '<div class="card-body">' + reqTimelineHTML(req) + '</div></div>';

    root.innerHTML = '<div class="task-detail-wrap">' +
      '<div class="task-detail-back"><a href="#/requirements">← 返回需求池</a></div>' +
      head +
      '<div class="task-detail-grid"><div class="task-detail-left">' +
        descCard + protoCard + questionCard + criteriaCard +
      '</div><div class="task-detail-right">' +
        metaCard + aiCard + tasksCard + flowCard +
      '</div></div></div>';
    scheduleProtoEmbedFit(root);
  }

  // 右侧抽屉宽度拖拽（需求详情 / 成员 / 流水线日志）
  function initDrawerResizers() {
    var panels = document.querySelectorAll('.req-drawer-panel, .member-drawer-panel, .pipeline-log-panel');
    Array.prototype.forEach.call(panels, function (panel) {
      var type = panel.classList.contains('req-drawer-panel') ? 'req'
        : panel.classList.contains('member-drawer-panel') ? 'member' : 'pipeline';
      var key = 'crm.drawerWidth.' + type;
      var group = document.querySelectorAll(
        type === 'req' ? '.req-drawer-panel' : type === 'member' ? '.member-drawer-panel' : '.pipeline-log-panel'
      );
      var saved = lsGet(key);
      if (saved) {
        var savedW = Math.max(360, Math.min(window.innerWidth - 80, saved)) + 'px';
        Array.prototype.forEach.call(group, function (p) { p.style.width = savedW; });
      }
      var rz = panel.querySelector('#req-drawer-resizer, .drawer-resizer');
      if (!rz) {
        rz = document.createElement('div');
        rz.className = 'drawer-resizer';
        rz.title = '拖拽调整宽度';
        panel.insertBefore(rz, panel.firstChild);
      }
      if (rz.dataset.drawerBound) return;
      rz.dataset.drawerBound = '1';
      rz.addEventListener('pointerdown', function (e) {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        var startX = e.clientX;
        var startW = panel.offsetWidth;
        var moved = false;
        document.body.classList.add('drawer-resizing');
        function move(ev) {
          moved = true;
          var w = Math.max(360, Math.min(window.innerWidth - 80, startW + (startX - ev.clientX))) + 'px';
          Array.prototype.forEach.call(group, function (p) { p.style.width = w; });
          fitReqProtoEmbeds(document);
        }
        function up() {
          document.removeEventListener('pointermove', move);
          document.removeEventListener('pointerup', up);
          document.removeEventListener('pointercancel', up);
          document.body.classList.remove('drawer-resizing');
          if (moved) lsSet(key, panel.offsetWidth);
        }
        document.addEventListener('pointermove', move);
        document.addEventListener('pointerup', up);
        document.addEventListener('pointercancel', up);
      });
    });
  }
  initDrawerResizers();

  function openReqDrawer(id) {
    var req = findReq(id);
    if (!req) return;
    currentReqId = id;
    renderReqDrawer(req);
    reqDrawer.hidden = false;
    syncBodyScroll();
    scheduleProtoEmbedFit();
  }

  // 项目详情 · 需求「查看详情」悬浮窗（数据来自项目内 REQS）
  function openProjectReqDetail(id) {
    var req = getReq(id);
    if (!req) return;
    var c = ensureClarify(req);
    var verSel = document.getElementById('proj-ver-select');
    var version = verSel ? verSel.value : (document.body.getAttribute('data-proj-version') || 'v1.2');
    var facts = typeof c.facts === 'function' ? c.facts(c.answers) : (c.facts || []);
    var caps = typeof c.ac === 'function' ? c.ac(c.answers) : (c.ac || []);
    var qs = c.questions || [];
    var head = document.getElementById('req-drawer-head');
    var body = document.getElementById('req-drawer-body');
    var foot = document.getElementById('req-drawer-foot');

    head.innerHTML =
      '<div class="h-main">' +
        '<div class="req-drawer-top">' +
          '<span class="rid">' + req.id + '</span>' +
          statusPillHTML(req) +
          '<span class="prio ' + req.p.toLowerCase() + '">' + req.p + '</span>' +
        '</div>' +
        '<div class="req-drawer-title" id="req-drawer-title">' + req.title + '</div>' +
      '</div>' +
      '<button class="icon-btn" data-req-close aria-label="关闭需求详情">✕</button>';

    var factsHTML = facts.map(function (f) {
      return '<div><div class="k">' + f[0] + '</div><div class="v">' + f[1] + '</div></div>';
    }).join('');

    var qHTML = qs.map(function (q, i) {
      var answered = isAnswered(c, q);
      return '<div class="req-question' + (answered ? ' answered' : '') + '">' +
        '<span class="q-n">' + (answered ? '✓' : (i + 1)) + '</span>' +
        '<div class="q-body">' + q.title +
          '<small>' + (answered ? '已确认 · ' + c.answers[q.id] : q.why) + '</small></div></div>';
    }).join('');

    var acHTML = caps.map(function (t) {
      return '<li><span>' + t + '</span></li>';
    }).join('');

    var linkedTasks = DEV_TASKS.filter(function (t) { return t.req === req.id; });
    var linkedDone = linkedTasks.filter(function (t) { return t.statusKey === 'done'; }).length;
    var tasksHTML =
      '<div class="drawer-section">' +
        '<h4>关联任务 · ' + (linkedTasks.length ? linkedDone + ' / ' + linkedTasks.length + ' 完成' : '0 个') + '</h4>' +
        reqLinkedTasksHTML(req) +
      '</div>';

    body.innerHTML =
      '<div class="drawer-section"><div class="req-meta-grid">' +
        '<div><div class="k">所属项目</div><div class="v">企业级 CRM 重构</div></div>' +
        '<div><div class="k">负责人</div><div class="v">' + req.owner + '</div></div>' +
        '<div><div class="k">优先级</div><div class="v">' + req.p + '</div></div>' +
        '<div><div class="k">状态</div><div class="v">' + req.status + '</div></div>' +
        '<div><div class="k">验收时间</div><div class="v">' + req.accept + '</div></div>' +
        '<div><div class="k">当前版本</div><div class="v">' + version + '</div></div>' +
      '</div></div>' +
      (facts.length ? '<div class="drawer-section"><h4>澄清信息</h4><div class="req-meta-grid">' + factsHTML + '</div></div>' : '') +
      (qs.length ? '<div class="drawer-section"><h4>澄清问题 · ' + qs.length + ' 条</h4><div class="req-questions">' + qHTML + '</div></div>' : '') +
      (caps.length ? '<div class="drawer-section"><h4>验收标准 · ' + caps.length + ' 条</h4><ul class="req-ac-readonly">' + acHTML + '</ul></div>' : '') +
      tasksHTML;

    foot.innerHTML =
      '<div class="hint">' + req.id + ' · ' + req.status + ' · 版本 ' + version + '</div>' +
      '<div class="actions">' +
        '<button class="btn sm" data-req-close>关闭</button>' +
        '<button class="btn sm primary" data-req-assign="' + req.id + '">指定任务</button>' +
      '</div>';

    currentReqId = id;
    reqDrawer.hidden = false;
    syncBodyScroll();
    scheduleProtoEmbedFit();
  }

  function closeReqDrawer() {
    reqDrawer.hidden = true;
    currentReqId = null;
    syncBodyScroll();
  }

  function transitionReq(id, status) {
    var req = findReq(id);
    if (!req) return;
    req.status = status;
    req.ago = 0;
    renderRequirements();
    if (currentReqId === id) renderReqDrawer(req);
    if (reqDetailVisible()) renderReqDetailPage(id);
    showToast(req.id + ' 已流转为「' + status + '」');
  }

  function boostReqAI(kind) {
    var req = findReq(currentReqId);
    if (!req) return;
    if (kind === 'question') {
      req.extraQuestions = req.extraQuestions || [];
      var q = '上线后如何监控「' + req.title + '」的关键指标与异常？';
      if (req.extraQuestions.indexOf(q) === -1) req.extraQuestions.push(q);
      req.ai = Math.min(100, req.ai + 6);
      showToast('AI 已补充 1 条澄清问题');
    } else {
      req.extraCriteria = req.extraCriteria || [];
      var c = '「' + req.title + '」的关键指标可在项目中查看并触发告警';
      if (req.extraCriteria.indexOf(c) === -1) req.extraCriteria.push(c);
      req.ai = Math.min(100, req.ai + 5);
      showToast('AI 已补充 1 条验收标准');
    }
    renderRequirements();
    renderReqDrawer(req);
    if (reqDetailVisible()) renderReqDetailPage(req.id);
  }

  // ---- 新建需求弹窗 ----
  function openReqNewModal() {
    document.getElementById('req-new-name').value = '';
    document.getElementById('req-new-desc').value = '';
    var projectFilter = document.getElementById('req-filter-project').value;
    if (projectFilter) {
      var sel = document.getElementById('req-new-project');
      Array.prototype.forEach.call(sel.options, function (o) {
        o.selected = o.text === projectFilter;
      });
    }
    reqNewModal.hidden = false;
    syncBodyScroll();
    setTimeout(function () { document.getElementById('req-new-name').focus(); }, 60);
  }

  function closeReqNewModal() {
    reqNewModal.hidden = true;
    syncBodyScroll();
  }

  var poolReqNewBtn = document.getElementById('req-new-btn');
  if (poolReqNewBtn) poolReqNewBtn.addEventListener('click', function () { openCreateRoute('requirement'); });

  document.getElementById('req-new-create').addEventListener('click', function () {
    var name = document.getElementById('req-new-name').value.trim();
    if (!name) {
      document.getElementById('req-new-name').focus();
      showToast('请先填写需求标题');
      return;
    }
    var req = {
      id: 'R-' + reqNextNumber++,
      title: name,
      project: document.getElementById('req-new-project').value,
      priority: document.getElementById('req-new-priority').value,
      status: '待澄清',
      owner: document.getElementById('req-new-owner').value,
      source: document.getElementById('req-new-source').value,
      ago: 0,
      tasks: 0,
      ai: 36,
      desc: document.getElementById('req-new-desc').value.trim() || '待补充需求描述与验收标准。',
      focus: '「' + name + '」的目标用户与核心场景是否已明确？'
    };
    REQUIREMENTS.unshift(req);
    closeReqNewModal();
    resetReqFilters();
    openReqDrawer(req.id);
    showToast('需求 ' + req.id + ' 已创建');
  });

  // ---- 抽屉 / 弹窗全局交互 ----
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-req-modal-close]')) { closeReqNewModal(); return; }
    if (e.target.closest('[data-req-close]')) { closeReqDrawer(); return; }
    var aiBtn = e.target.closest('[data-req-ai]');
    if (aiBtn) { boostReqAI(aiBtn.dataset.reqAi); return; }
    var transBtn = e.target.closest('[data-req-transition]');
    if (transBtn) {
      if (currentReqId) transitionReq(currentReqId, transBtn.dataset.reqTransition);
      return;
    }
    var revertBtn = e.target.closest('[data-req-revert]');
    if (revertBtn) {
      if (currentReqId) transitionReq(currentReqId, revertBtn.dataset.reqRevert);
      return;
    }
    var acItem = e.target.closest('[data-req-ac]');
    if (acItem && currentReqId) {
      var req = findReq(currentReqId);
      if (req) {
        req.acDone = req.acDone || {};
        var idx = acItem.dataset.reqAc;
        req.acDone[idx] = !req.acDone[idx];
        acItem.classList.toggle('done', !!req.acDone[idx]);
      }
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (typeof protoAnnModal !== 'undefined' && protoAnnModal && !protoAnnModal.hidden) {
      closeAnnModal();
      return;
    }
    if (typeof taskConfirmModal !== 'undefined' && taskConfirmModal && !taskConfirmModal.hidden) {
      closeTaskConfirm();
      return;
    }
    if (!reqNewModal.hidden) { closeReqNewModal(); return; }
    if (!reqDrawer.hidden) closeReqDrawer();
  });

  function syncBodyScroll() {
    var open = !tplModal.hidden || !reqDrawer.hidden || !reqNewModal.hidden ||
      (typeof protoAnnModal !== 'undefined' && protoAnnModal && !protoAnnModal.hidden) ||
      (typeof taskConfirmModal !== 'undefined' && taskConfirmModal && !taskConfirmModal.hidden) ||
      (typeof releaseModal !== 'undefined' && releaseModal && !releaseModal.hidden) ||
      (typeof releaseDrawer !== 'undefined' && releaseDrawer && !releaseDrawer.hidden) ||
      (typeof settingsModal !== 'undefined' && settingsModal && !settingsModal.hidden) ||
      (typeof logoutModalReady !== 'undefined' && logoutModalReady && document.getElementById('logout-modal') && !document.getElementById('logout-modal').hidden) ||
      (typeof gcpEl !== 'undefined' && gcpEl && !gcpEl.hidden);
    document.body.classList.toggle('modal-open', open);
  }

  // ===== 项目原型 / 标注 / PR / 开发任务 =====
  var currentProjectId = '1';
  var protoPreviewVersion = 'v1.2';
  var protoFocusReqId = '';
  var protoAnnotate = false;
  var protoCurrentPage = 'customers';
  var protoSkipFrame = false;
  var protoZoom = 1;
  var PROTO_PAGE_META = {
    customers: '客户列表',
    opportunities: '商机管理',
    contracts: '合同管理',
    imports: '数据导入',
    permissions: '权限与角色'
  };
  var REQ_PROTO_PAGE = {
    'R-101': 'customers',
    'R-102': 'opportunities',
    'R-103': 'contracts',
    'R-104': 'imports',
    'R-105': 'customers',
    'R-106': 'customers',
    'R-107': 'customers',
    'R-108': 'permissions'
  };
  function protoPageForReq(reqId) {
    return REQ_PROTO_PAGE[reqId] || 'customers';
  }
  function protoAnnPage(a) {
    return a.page || protoPageForReq(a.reqId);
  }
  function protoAnnVersion(a) {
    return a.version || PROTO.currentVersion;
  }
  var pendingAnnPos = null;
  var activeAnnId = null;
  var protoCurrentProject = '1';
  var protoPRSeq = 12;
  var annSeq = 5;
  var taskSeq = 1;
  var taskDraft = [];
  var taskDraftReqId = null;
  var protoAnnModal = document.getElementById('proto-ann-modal');
  var taskConfirmModal = document.getElementById('task-confirm-modal');

  function protoFileUrl(version, reqId) {
    var v = String(version || PROTO.currentVersion).replace(/^v/, '');
    var page = reqId ? protoPageForReq(reqId) : (protoCurrentPage || 'customers');
    return PROTO.fileName + '?v=' + encodeURIComponent(v) + '&page=' + encodeURIComponent(page);
  }

  function nextProtoVersion() {
    var n = parseFloat(PROTO.currentVersion.replace('v', '')) + 0.1;
    return 'v' + n.toFixed(1);
  }

  function devTaskDoneCount(req) {
    if (!req.devTasks) return 0;
    return req.devTasks.filter(function (t) { return t.status === '已完成'; }).length;
  }

  function findReqTask(taskId) {
    var found = null;
    REQUIREMENTS.forEach(function (req) {
      (req.devTasks || []).forEach(function (task) {
        if (task.id === taskId) found = { req: req, task: task };
      });
    });
    return found;
  }

  // ---- 需求抽屉：原型区块 ----
  function fitReqProtoEmbeds(scope) {
    (scope || document).querySelectorAll('[data-proto-embed]').forEach(function (box) {
      var iframe = box.querySelector('iframe');
      if (!iframe) return;
      var w = box.clientWidth;
      if (!w) return;
      var baseW = 1180;
      var baseH = 760;
      var scale = w / baseW;
      if (scale > 1) scale = 1;
      iframe.style.transform = 'scale(' + scale + ')';
      box.style.height = Math.min(420, Math.round(baseH * scale)) + 'px';
    });
  }

  function scheduleProtoEmbedFit(scope) {
    requestAnimationFrame(function () { fitReqProtoEmbeds(scope); });
  }

  window.addEventListener('resize', function () { fitReqProtoEmbeds(document); });

  function reqProtoSectionHTML(req) {
    if (req.project !== PROTO.projectName) {
      return '<div class="proto-blocked">该项目尚未关联原型，原型 PR 与开发任务派发暂未开放。' +
        '<a href="#/prototype/1">查看示例原型 →</a></div>';
    }

    var anns = PROTO.annotations.filter(function (a) { return a.reqId === req.id; });
    var pr = PROTO.pr;
    var prForReq = pr && pr.reqId === req.id ? pr : null;
    var pending = prForReq && prForReq.status === '待审批' ? prForReq : null;
    var pendingOther = pr && pr.status === '待审批' && pr.reqId !== req.id ? pr : null;
    var merged = !!req.protoMergedVersion && !pending;
    var annPreview = anns.length
      ? anns.slice(0, 2).map(function (a) { return a.note; }).join('；')
      : '暂无标注，可在原型上补充需求细节。';

    var pill = pending
      ? '<span class="pill warn"><i></i>PR 待审批</span>'
      : merged
        ? '<span class="pill ok"><i></i>原型已清楚</span>'
        : '<span class="pill"><i></i>待补充原型</span>';

    var viewVersion = merged ? req.protoMergedVersion : PROTO.currentVersion;
    var pageKey = protoPageForReq(req.id);
    var pageLabel = PROTO_PAGE_META[pageKey] || '客户列表';
    var html =
      '<div class="req-proto-card">' +
        '<div class="req-proto-head">' +
          '<div><b>' + pageLabel + ' · 原型 <span style="color:var(--accent)">' + viewVersion + '</span></b>' +
            '<div class="m">' + PROTO.projectName + ' · ' + PROTO.fileName + '</div></div>' +
          pill +
        '</div>' +
        '<div class="req-proto-embed" data-proto-embed>' +
          '<iframe src="' + protoFileUrl(viewVersion, req.id) + '" title="' + pageLabel + ' 原型预览" tabindex="-1" scrolling="no"></iframe>' +
          '<span class="req-proto-embed-tag">' + pageLabel + ' · ' + viewVersion + '</span>' +
        '</div>' +
        '<div class="req-proto-anns"><b>' + anns.length + ' 条标注</b>：' + annPreview + '</div>' +
        '<div class="req-proto-actions">' +
          '<a class="btn sm primary" href="#/prototype/1/' + req.id + '">查看原型</a>' +
          '<a class="btn sm" href="#/prototype/1/' + req.id + '/annotate">在原型中标注</a>' +
          '<a class="btn sm" href="#/prototype/1/' + req.id + '">版本与标注</a>' +
          '<a class="btn sm" href="' + protoFileUrl(viewVersion, req.id) + '" target="_blank" rel="noopener">新标签 ↗</a>' +
        '</div>' +
      '</div>';

    if (pending) {
      html += '<div class="proto-pr">' +
        '<div class="proto-pr-head"><b>PR #' + pending.id + '</b><span class="pill warn"><i></i>待审批</span></div>' +
        '<div class="proto-pr-meta">' + pending.from + ' → ' + pending.to + ' · AI 原型助手 · ' + pending.created + '</div>' +
        '<ul class="proto-pr-changes">' + pending.changes.map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ul>' +
        '<div class="proto-pr-review">任意项目成员可审批并一键合并 · 合并后原型升级为 ' + pending.to + '</div>' +
        '<div class="proto-pr-actions">' +
          '<a class="btn sm" href="' + protoFileUrl(pending.to, req.id) + '" target="_blank" rel="noopener">打开候选原型 ↗</a>' +
          '<button class="btn sm primary" data-proto-merge>通过并合并</button>' +
        '</div></div>';
    } else if (merged) {
      html += '<div class="proto-merged">' +
        '<b>✓ 原型已合并 · ' + req.protoMergedVersion + '</b>' +
        '<div class="m">原型变更已进入项目基线，可以进入开发。</div>';
      if (req.devTasks && req.devTasks.length) {
        html += '<div class="proto-dispatch-note">已派发 ' + req.devTasks.length + ' 个开发任务 · ' +
          devTaskDoneCount(req) + ' / ' + req.devTasks.length + ' 已完成。</div>';
      } else {
        html += '<div class="proto-reco">' +
          '<div class="k">✦ AI 推荐下一步</div>' +
          '<p>原型已清楚，建议按原型变更派发开发任务（脚本、前端、后端、测试），确认负责人后进入开发。</p>' +
          '<button class="btn sm primary" data-proto-dispatch="' + req.id + '">生成开发任务</button>' +
          '</div>';
      }
      html += '</div>';
    } else if (pendingOther) {
      html += '<div class="proto-blocked">项目原型有未合并 PR #' + pendingOther.id +
        '（需求 ' + pendingOther.reqId + '），处理完成后才能为当前需求发起新的原型 PR。' +
        '<a href="#/requirements/' + pendingOther.reqId + '">去处理 →</a></div>';
    } else {
      html += '<div class="proto-blocked">当前原型尚未包含此需求的变更。' +
        '<div style="margin-top:6px"><button class="btn sm primary" data-proto-create="' + req.id + '">发起原型 PR</button>' +
        '<span class="proto-dispatch-note">AI 会根据需求与 ' + anns.length + ' 条标注生成候选版本</span></div></div>';
    }

    return html;
  }

  // ---- 原型 PR ----
  function createProtoPR(req) {
    if (PROTO.pr && PROTO.pr.status === '待审批') {
      showToast('项目原型已有待审批 PR #' + PROTO.pr.id);
      return;
    }
    var to = nextProtoVersion();
    var anns = PROTO.annotations.filter(function (a) { return a.reqId === req.id; });
    var changes;
    if (req.id === 'R-104') {
      changes = [
        '客户列表：新增「导入客户」入口与模板下载',
        '导入弹窗：模板字段校验、错误行定位与修正模板',
        '客户详情：展示最近一次导入记录'
      ];
    } else {
      changes = [
        '客户列表：补充「' + req.title + '」相关入口与状态',
        '页面提示：同步 ' + anns.length + ' 条原型标注说明',
        '交互细节：补齐异常、空状态与权限提示'
      ];
    }
    PROTO.pr = {
      id: 'P-' + protoPRSeq++,
      reqId: req.id,
      title: req.title,
      from: PROTO.currentVersion,
      to: to,
      status: '待审批',
      author: 'AI 原型助手',
      created: '刚刚',
      changes: changes
    };
    PROTO.versions.unshift({
      v: to, date: '今天', author: 'AI 原型助手', note: req.title, current: false, candidate: true
    });
    protoPreviewVersion = to;
    req.ago = 0;
    renderRequirements();
    if (currentReqId === req.id) renderReqDrawer(req);
    if (!protoView.hidden) renderPrototypePage(protoCurrentProject);
    showToast('AI 已生成候选版本 ' + to + '，PR #' + PROTO.pr.id + ' 待审批');
  }

  function mergeProtoPR() {
    var pr = PROTO.pr;
    if (!pr || pr.status !== '待审批') return;
    var req = findReq(pr.reqId);
    pr.status = '已合并';
    pr.mergedAt = '刚刚';
    PROTO.currentVersion = pr.to;

    var exists = false;
    PROTO.versions.forEach(function (v) {
      v.current = v.v === pr.to;
      if (v.v === pr.to) {
        exists = true;
        v.candidate = false;
        v.date = '今天';
        v.author = 'AI 原型助手';
      }
    });
    if (!exists) {
      PROTO.versions.unshift({
        v: pr.to, date: '今天', author: 'AI 原型助手', note: pr.title, current: true
      });
    }

    if (req) {
      req.protoMergedVersion = pr.to;
      req.ago = 0;
    }
    protoPreviewVersion = pr.to;
    renderRequirements();
    if (currentReqId) {
      var cur = findReq(currentReqId);
      if (cur) renderReqDrawer(cur);
    }
    if (!protoView.hidden) renderPrototypePage(protoCurrentProject);
    renderBoard();
    showToast('PR #' + pr.id + ' 已合并，原型升级为 ' + pr.to);
  }

  // ---- 需求抽屉：开发任务 ----
  function reqDevTasksHTML(req) {
    var total = req.devTasks.length;
    var done = devTaskDoneCount(req);
    var pct = total ? Math.round(done / total * 100) : 0;
    var rows = req.devTasks.map(function (t) {
      var statusCls = t.status === '进行中' ? 'doing' : t.status === '已完成' ? 'done' : '';
      var act = t.status === '待办' ? '开始' : t.status === '进行中' ? '完成' : '';
      return '<div class="dev-task" data-dev-task-title="' + escAttr(t.title) + '">' +
        '<span class="type ' + t.cls + '">' + t.type + '</span>' +
        '<div class="main"><b>' + t.title + '</b><span>' + t.owner + ' · ' + t.estimate + '</span></div>' +
        '<span class="status ' + statusCls + '">' + t.status + '</span>' +
        (act ? '<button class="act" data-dev-advance="' + t.id + '">' + act + '</button>' : '<span class="act" style="visibility:hidden">—</span>') +
      '</div>';
    }).join('');

    var allDone = done === total;
    var action = '';
    if (allDone && req.status === '进行中') {
      action = '<div class="dev-task-actions"><span class="hint">全部开发任务已完成，可提交验收</span>' +
        '<button class="btn sm primary" data-dev-accept="' + req.id + '">提交验收</button></div>';
    } else {
      action = '<div class="dev-task-actions"><span class="hint">' +
        (allDone ? '全部任务已完成' : '完成全部任务后进入验收') + '</span></div>';
    }

    return '<div class="dev-task-list">' + rows + '</div>' +
      '<div class="dev-task-progress">' +
        '<div class="progress"><div class="track"><i style="width:' + pct + '%"></i></div><span>' + pct + '%</span></div>' +
        '<span class="pct">' + done + ' / ' + total + '</span>' +
      '</div>' + action;
  }

  function advanceDevTask(taskId) {
    var found = findReqTask(taskId);
    if (!found) return;
    var task = found.task;
    var req = found.req;
    if (task.status === '待办') task.status = '进行中';
    else if (task.status === '进行中') task.status = '已完成';
    else return;
    req.ago = 0;
    var body = document.getElementById('req-drawer-body');
    var top = body ? body.scrollTop : 0;
    if (currentReqId === req.id) renderReqDrawer(req);
    if (body) body.scrollTop = top;
    if (reqDetailVisible()) renderReqDetailPage(req.id);
    renderBoard();
    if (devTaskDoneCount(req) === req.devTasks.length) {
      showToast('全部开发任务已完成，可提交验收');
    } else {
      showToast('任务已更新为「' + task.status + '」');
    }
  }

  function submitDevTasksForAcceptance(reqId) {
    var req = findReq(reqId);
    if (!req || !req.devTasks || devTaskDoneCount(req) < req.devTasks.length) return;
    req.status = '待验收';
    req.ago = 0;
    renderRequirements();
    if (currentReqId === req.id) renderReqDrawer(req);
    renderBoard();
    showToast(req.id + ' 已提交验收');
  }

  // ---- 项目任务看板同步 ----
  function renderBoard() {
    var board = document.querySelector('#dtab-tasks .kanban');
    if (!board) return;
    // 大数据量示例看板由 project.html 内联脚本独立渲染，避免动态任务重复注入
    if (board.getAttribute('data-board-mode') === 'large') return;
    board.querySelectorAll('.kcard[data-dyn-task]').forEach(function (el) { el.remove(); });

    if (currentProjectId === '1') {
      var colMap = { '待办': 'todo', '进行中': 'doing', '已完成': 'done' };
      REQUIREMENTS.forEach(function (req) {
        (req.devTasks || []).forEach(function (task) {
          var col = board.querySelector('.kcol[data-kcol="' + (colMap[task.status] || 'todo') + '"]');
          if (!col) return;
          var card = document.createElement('div');
          card.className = 'kcard';
          card.setAttribute('data-dyn-task', task.id);
          card.innerHTML =
            '<div class="t">' + task.title + '</div>' +
            '<div class="m">' + req.id + ' · ' + task.owner + ' · 原型 ' +
              (req.protoMergedVersion || PROTO.currentVersion) + '</div>' +
            '<div class="kcard-foot"><span class="tag task">' + task.type + '</span>' +
              '<span class="mini-tag">' + task.status + '</span></div>';
          col.appendChild(card);
        });
      });
    }

    board.querySelectorAll('.kcol').forEach(function (col) {
      var count = col.querySelector('.kcol-head .count');
      if (count) count.textContent = col.querySelectorAll('.kcard').length;
    });
  }

  // ---- 开发任务确认弹窗 ----
  function generateTaskDrafts(req) {
    var defs = [
      { type: '脚本', cls: 'script', suffix: '数据脚本与初始化', owner: '张明', estimate: '0.5 人天' },
      { type: '前端', cls: 'front', suffix: '页面与交互实现', owner: '陈涛', estimate: '1.5 人天' },
      { type: '后端', cls: 'back', suffix: '接口与数据模型', owner: '王磊', estimate: '2 人天' },
      { type: '测试', cls: 'test', suffix: '测试与回归用例', owner: '李娜', estimate: '1 人天' }
    ];
    if (req.priority === 'P2') defs.splice(0, 1);
    return defs.map(function (d) {
      return {
        checked: true,
        type: d.type,
        cls: d.cls,
        title: req.title + ' · ' + d.suffix,
        owner: d.owner,
        estimate: d.estimate
      };
    });
  }

  function taskDraftVersion(req) {
    return req.protoMergedVersion || PROTO.currentVersion;
  }

  function renderTaskDraftList() {
    var req = findReq(taskDraftReqId);
    if (!req) return;
    var owners = ['张明', '李娜', '陈涛', '周敏', '王磊', '赵磊'];
    var list = document.getElementById('task-draft-list');
    list.innerHTML = taskDraft.map(function (t, i) {
      var options = owners.map(function (o) {
        return '<option' + (o === t.owner ? ' selected' : '') + '>' + o + '</option>';
      }).join('');
      return '<div class="task-draft' + (t.checked ? '' : ' off') + '">' +
        '<input type="checkbox" data-task-check="' + i + '"' + (t.checked ? ' checked' : '') + '>' +
        '<span class="type ' + t.cls + '">' + t.type + '</span>' +
        '<div class="main"><b>' + t.title + '</b><span>原型 ' + taskDraftVersion(req) + ' · AI 生成任务</span></div>' +
        '<span class="est">' + t.estimate + '</span>' +
        '<select data-task-owner="' + i + '">' + options + '</select>' +
      '</div>';
    }).join('');
    renderTaskDraftCount();
  }

  function renderTaskDraftCount() {
    var n = taskDraft.filter(function (t) { return t.checked; }).length;
    document.getElementById('task-draft-count').textContent = '已选 ' + n + ' / ' + taskDraft.length + ' 个任务';
    document.getElementById('task-confirm-btn').disabled = n === 0;
  }

  function openTaskConfirm(req) {
    if (!req.protoMergedVersion) {
      showToast('原型 PR 合并后才能派发开发任务');
      return;
    }
    if (req.devTasks && req.devTasks.length) {
      showToast('该需求已派发开发任务');
      return;
    }
    taskDraftReqId = req.id;
    taskDraft = generateTaskDrafts(req);
    document.getElementById('task-confirm-sub').textContent =
      'AI 根据「' + req.id + ' · ' + req.title + '」与原型 ' + taskDraftVersion(req) + ' 生成，可调整负责人后派发';
    document.getElementById('task-draft-tip').innerHTML =
      '✦ 已根据需求与原型变更生成任务拆解。<br>请确认任务范围与开发负责人；全部任务完成后进入验收。';
    renderTaskDraftList();
    taskConfirmModal.hidden = false;
    syncBodyScroll();
  }

  function closeTaskConfirm() {
    taskConfirmModal.hidden = true;
    taskDraft = [];
    taskDraftReqId = null;
    syncBodyScroll();
  }

  function confirmDispatchTasks() {
    var req = findReq(taskDraftReqId);
    if (!req) return;
    var picked = taskDraft.filter(function (t) { return t.checked; });
    if (!picked.length) {
      showToast('请至少选择一个任务');
      return;
    }
    req.devTasks = picked.map(function (t) {
      return {
        id: 'T-' + (taskSeq++),
        type: t.type,
        cls: t.cls,
        title: t.title,
        owner: t.owner,
        estimate: t.estimate,
        status: '待办'
      };
    });
    req.status = '进行中';
    req.ago = 0;
    closeTaskConfirm();
    renderRequirements();
    if (currentReqId === req.id) renderReqDrawer(req);
    renderBoard();
    showToast('已派发 ' + req.devTasks.length + ' 个开发任务给 ' +
      req.devTasks.map(function (t) { return t.owner; }).join(' / '));
    setTimeout(function () {
      var list = document.querySelector('.dev-task-list');
      if (list && list.scrollIntoView) list.scrollIntoView({ block: 'center' });
    }, 60);
  }

  // ---- 原型页 ----
  function renderPrototypePage(projectId) {
    projectId = projectId || '1';
    protoCurrentProject = projectId;
    var isCrm = projectId === '1';
    var main = document.getElementById('proto-main');
    var empty = document.getElementById('proto-empty');
    var annotateBtn = document.getElementById('proto-annotate-btn');
    var openTab = document.getElementById('proto-open-tab');
    var titleVer = document.getElementById('proto-title-version');
    var pageSel = document.getElementById('proto-page-select');
    var pagePill = document.getElementById('proto-page-pill');
    var back = document.getElementById('proto-back-link');
    var footnote = document.getElementById('proto-footnote');

    back.href = '#/project/' + projectId;
    hideAnnPopover();

    if (!isCrm) {
      var p = PROJECTS[projectId];
      main.hidden = true;
      empty.hidden = false;
      footnote.hidden = true;
      annotateBtn.hidden = true;
      openTab.hidden = true;
      if (pageSel) pageSel.hidden = true;
      if (pagePill) pagePill.hidden = true;
      titleVer.className = 'pill';
      titleVer.innerHTML = '<i></i>未关联';
      document.getElementById('proto-sub').textContent = (p ? p.name : '项目') + ' · 尚未关联原型';
      return;
    }

    main.hidden = false;
    empty.hidden = true;
    footnote.hidden = false;
    annotateBtn.hidden = false;
    openTab.hidden = false;
    titleVer.className = 'pill ok';
    titleVer.innerHTML = '<i></i>' + PROTO.currentVersion + ' · 当前版本';

    if (pageSel) {
      pageSel.hidden = false;
      pageSel.innerHTML = Object.keys(PROTO_PAGE_META).map(function (k) {
        return '<option value="' + k + '"' + (k === protoCurrentPage ? ' selected' : '') + '>' +
          PROTO_PAGE_META[k] + '</option>';
      }).join('');
    }
    if (pagePill) {
      pagePill.hidden = false;
      pagePill.innerHTML = '<i></i>' + (PROTO_PAGE_META[protoCurrentPage] || '客户列表');
    }
    document.getElementById('proto-sub').textContent =
      PROTO.projectName + ' · ' + (PROTO_PAGE_META[protoCurrentPage] || '客户列表') + ' · HTML 原型由平台管理版本';

    var src = protoFileUrl(protoPreviewVersion, protoFocusReqId);
    var frame = document.getElementById('proto-frame');
    if (!protoSkipFrame && frame.getAttribute('src') !== src) frame.setAttribute('src', src);
    document.getElementById('proto-url').textContent = src;
    openTab.href = src;
    document.getElementById('proto-preview-version').textContent = protoPreviewVersion;

    annotateBtn.innerHTML = protoAnnotate ? '✕ 退出标注' : '✦ 添加标注';
    var stage = document.getElementById('proto-stage');
    stage.classList.toggle('annotating', protoAnnotate);
    document.getElementById('proto-capture').hidden = !protoAnnotate;
    document.getElementById('proto-annotate-hint').hidden = !protoAnnotate;
    var label = document.getElementById('proto-annotate-label');
    label.innerHTML = protoFocusReqId
      ? '✦ 正在为 <b>' + protoFocusReqId + '</b> 标注：点击原型位置添加说明'
      : '✦ 标注模式：点击原型中的位置添加说明';

    renderProtoVersions();
    renderProtoAnnotations();
    renderProtoPins();
    renderProtoPR();
    applyProtoZoom(protoZoom);
  }

  function renderProtoVersions() {
    var list = document.getElementById('proto-ver-list');
    list.innerHTML = PROTO.versions.map(function (v) {
      var badges = '';
      if (v.current) badges += '<span class="badge current">当前</span>';
      if (v.candidate) badges += '<span class="badge candidate">候选</span>';
      return '<button class="proto-ver' + (protoPreviewVersion === v.v ? ' active' : '') + '" data-proto-ver="' + v.v + '">' +
        '<div class="row"><span class="v">' + v.v + '</span>' + badges + '</div>' +
        '<span class="meta">' + v.date + ' · ' + v.author + '</span>' +
        '<span class="note">' + v.note + '</span>' +
      '</button>';
    }).join('');
    document.getElementById('proto-version-count').textContent = PROTO.versions.length + ' 个';
  }

  function renderProtoAnnotations() {
    var list = document.getElementById('proto-ann-list');
    var anns = PROTO.annotations.filter(function (a) {
      return protoAnnPage(a) === protoCurrentPage && protoAnnVersion(a) === protoPreviewVersion;
    });
    document.getElementById('proto-ann-count').textContent = anns.length + ' 条';
    var pageEl = document.getElementById('proto-ann-page');
    if (pageEl) pageEl.textContent = '· ' + protoPreviewVersion + ' · ' + (PROTO_PAGE_META[protoCurrentPage] || '客户列表');
    if (!anns.length) {
      list.innerHTML = '<div class="proto-ann-empty">当前版本与页面还没有标注。点击「添加标注」在原型上补充需求细节。</div>';
      return;
    }
    list.innerHTML = anns.map(function (a, i) {
      var req = findReq(a.reqId);
      return '<div class="proto-ann' + (activeAnnId === a.id ? ' active' : '') + '" data-ann-item="' + a.id + '">' +
        '<span class="n">' + (i + 1) + '</span>' +
        '<div class="body"><p>' + a.note + '</p>' +
          '<div class="m"><span>' + (req ? req.id : a.reqId) + ' · ' + a.author + ' · ' + a.time + '</span></div></div>' +
        '<button class="del" data-ann-delete="' + a.id + '" title="删除标注">✕</button>' +
      '</div>';
    }).join('');
  }

  function renderProtoPins() {
    var pins = document.getElementById('proto-pins');
    var anns = PROTO.annotations.filter(function (a) {
      return protoAnnPage(a) === protoCurrentPage && protoAnnVersion(a) === protoPreviewVersion;
    });
    var html = anns.map(function (a, i) {
      var cls = 'proto-pin' +
        (a.reqId === protoFocusReqId ? ' focus' : '') +
        (activeAnnId === a.id ? ' active' : '');
      return '<button class="' + cls + '" data-ann-id="' + a.id + '" ' +
        'style="left:' + a.x + '%;top:' + a.y + '%" title="' + a.reqId + ' 标注">' + (i + 1) + '</button>';
    }).join('');
    if (pendingAnnPos) {
      html += '<span class="proto-pin ghost" style="left:' + pendingAnnPos.x + '%;top:' + pendingAnnPos.y + '%">+</span>';
    }
    pins.innerHTML = html;
  }

  function renderProtoPR() {
    var banner = document.getElementById('proto-pr-banner');
    var body = document.getElementById('proto-pr-body');
    var hint = document.getElementById('proto-pr-hint');
    banner.removeAttribute('style');

    if (!PROTO.pr) {
      banner.hidden = true;
      hint.textContent = '—';
      body.innerHTML = '<div class="pr-note">暂无原型 PR。可在需求详情中发起原型变更 PR。</div>';
      return;
    }

    var pr = PROTO.pr;
    if (pr.status === '待审批') {
      banner.hidden = false;
      banner.innerHTML = '<span>原型 PR #' + pr.id + ' 待审批 · ' + pr.from + ' → ' + pr.to +
        ' · 需求 ' + pr.reqId + '</span><a href="#/requirements/' + pr.reqId + '">去需求中处理 →</a>';
      hint.textContent = '待审批';
      body.innerHTML = '<div class="pr-row"><b>PR #' + pr.id + '</b><span class="pill warn"><i></i>待审批</span></div>' +
        '<div class="pr-note">' + pr.from + ' → ' + pr.to + ' · AI 原型助手 · ' + pr.created + '</div>' +
        '<div class="pr-note">任意成员可审批合并；合并后原型升级为 ' + pr.to + '。</div>';
    } else {
      banner.hidden = false;
      banner.style.borderColor = '#bbf7d0';
      banner.style.background = 'var(--ok-weak)';
      banner.style.color = '#14532d';
      banner.innerHTML = '<span>PR #' + pr.id + ' 已合并 · 原型升级为 ' + pr.to +
        ' · 需求 ' + pr.reqId + '</span><a href="#/requirements/' + pr.reqId + '" style="color:#14532d">查看需求 →</a>';
      hint.textContent = '已合并';
      body.innerHTML = '<div class="pr-row"><b>PR #' + pr.id + '</b><span class="pill ok"><i></i>已合并</span></div>' +
        '<div class="pr-note">' + pr.from + ' → ' + pr.to + ' · 合并于 ' + (pr.mergedAt || '刚刚') + '</div>' +
        '<div class="pr-note">原型基线已更新，当前版本 ' + PROTO.currentVersion + '。</div>';
    }
  }

  function setProtoAnnotate(on) {
    protoAnnotate = !!on;
    if (protoAnnotate) activeAnnId = null;
    renderPrototypePage(protoCurrentProject);
    if (protoAnnotate) showToast('标注模式已开启，点击原型任意位置添加说明');
  }

  // ---- 原型标注 ----
  function openAnnModal(x, y) {
    pendingAnnPos = { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
    var crmReqs = REQUIREMENTS.filter(function (r) { return r.project === PROTO.projectName; });
    var sel = document.getElementById('ann-req');
    sel.innerHTML = crmReqs.map(function (r) {
      return '<option value="' + r.id + '">' + r.id + ' · ' + r.title + '</option>';
    }).join('');
    if (protoFocusReqId && crmReqs.some(function (r) { return r.id === protoFocusReqId; })) {
      sel.value = protoFocusReqId;
    }
    document.getElementById('ann-note').value = '';
    document.getElementById('ann-pos').textContent =
      '位置：' + pendingAnnPos.x.toFixed(1) + '% / ' + pendingAnnPos.y.toFixed(1) + '%（' +
      (PROTO_PAGE_META[protoCurrentPage] || '客户列表') + '）';
    renderPrototypePage(protoCurrentProject);
    protoAnnModal.hidden = false;
    syncBodyScroll();
    setTimeout(function () { document.getElementById('ann-note').focus(); }, 60);
  }

  function closeAnnModal() {
    protoAnnModal.hidden = true;
    pendingAnnPos = null;
    syncBodyScroll();
    renderPrototypePage(protoCurrentProject);
  }

  function saveAnnotation() {
    var note = (document.getElementById('ann-note').value || '').trim();
    if (!note) {
      document.getElementById('ann-note').focus();
      showToast('请填写标注说明');
      return;
    }
    if (!pendingAnnPos) return;
    var ann = {
      id: 'A-' + (annSeq++),
      reqId: document.getElementById('ann-req').value,
      note: note,
      x: pendingAnnPos.x,
      y: pendingAnnPos.y,
      page: protoCurrentPage,
      version: protoPreviewVersion,
      author: '张明',
      time: '刚刚'
    };
    PROTO.annotations.push(ann);
    protoAnnModal.hidden = true;
    pendingAnnPos = null;
    protoAnnotate = false;
    syncBodyScroll();
    renderPrototypePage(protoCurrentProject);
    selectAnnotation(ann.id);
    showToast('标注已添加并关联到 ' + ann.reqId);
  }

  function deleteAnnotation(id) {
    PROTO.annotations = PROTO.annotations.filter(function (a) { return a.id !== id; });
    if (activeAnnId === id) activeAnnId = null;
    hideAnnPopover();
    renderPrototypePage(protoCurrentProject);
    showToast('标注已删除');
  }

  function selectAnnotation(id) {
    var ann = null;
    PROTO.annotations.forEach(function (a) { if (a.id === id) ann = a; });
    if (!ann) return;
    activeAnnId = id;
    renderProtoPins();
    renderProtoAnnotations();
    showAnnPopover(ann);
  }

  function showAnnPopover(ann) {
    var pop = document.getElementById('proto-ann-pop');
    var req = findReq(ann.reqId);
    pop.innerHTML =
      '<button class="close" data-ann-pop-close aria-label="关闭">✕</button>' +
      '<div class="r">' + (req ? req.id + ' · ' + req.title : ann.reqId) + '</div>' +
      '<p>' + ann.note + '</p>' +
      '<div class="m"><span>' + ann.author + ' · ' + ann.time + '</span>' +
        '<a href="#/requirements/' + ann.reqId + '">查看需求</a></div>' +
      '<div class="acts"><button class="btn sm" data-ann-delete="' + ann.id + '">删除标注</button></div>';
    var dx = ann.x > 60 ? -12 : 12;
    var dy = ann.y > 65 ? -12 : 10;
    pop.style.left = 'calc(' + ann.x + '% + ' + dx + 'px)';
    pop.style.top = 'calc(' + ann.y + '% + ' + dy + 'px)';
    pop.style.transform = 'translate(' + (ann.x > 60 ? '-100%' : '0') + ',' + (ann.y > 65 ? '-100%' : '0') + ')';
    pop.hidden = false;
  }

  function hideAnnPopover() {
    var pop = document.getElementById('proto-ann-pop');
    if (pop) pop.hidden = true;
    activeAnnId = null;
    document.querySelectorAll('.proto-pin.active, .proto-ann.active').forEach(function (el) {
      el.classList.remove('active');
    });
  }

  function applyProtoSize(h) {
    h = Number(h);
    if (!isFinite(h) || h <= 0) return;
    var canvas = document.getElementById('proto-canvas');
    var stage = document.getElementById('proto-stage');
    if (!canvas) return;
    var minH = stage ? stage.clientHeight : 0;
    var next = Math.max(minH, Math.round(h));
    if (canvas.style.height !== next + 'px') canvas.style.height = next + 'px';
  }

  function applyProtoZoom(z) {
    protoZoom = Math.max(0.5, Math.min(2, Math.round(z * 100) / 100));
    var canvas = document.getElementById('proto-canvas');
    if (canvas) canvas.style.zoom = String(protoZoom);
    var level = document.getElementById('proto-zoom-level');
    if (level) level.textContent = Math.round(protoZoom * 100) + '%';
  }

  function fitProtoZoom() {
    var canvas = document.getElementById('proto-canvas');
    var stage = document.getElementById('proto-stage');
    if (!canvas || !stage) return;
    var prev = canvas.style.zoom;
    canvas.style.zoom = '1';
    var base = canvas.offsetWidth || 960;
    canvas.style.zoom = prev;
    applyProtoZoom(stage.clientWidth / base);
  }

  // ---- 原型页交互 ----
  document.getElementById('proto-annotate-btn').addEventListener('click', function () {
    setProtoAnnotate(!protoAnnotate);
  });
  document.getElementById('proto-annotate-exit').addEventListener('click', function () {
    setProtoAnnotate(false);
  });
  document.getElementById('proto-capture').addEventListener('click', function (e) {
    if (!protoAnnotate) return;
    var canvas = document.getElementById('proto-canvas');
    var rect = canvas.getBoundingClientRect();
    var x = (e.clientX - rect.left) / rect.width * 100;
    var y = (e.clientY - rect.top) / rect.height * 100;
    if (x < 0 || x > 100 || y < 0 || y > 100) return;
    openAnnModal(x, y);
  });
  document.getElementById('proto-ver-list').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-proto-ver]');
    if (!btn) return;
    protoPreviewVersion = btn.dataset.protoVer;
    renderPrototypePage(protoCurrentProject);
  });
  document.getElementById('proto-ann-list').addEventListener('click', function (e) {
    if (e.target.closest('[data-ann-delete]')) return;
    var item = e.target.closest('[data-ann-item]');
    if (item) selectAnnotation(item.dataset.annItem);
  });
  document.getElementById('proto-pins').addEventListener('click', function (e) {
    var pin = e.target.closest('[data-ann-id]');
    if (!pin) return;
    if (activeAnnId === pin.dataset.annId) hideAnnPopover();
    else selectAnnotation(pin.dataset.annId);
  });

  var protoPageSelect = document.getElementById('proto-page-select');
  if (protoPageSelect) {
    protoPageSelect.addEventListener('change', function () {
      protoCurrentPage = this.value;
      protoFocusReqId = '';
      protoAnnotate = false;
      protoSkipFrame = false;
      try { history.replaceState(null, '', '#/prototype/1'); } catch (err) {}
      renderPrototypePage(protoCurrentProject);
    });
  }
  var zoomOut = document.getElementById('proto-zoom-out');
  if (zoomOut) zoomOut.addEventListener('click', function () { applyProtoZoom(protoZoom - 0.1); });
  var zoomIn = document.getElementById('proto-zoom-in');
  if (zoomIn) zoomIn.addEventListener('click', function () { applyProtoZoom(protoZoom + 0.1); });
  var zoomLevel = document.getElementById('proto-zoom-level');
  if (zoomLevel) zoomLevel.addEventListener('click', function () { applyProtoZoom(1); });
  var zoomFit = document.getElementById('proto-zoom-fit');
  if (zoomFit) zoomFit.addEventListener('click', fitProtoZoom);

  // ---- 预览窗口自由拉伸（拖拽右下角） ----
  (function () {
    var card = document.querySelector('.proto-preview-card');
    var stage = document.getElementById('proto-stage');
    var grip = document.getElementById('proto-resize');
    if (!card || !stage || !grip) return;
    var layout = card.parentElement;
    grip.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      e.preventDefault();
      var startX = e.clientX;
      var startY = e.clientY;
      var startW = card.getBoundingClientRect().width;
      var startH = stage.getBoundingClientRect().height;
      var side = layout ? layout.querySelector('.proto-side') : null;
      var maxW = layout
        ? layout.clientWidth - (side ? side.offsetWidth : 300) - 14
        : startW;
      if (maxW < startW) maxW = startW;
      document.body.classList.add('proto-resizing');
      try { grip.setPointerCapture(e.pointerId); } catch (err) {}

      function onMove(ev) {
        var w = Math.max(420, Math.min(maxW, startW + ev.clientX - startX));
        var h = Math.max(260, startH + ev.clientY - startY);
        card.style.width = Math.round(w) + 'px';
        stage.style.height = Math.round(h) + 'px';
      }
      function onUp() {
        document.body.classList.remove('proto-resizing');
        grip.removeEventListener('pointermove', onMove);
        grip.removeEventListener('pointerup', onUp);
        grip.removeEventListener('pointercancel', onUp);
      }
      grip.addEventListener('pointermove', onMove);
      grip.addEventListener('pointerup', onUp);
      grip.addEventListener('pointercancel', onUp);
    });
  })();

  window.addEventListener('message', function (e) {
    if (!e.data) return;
    if (e.data.type === 'proto-size') {
      applyProtoSize(e.data.height);
      return;
    }
    if (e.data.type !== 'proto-page' || !PROTO_PAGE_META[e.data.page]) return;
    protoCurrentPage = e.data.page;
    if (protoView && protoView.hidden) return;
    protoFocusReqId = '';
    protoAnnotate = false;
    protoSkipFrame = true;
    try { history.replaceState(null, '', '#/prototype/1'); } catch (err) {}
    renderPrototypePage(protoCurrentProject);
    protoSkipFrame = false;
  });

  document.getElementById('ann-save').addEventListener('click', saveAnnotation);
  document.getElementById('task-confirm-btn').addEventListener('click', confirmDispatchTasks);

  document.getElementById('task-draft-list').addEventListener('change', function (e) {
    var cb = e.target.closest('[data-task-check]');
    if (cb) {
      var i = parseInt(cb.dataset.taskCheck, 10);
      taskDraft[i].checked = cb.checked;
      var row = cb.closest('.task-draft');
      if (row) row.classList.toggle('off', !cb.checked);
      renderTaskDraftCount();
      return;
    }
    var sel = e.target.closest('[data-task-owner]');
    if (sel) {
      var j = parseInt(sel.dataset.taskOwner, 10);
      taskDraft[j].owner = sel.value;
    }
  });

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-ann-pop-close]')) { hideAnnPopover(); return; }
    if (e.target.closest('[data-ann-delete]')) {
      deleteAnnotation(e.target.closest('[data-ann-delete]').dataset.annDelete);
      return;
    }
    if (e.target.closest('[data-ann-close]')) { closeAnnModal(); return; }
    if (e.target.closest('[data-task-close]')) { closeTaskConfirm(); return; }

    var createBtn = e.target.closest('[data-proto-create]');
    if (createBtn) {
      var req = findReq(createBtn.dataset.protoCreate);
      if (req) createProtoPR(req);
      return;
    }
    if (e.target.closest('[data-proto-merge]')) { mergeProtoPR(); return; }

    var dispatchBtn = e.target.closest('[data-proto-dispatch]');
    if (dispatchBtn) {
      var dreq = findReq(dispatchBtn.dataset.protoDispatch);
      if (dreq) openTaskConfirm(dreq);
      return;
    }

    var devTaskRow = e.target.closest('[data-dev-task-title]');
    if (devTaskRow && !e.target.closest('[data-dev-advance]')) {
      var title = devTaskRow.dataset.devTaskTitle;
      var found = null;
      DEV_TASKS.forEach(function (t) { if (title.indexOf(t.title) > -1) found = t; });
      if (found) openTaskTab(found.id);
      return;
    }
    var advBtn = e.target.closest('[data-dev-advance]');
    if (advBtn) { advanceDevTask(advBtn.dataset.devAdvance); return; }

    var accBtn = e.target.closest('[data-dev-accept]');
    if (accBtn) { submitDevTasksForAcceptance(accBtn.dataset.devAccept); return; }
  });

  // ---- 项目「更多」菜单 ----
  var moreBtn = document.getElementById('proj-more-btn');
  var moreMenu = document.getElementById('proj-more-menu');
  function closeMoreMenu() {
    if (!moreMenu) return;
    moreMenu.hidden = true;
    moreBtn.setAttribute('aria-expanded', 'false');
  }
  if (moreBtn && moreMenu) {
    moreBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = moreMenu.hidden;
      moreMenu.hidden = !open;
      moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    moreMenu.addEventListener('click', function (e) {
      var item = e.target.closest('button');
      if (!item) return;
      closeMoreMenu();
      if (item.id === 'proj-more-proto') {
        location.hash = '#/prototype/' + (currentProjectId || '1');
      }
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.more-wrap')) closeMoreMenu();
    });
  }

  // ===== 模板预览弹窗 =====
  var tplModal = document.getElementById('tpl-modal');
  var activeTplId = null;

  function statBlock(value, label) {
    return '<div class="tpl-stat"><b>' + value + '</b><span>' + label + '</span></div>';
  }

  function wireHTML(t) {
    var bar = '<div class="wire-bar"><i></i><i></i><i></i><span>预览 · ' + t.screen + '</span></div>';
    if (t.wire === 'mobile') {
      return '<div class="wire-frame">' + bar +
        '<div class="wire-mobile"><div class="wire-phone">' +
          '<span class="notch"></span>' +
          '<span class="search"></span>' +
          '<span class="banner"></span>' +
          '<div class="goods"><u></u><u></u><u></u><u></u></div>' +
          '<div class="tabbar"><i></i><i></i><i></i><i></i></div>' +
        '</div></div></div>';
    }
    if (t.wire === 'landing') {
      return '<div class="wire-frame">' + bar +
        '<div class="wire-landing">' +
          '<div class="wire-hero"><u></u><u></u><i></i></div>' +
          '<div class="wire-form"><u></u><u></u><u></u><u></u><u class="wide"></u></div>' +
        '</div></div>';
    }
    return '<div class="wire-frame">' + bar +
      '<div class="wire-admin">' +
        '<div class="wire-side"><u></u><u class="on"></u><u></u><u></u><u></u><u></u><u></u></div>' +
        '<div class="wire-main"><span class="wire-title"></span>' +
          '<div class="wire-kpis"><u></u><u></u><u></u></div>' +
          '<div class="wire-table"><u class="head"></u><u></u><u></u><u></u><u></u><u></u></div>' +
        '</div>' +
      '</div></div>';
  }

  function tplOverviewHTML(t) {
    var left =
      '<p class="tpl-ov-desc">' + t.desc + '</p>' +
      '<div class="tpl-stats">' +
        statBlock(t.modules.length, '页面 / 模块') +
        statBlock(t.requirements.length, '预置需求') +
        statBlock(t.pipeline.length, '流水线阶段') +
        statBlock(t.agents.length, '协作 Agent') +
      '</div>' +
      '<div class="tpl-section-title">亮点能力</div>' +
      '<div class="tpl-tags">' + t.tags.map(function (x) { return '<span class="tpl-tag">' + x + '</span>'; }).join('') + '</div>' +
      '<div class="tpl-note">使用模板创建项目后，模块、需求、流水线与 Agent 会一并实例化；创建时可取消不需要的模块。</div>';
    var right =
      '<div class="tpl-section-title">首页线框预览</div>' + wireHTML(t) +
      '<div class="tpl-note">低保真线框 · 仅示意信息结构，正式页面由 Agent 生成。</div>';
    return '<div class="tpl-overview"><div>' + left + '</div><div>' + right + '</div></div>';
  }

  function tplModulesHTML(t) {
    var rows = t.modules.map(function (m, i) {
      return '<div class="tpl-mod"><span class="n">' + (i + 1) + '</span><div><b>' + m.name + '</b><div class="m">' + m.desc + '</div></div></div>';
    }).join('');
    return '<div class="tpl-section-title">包含 ' + t.modules.length + ' 个页面 / 模块 · 创建时可勾选</div>' +
      '<div class="tpl-mod-grid">' + rows + '</div>';
  }

  function tplRequirementsHTML(t) {
    var c = { p0: 0, p1: 0, p2: 0 };
    t.requirements.forEach(function (r) { c[r.p]++; });
    var rows = t.requirements.map(function (r) {
      return '<div class="tpl-req"><span class="prio ' + r.p + '">' + r.p.toUpperCase() + '</span>' +
        '<div class="req-main"><b>' + r.title + '</b><div class="m">' + r.desc + '</div></div></div>';
    }).join('');
    return '<div class="tpl-section-title">预置 ' + t.requirements.length + ' 条需求 · P0 ' + c.p0 + ' · P1 ' + c.p1 + ' · P2 ' + c.p2 + '</div>' +
      '<div class="tpl-req-list">' + rows + '</div>';
  }

  function tplPipelineHTML(t) {
    var flow = t.pipeline.map(function (s, i) {
      return '<span class="stage"><b>' + (i + 1) + '</b>' + s + '</span>' +
        (i < t.pipeline.length - 1 ? '<span class="arrow">→</span>' : '');
    }).join('');
    var agents = t.agents.map(function (a) {
      return '<div class="tpl-agent"><span class="avatar">' + a.code + '</span>' +
        '<div><b>' + a.role + '</b><span>' + a.desc + '</span></div></div>';
    }).join('');
    return '<div class="tpl-section-title">默认流水线 · ' + t.pipeline.length + ' 个阶段</div>' +
      '<div class="tpl-flow">' + flow + '</div>' +
      '<div class="tpl-section-title">默认 Agent 团队 · ' + t.agents.length + ' 个</div>' +
      '<div class="tpl-agent-list">' + agents + '</div>' +
      '<div class="tpl-note">Agent 角色与工具授权可在项目详情中调整。</div>';
  }

  function switchTplTab(name) {
    document.querySelectorAll('.tpl-modal-tabs button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.tpltab === name);
    });
    document.querySelectorAll('.tpl-pane').forEach(function (p) {
      p.classList.toggle('active', p.dataset.tplpane === name);
    });
  }

  function openTplPreview(id) {
    var t = TEMPLATES[id];
    if (!t) return;
    activeTplId = id;
    document.getElementById('tpl-modal-icon').textContent = t.code;
    document.getElementById('tpl-modal-title').textContent = t.name;
    document.getElementById('tpl-modal-sub').textContent = t.type + ' · ' + t.modules.length + ' 个模块 · 已用 ' + t.used + ' 次';
    document.getElementById('tpl-pane-overview').innerHTML = tplOverviewHTML(t);
    document.getElementById('tpl-pane-modules').innerHTML = tplModulesHTML(t);
    document.getElementById('tpl-pane-requirements').innerHTML = tplRequirementsHTML(t);
    document.getElementById('tpl-pane-pipeline').innerHTML = tplPipelineHTML(t);
    switchTplTab('overview');
    tplModal.hidden = false;
    syncBodyScroll();
  }

  function closeTplModal() {
    tplModal.hidden = true;
    activeTplId = null;
    syncBodyScroll();
  }

  function useTemplate(id) {
    closeTplModal();
    var target = '#/new/' + id;
    if (location.hash === target) {
      applyNewRoute(id);
      window.scrollTo(0, 0);
    } else {
      location.hash = target;
    }
  }

  document.querySelectorAll('[data-tpltab]').forEach(function (btn) {
    btn.addEventListener('click', function () { switchTplTab(btn.dataset.tpltab); });
  });

  document.getElementById('tpl-modal-use').addEventListener('click', function () {
    if (activeTplId) useTemplate(activeTplId);
  });

  document.addEventListener('click', function (e) {
    var previewBtn = e.target.closest('[data-tpl-preview]');
    if (previewBtn) { openTplPreview(previewBtn.dataset.tplPreview); return; }
    var useBtn = e.target.closest('[data-tpl-use]');
    if (useBtn) { useTemplate(useBtn.dataset.tplUse); return; }
    if (e.target.closest('[data-tpl-close]')) { closeTplModal(); return; }
    var card = e.target.closest('.tpl-card[data-tpl]');
    if (card && !e.target.closest('button')) openTplPreview(card.dataset.tpl);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !tplModal.hidden) closeTplModal();
  });

  // ===== 使用模板：新建项目预填 =====
  var newTplId = null;

  function applyNewRoute(id) {
    var t = TEMPLATES[id] || null;
    newTplId = t ? id : null;

    // 每次进入路由都回到表单态
    document.getElementById('new-form-card').hidden = false;
    document.getElementById('new-success').hidden = true;
    document.getElementById('success-summary').hidden = true;
    document.getElementById('success-summary').innerHTML = '';
    document.getElementById('success-open').textContent = '查看示例项目详情';
    document.getElementById('success-open').href = '#/project/1';

    var src = document.getElementById('new-tpl-source');
    var modRow = document.getElementById('new-modules-row');
    var aside = document.getElementById('new-tpl-aside');
    var title = document.getElementById('new-page-title');
    var sub = document.getElementById('new-page-sub');
    var link = document.getElementById('new-tpl-link');
    var createBtn = document.getElementById('create-project');
    var typeSel = document.getElementById('new-type');

    if (!t) {
      src.hidden = true;
      modRow.hidden = true;
      aside.hidden = true;
      title.textContent = '新建项目';
      sub.textContent = '创建一个空项目，需求、任务与成员可在项目详情中继续补充';
      link.textContent = '从模板创建 →';
      link.href = '#/projects/templates';
      createBtn.textContent = '创建空项目';
      document.getElementById('new-name').value = '';
      document.getElementById('new-desc').value = '';
      if (typeSel) typeSel.selectedIndex = 0;
      return;
    }

    title.textContent = '从模板创建项目';
    sub.textContent = '基于「' + t.name + '」实例化项目，模块、需求、流水线与 Agent 将一并带入';
    link.textContent = '← 返回模板库';
    link.href = '#/projects/templates';
    createBtn.textContent = '使用模板创建项目';

    document.getElementById('new-tpl-icon').textContent = t.code;
    document.getElementById('new-tpl-name').textContent = t.name;
    document.getElementById('new-tpl-meta').innerHTML =
      '<span>' + t.type + '</span><span>' + t.modules.length + ' 个模块</span><span>已用 ' + t.used + ' 次</span>';
    src.hidden = false;

    document.getElementById('new-name').value = t.name + ' 项目';
    document.getElementById('new-desc').value = t.desc + '（由模板预填，可修改）';
    if (typeSel) {
      Array.prototype.forEach.call(typeSel.options, function (o) {
        o.selected = o.text === t.type;
      });
    }

    var box = document.getElementById('new-modules');
    box.innerHTML = t.modules.map(function (m) {
      return '<label class="check"><input type="checkbox" checked value="' + m.name + '"> ' + m.name + '</label>';
    }).join('');
    document.getElementById('new-modules-hint').textContent =
      '已选 ' + t.modules.length + ' / ' + t.modules.length + ' · 可取消不需要的模块';
    modRow.hidden = false;

    var c = { p0: 0, p1: 0, p2: 0 };
    t.requirements.forEach(function (r) { c[r.p]++; });
    document.getElementById('new-tpl-aside-list').innerHTML =
      '<div class="new-step"><span class="n">1</span><div><b>' + t.modules.length + ' 个页面 / 模块</b>：' +
        t.modules.slice(0, 4).map(function (m) { return m.name; }).join('、') + '…</div></div>' +
      '<div class="new-step"><span class="n">2</span><div><b>' + t.requirements.length + ' 条需求模板</b>：P0 ' + c.p0 + ' · P1 ' + c.p1 + ' · P2 ' + c.p2 + '</div></div>' +
      '<div class="new-step"><span class="n">3</span><div><b>' + t.pipeline.length + ' 阶段流水线</b>：' +
        t.pipeline[0] + ' → … → ' + t.pipeline[t.pipeline.length - 1] + '</div></div>' +
      '<div class="new-step"><span class="n">4</span><div><b>' + t.agents.length + ' 个 Agent</b>：' +
        t.agents.map(function (a) { return a.role; }).join('、') + '</div></div>';
    aside.hidden = false;
  }

  var newModulesBox = document.getElementById('new-modules');
  if (newModulesBox) {
    newModulesBox.addEventListener('change', function () {
      var all = newModulesBox.querySelectorAll('input').length;
      var sel = newModulesBox.querySelectorAll('input:checked').length;
      document.getElementById('new-modules-hint').textContent =
        '已选 ' + sel + ' / ' + all + ' · 可取消不需要的模块';
    });
  }

  var newTplPreviewBtn = document.getElementById('new-tpl-preview');
  if (newTplPreviewBtn) {
    newTplPreviewBtn.addEventListener('click', function () {
      if (newTplId) openTplPreview(newTplId);
    });
  }

  // ===== ⑤ 新建项目（空项目 / 从模板） =====
  var createBtn = document.getElementById('create-project');
  if (createBtn) {
    createBtn.addEventListener('click', function () {
      var name = document.getElementById('new-name').value.trim();
      if (!name) {
        document.getElementById('new-name').focus();
        showToast('请先填写项目名称');
        return;
      }
      var summary = document.getElementById('success-summary');
      var openBtn = document.getElementById('success-open');
      document.getElementById('success-name').textContent = name;

      if (newTplId && TEMPLATES[newTplId]) {
        var t = TEMPLATES[newTplId];
        var selected = document.querySelectorAll('#new-modules input:checked').length;
        document.getElementById('new-success-title').textContent = '已从「' + t.name + '」模板创建项目';
        document.getElementById('success-stage').textContent = '当前阶段：AI 需求澄清';
        document.getElementById('success-desc').textContent =
          '已带入 ' + selected + ' 个模块与 ' + t.requirements.length + ' 条需求模板，Agent 正在生成首批任务。';
        summary.innerHTML =
          '<div><b>' + selected + '</b>个模块</div>' +
          '<div><b>' + t.requirements.length + '</b>条需求</div>' +
          '<div><b>' + t.pipeline.length + '</b>阶段流水线</div>' +
          '<div><b>' + t.agents.length + '</b>个 Agent</div>';
        summary.hidden = false;
        openBtn.textContent = '查看项目详情';
        openBtn.href = '#/project/' + t.demoProject;
        showToast('模板项目已创建');
      } else {
        document.getElementById('new-success-title').textContent = '空项目已创建';
        document.getElementById('success-stage').textContent = '当前阶段：需求澄清';
        document.getElementById('success-desc').textContent =
          '接下来可在项目详情的「需求」Tab 用 AI 对话 + 问题卡片补充需求。';
        summary.hidden = true;
        summary.innerHTML = '';
        openBtn.textContent = '查看示例项目详情';
        openBtn.href = '#/project/1';
        showToast('空项目已创建');
      }

      document.getElementById('new-form-card').hidden = true;
      document.getElementById('new-success').hidden = false;
      window.scrollTo(0, 0);
    });
  }

  var newAgain = document.getElementById('new-again');
  if (newAgain) {
    newAgain.addEventListener('click', function () {
      applyNewRoute(newTplId || '');
    });
  }

  var newQuickBtn = document.getElementById('new-quick-btn');
  if (newQuickBtn) {
    newQuickBtn.addEventListener('click', function () {
      var v = document.getElementById('new-quick').value.trim();
      if (!v) { showToast('先输入一句项目描述'); return; }
      document.getElementById('new-name').value = v;
      document.getElementById('new-desc').value = '目标：' + v + '（由 Copilot 预填，待补充）';
      showToast('Copilot 已预填项目信息');
    });
  }

  // ===== 待办中心 =====
  var TODO_GROUPS = {
    review:   { label: '待审核', tag: 'review',   action: '审核', toast: '低保真原型：审核页将在流水线详情中展示' },
    alert:    { label: '告警',   tag: 'alert',    action: '查看', toast: '低保真原型：详情页将在度量 / 流水线页展示' },
    confirm:  { label: '待确认', tag: 'confirm',  action: '确认', toast: '低保真原型：确认流程将在项目详情页展示' },
    task:     { label: '任务',   tag: 'task',     action: '开始', toast: '低保真原型：任务详情与 AI 协作将在后续页面展示' },
    accept:   { label: '待验收', tag: 'accept',   action: '验收', toast: '低保真原型：产物预览与验收将在项目详情页展示' },
    feedback: { label: '反馈',   tag: 'task',     action: '转需求', toast: '低保真原型：反馈转需求将在项目详情页展示' }
  };

  // age 为分钟数，用于排序
  var TODO_ITEMS = [
    // —— 负责人视角 ——
    { g: 'review', title: '用户模块 REST API 代码', project: '企业级 CRM 重构', from: '后端工程师 Agent 提交', age: 12, time: '12 分钟前' },
    { g: 'review', title: '登录页 UI 组件与交互稿', project: '智能客服工单系统', from: '前端工程师 Agent 提交', age: 32, time: '32 分钟前' },
    { g: 'review', title: '支付回调幂等性测试用例', project: '移动端电商小程序', from: '测试工程师 Agent 提交', age: 60, time: '1 小时前' },
    { g: 'review', title: '报表聚合查询 SQL 重构', project: '数据中台报表', from: '后端工程师 Agent 提交', age: 68, time: '1 小时前' },
    { g: 'review', title: 'OA 审批流权限模型设计', project: '内部 OA 审批流', from: '架构师 Agent 提交', age: 125, time: '2 小时前' },
    { g: 'review', title: '商品详情页 SSR 改造方案', project: '移动端电商小程序', from: '前端工程师 Agent 提交', age: 140, time: '2 小时前' },
    { g: 'review', title: '工单 SLA 超时升级规则引擎', project: '智能客服工单系统', from: '后端工程师 Agent 提交', age: 195, time: '3 小时前' },
    { g: 'review', title: '客户画像标签计算任务', project: '企业级 CRM 重构', from: '数据工程师 Agent 提交', age: 250, time: '4 小时前' },
    { g: 'review', title: '移动端支付 SDK 接入文档', project: '移动端电商小程序', from: '文档工程师 Agent 提交', age: 310, time: '5 小时前' },
    { g: 'review', title: '报表导出 Excel 性能优化', project: '数据中台报表', from: '后端工程师 Agent 提交', age: 1440, time: '昨天' },

    { g: 'alert', title: '流水线 #128 部署失败', project: '数据中台报表', from: '生产环境 · 缺少环境变量 DB_URL', age: 30, time: '30 分钟前' },
    { g: 'alert', title: 'AI 额度消耗异常', project: '智能客服工单系统', from: '今日调用量超阈值 180%', age: 45, time: '45 分钟前' },
    { g: 'alert', title: '代码审查积压超过 48 小时', project: '企业级 CRM 重构', from: '3 个 PR 未处理', age: 90, time: '1 小时前' },
    { g: 'alert', title: '测试覆盖率跌破 60%', project: '移动端电商小程序', from: '当前 54%', age: 160, time: '2 小时前' },
    { g: 'alert', title: 'Agent 任务连续失败 3 次', project: '内部 OA 审批流', from: '前端工程师 Agent', age: 220, time: '3 小时前' },
    { g: 'alert', title: '生产接口平均延迟超过 800ms', project: '企业级 CRM 重构', from: '监控告警', age: 300, time: '5 小时前' },
    { g: 'alert', title: '依赖库存在高危漏洞', project: '数据中台报表', from: 'log4j-core 2.14.1', age: 1500, time: '昨天' },

    { g: 'confirm', title: '需求澄清：收货地址校验规则？', project: '移动端电商小程序', from: '需求分析师 Agent', age: 120, time: '2 小时前' },
    { g: 'confirm', title: '需求澄清：客服工单是否需要 SLA 计时？', project: '智能客服工单系统', from: '需求分析师 Agent', age: 180, time: '3 小时前' },
    { g: 'confirm', title: '方案确认：数据中台改用 ClickHouse？', project: '数据中台报表', from: '架构师 Agent', age: 1440, time: '昨天' },
    { g: 'confirm', title: '方案确认：CRM 客户去重规则', project: '企业级 CRM 重构', from: '架构师 Agent', age: 1500, time: '昨天' },
    { g: 'confirm', title: '需求澄清：审批流是否支持会签？', project: '内部 OA 审批流', from: '需求分析师 Agent', age: 2880, time: '2 天前' },

    // —— 开发者视角 ——
    { g: 'task', title: '实现 CRM 用户模块 REST API', project: '企业级 CRM 重构', from: '后端开发 · 今日 18:00 到期', age: 20, time: '今日 18:00' },
    { g: 'task', title: '补充支付回调幂等测试', project: '移动端电商小程序', from: '测试协作 · 今日 20:00 到期', age: 25, time: '今日 20:00' },
    { g: 'task', title: '修复商品详情页白屏问题', project: '移动端电商小程序', from: '缺陷修复 · P1', age: 200, time: '明天到期' },
    { g: 'task', title: '工单列表分页性能优化', project: '智能客服工单系统', from: '后端开发', age: 210, time: '明天到期' },
    { g: 'task', title: '接入余额支付渠道', project: '移动端电商小程序', from: '后端开发', age: 1500, time: '2 天后' },
    { g: 'task', title: '报表导出异步任务队列', project: '数据中台报表', from: '后端开发', age: 1520, time: '2 天后' },
    { g: 'task', title: 'OA 审批节点权限校验', project: '内部 OA 审批流', from: '后端开发', age: 2900, time: '3 天后' },
    { g: 'task', title: '埋点上报接口兼容旧版本', project: '移动端电商小程序', from: '缺陷修复 · P2', age: 2950, time: '3 天后' },

    { g: 'review', title: 'PR !231 登录页组件重构', project: '智能客服工单系统', from: '前端工程师 Agent 提交', age: 32, time: '32 分钟前' },
    { g: 'review', title: 'PR !228 订单查询接口优化', project: '企业级 CRM 重构', from: '后端工程师 Agent 提交', age: 120, time: '2 小时前' },
    { g: 'review', title: 'PR !235 报表缓存层重构', project: '数据中台报表', from: '后端工程师 Agent 提交', age: 130, time: '2 小时前' },
    { g: 'review', title: 'PR !241 购物车状态同步', project: '移动端电商小程序', from: '前端工程师 Agent 提交', age: 240, time: '4 小时前' },
    { g: 'review', title: 'PR !246 审批消息推送修复', project: '内部 OA 审批流', from: '后端工程师 Agent 提交', age: 1440, time: '昨天' },

    { g: 'alert', title: '流水线 #131 单元测试失败（12/40）', project: '企业级 CRM 重构', from: '测试环境 · 断言超时', age: 50, time: '50 分钟前' },
    { g: 'alert', title: '流水线 #119 构建超时（超过 30 分钟）', project: '移动端电商小程序', from: '预发环境 · 待人工取消', age: 150, time: '2 小时前' },
    { g: 'alert', title: '流水线 #143 代码扫描发现 3 个阻断问题', project: '内部 OA 审批流', from: '测试环境 · 等待修复', age: 260, time: '4 小时前' },

    // —— 产品视角 ——
    { g: 'confirm', title: '退换货是否支持部分退货？', project: '移动端电商小程序', from: '需求分析师 Agent', age: 1440, time: '昨天' },
    { g: 'confirm', title: '会员积分有效期与清零规则？', project: '会员积分商城', from: '需求分析师 Agent', age: 1500, time: '昨天' },
    { g: 'confirm', title: '报表订阅支持哪些推送渠道？', project: '智能报表订阅服务', from: '需求分析师 Agent', age: 2880, time: '2 天前' },
    { g: 'confirm', title: '合同签署是否需要人脸核身？', project: '合同电子签平台', from: '需求分析师 Agent', age: 2900, time: '2 天前' },

    { g: 'accept', title: '登录页交互稿', project: '智能客服工单系统', from: '前端工程师 Agent 生成', age: 40, time: '待预览' },
    { g: 'accept', title: '商品详情页原型', project: '移动端电商小程序', from: '原型生成 Agent', age: 60, time: '待预览' },
    { g: 'accept', title: '工单列表页高保真视觉稿', project: '智能客服工单系统', from: 'UI 设计 Agent', age: 180, time: '待预览' },
    { g: 'accept', title: '报表看板交互原型', project: '数据中台报表', from: '原型生成 Agent', age: 1440, time: '待预览' },
    { g: 'accept', title: '积分商城首页 Banner 稿', project: '会员积分商城', from: 'UI 设计 Agent', age: 2900, time: '待预览' },

    { g: 'feedback', title: 'CRM 列表页加载慢', project: '企业级 CRM 重构', from: '销售团队反馈', age: 1440, time: '昨天' },
    { g: 'feedback', title: 'OA 审批缺少批量操作', project: '内部 OA 审批流', from: '行政部反馈', age: 2880, time: '2 天前' },
    { g: 'feedback', title: '小程序优惠券无法叠加使用', project: '移动端电商小程序', from: '用户社区反馈', age: 2900, time: '2 天前' },
    { g: 'feedback', title: '报表导出失败无任何提示', project: '数据中台报表', from: '运营团队反馈', age: 4300, time: '3 天前' },
    { g: 'feedback', title: '工单满意度评价入口不显眼', project: '智能客服工单系统', from: '客服组长反馈', age: 4400, time: '3 天前' }
  ];

  // 按时间排序前的稳定副本
  TODO_ITEMS.forEach(function (it, i) { it._i = i; });

  var todoGroup = 'all';
  var todoSearch = '';
  var todoProject = '';
  var todoSort = 'time';

  function getTodoList() {
    var kw = todoSearch.trim().toLowerCase();
    var list = TODO_ITEMS.filter(function (it) {
      if (todoGroup !== 'all' && it.g !== todoGroup) return false;
      if (todoProject && it.project !== todoProject) return false;
      if (kw) {
        var hay = (it.title + ' ' + it.project + ' ' + it.from).toLowerCase();
        if (hay.indexOf(kw) === -1) return false;
      }
      return true;
    });
    list.sort(function (a, b) {
      if (todoSort === 'project') return a.project.localeCompare(b.project, 'zh') || a._i - b._i;
      if (todoSort === 'type') return a.g.localeCompare(b.g) || a._i - b._i;
      return a.age - b.age || a._i - b._i;
    });
    return list;
  }

  function renderTodos() {
    var tbody = document.getElementById('todo-tbody');
    if (!tbody) return;
    document.querySelectorAll('#todo-group-tabs button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.todoGroup === todoGroup);
    });

    // 分类计数基于当前搜索 + 项目筛选（不含类别本身）
    var counts = { all: 0 };
    TODO_ITEMS.forEach(function (it) {
      if (todoProject && it.project !== todoProject) return;
      if (todoSearch.trim()) {
        var kw = todoSearch.trim().toLowerCase();
        if ((it.title + ' ' + it.project + ' ' + it.from).toLowerCase().indexOf(kw) === -1) return;
      }
      counts.all++;
      counts[it.g] = (counts[it.g] || 0) + 1;
    });
    document.querySelectorAll('[data-todo-count]').forEach(function (el) {
      el.textContent = counts[el.dataset.todoCount] || 0;
    });
    var subTotal = document.getElementById('todo-sub-total');
    if (subTotal) subTotal.textContent = TODO_ITEMS.length;
    var subReview = document.getElementById('todo-sub-review');
    if (subReview) subReview.textContent = TODO_ITEMS.filter(function (i) { return i.g === 'review'; }).length;
    var subAlert = document.getElementById('todo-sub-alert');
    if (subAlert) subAlert.textContent = TODO_ITEMS.filter(function (i) { return i.g === 'alert'; }).length;

    var list = getTodoList();
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:32px 12px">没有符合条件的待办，试试调整筛选条件</td></tr>';
    } else {
      tbody.innerHTML = list.map(function (it) {
        var g = TODO_GROUPS[it.g];
        return '<tr>' +
          '<td><span class="tag ' + g.tag + '">' + g.label + '</span></td>' +
          '<td><div class="proj-name">' + it.title + '</div></td>' +
          '<td>' + it.project + '</td>' +
          '<td><span style="color:var(--muted);font-size:11px">' + it.from + '</span></td>' +
          '<td><span style="color:var(--muted);font-size:11px">' + it.time + '</span></td>' +
          '<td><button class="btn sm primary" data-toast="' + g.toast + '">' + g.action + '</button></td>' +
          '</tr>';
      }).join('');
    }
    var countEl = document.getElementById('todo-result-count');
    if (countEl) countEl.textContent = list.length;
  }

  document.querySelectorAll('#todo-group-tabs button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      todoGroup = btn.dataset.todoGroup;
      renderTodos();
    });
  });
  ['todo-search', 'todo-filter-project', 'todo-sort'].forEach(function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener(id === 'todo-search' ? 'input' : 'change', function () {
      if (id === 'todo-search') todoSearch = el.value;
      else if (id === 'todo-filter-project') todoProject = el.value;
      else todoSort = el.value;
      renderTodos();
    });
  });
  var todoReset = document.getElementById('todo-filter-reset');
  if (todoReset) {
    todoReset.addEventListener('click', function () {
      todoGroup = 'all';
      todoSearch = '';
      todoProject = '';
      todoSort = 'time';
      document.getElementById('todo-search').value = '';
      document.getElementById('todo-filter-project').value = '';
      document.getElementById('todo-sort').value = 'time';
      renderTodos();
    });
  }


  // ===== 流水线原型：AI 阶段 + CI 运行 =====
  var PIPELINE_RUNS = [
    {
      id: '142', branch: 'main', status: '成功', statusKey: 'ok', duration: '4m12s', age: '8 分钟前', trigger: '后端工程师 Agent',
      project: '企业级 CRM 重构', commit: 'a8f2c31', coverage: '86%',
      ai: [
        { name: '需求澄清', st: 'ok', d: '11/18', agent: 'RA' },
        { name: '方案设计', st: 'ok', d: '11/25', agent: 'ARCH' },
        { name: 'AI 编码', st: 'ok', d: '11/28', agent: 'FE/BE' },
        { name: '代码审查', st: 'ok', d: '12/02', agent: 'CR' },
        { name: '自动化测试', st: 'ok', d: '12/06', agent: 'QA' },
        { name: '预发验收', st: 'ok', d: '12/08', agent: 'PM' }
      ],
      ci: [
        { name: '拉取代码', st: 'ok', d: '12s' }, { name: '安装依赖', st: 'ok', d: '48s' },
        { name: '单元测试', st: 'ok', d: '1m12s' }, { name: '构建', st: 'ok', d: '56s' },
        { name: '代码扫描', st: 'ok', d: '34s' }, { name: '部署预发', st: 'ok', d: '42s' }
      ],
      failure: null
    },
    {
      id: '141', branch: 'feat/customer', status: '成功', statusKey: 'ok', duration: '4m02s', age: '1 小时前', trigger: '前端工程师 Agent',
      project: '企业级 CRM 重构', commit: 'f31d90a', coverage: '82%',
      ai: [
        { name: '需求澄清', st: 'ok', d: '11/18', agent: 'RA' },
        { name: '方案设计', st: 'ok', d: '11/25', agent: 'ARCH' },
        { name: 'AI 编码', st: 'ok', d: '11/30', agent: 'FE' },
        { name: '代码审查', st: 'ok', d: '12/03', agent: 'CR' },
        { name: '自动化测试', st: 'ok', d: '12/07', agent: 'QA' },
        { name: '预发验收', st: 'ok', d: '12/08', agent: 'PM' }
      ],
      ci: [
        { name: '拉取代码', st: 'ok', d: '14s' }, { name: '安装依赖', st: 'ok', d: '52s' },
        { name: '单元测试', st: 'ok', d: '1m08s' }, { name: '构建', st: 'ok', d: '51s' },
        { name: '代码扫描', st: 'ok', d: '29s' }, { name: '部署预发', st: 'ok', d: '28s' }
      ],
      failure: null
    },
    {
      id: '140', branch: 'feat/permission', status: '失败', statusKey: 'bad', duration: '2m31s', age: '2 小时前', trigger: '后端工程师 Agent',
      project: '企业级 CRM 重构', commit: 'b72e4c9', coverage: '64%',
      ai: [
        { name: '需求澄清', st: 'ok', d: '11/18', agent: 'RA' },
        { name: '方案设计', st: 'ok', d: '11/25', agent: 'ARCH' },
        { name: 'AI 编码', st: 'ok', d: '12/01', agent: 'BE' },
        { name: '代码审查', st: 'ok', d: '12/04', agent: 'CR' },
        { name: '自动化测试', st: 'fail', d: '12/08', agent: 'QA' },
        { name: '预发验收', st: 'wait', d: '—', agent: 'PM' }
      ],
      ci: [
        { name: '拉取代码', st: 'ok', d: '11s' }, { name: '安装依赖', st: 'ok', d: '46s' },
        { name: '单元测试', st: 'fail', d: '1m34s' }, { name: '构建', st: 'wait', d: '—' },
        { name: '代码扫描', st: 'wait', d: '—' }, { name: '部署预发', st: 'wait', d: '—' }
      ],
      failure: {
        reason: '缺少环境变量 DB_URL',
        detail: '单元测试阶段 3 个用例失败：权限隔离查询返回空结果。环境变量 DB_URL 未在 pre-release 中配置。',
        suggestion: '建议：补齐 DB_URL 后重跑 #140；或回滚到 #139 后重新部署预发。'
      }
    },
    {
      id: '139', branch: 'feat/login', status: '待审核', statusKey: 'warn', duration: '3m45s', age: '昨天', trigger: '前端工程师 Agent',
      project: '企业级 CRM 重构', commit: 'c19ae52', coverage: '79%',
      ai: [
        { name: '需求澄清', st: 'ok', d: '11/18', agent: 'RA' },
        { name: '方案设计', st: 'ok', d: '11/25', agent: 'ARCH' },
        { name: 'AI 编码', st: 'ok', d: '11/29', agent: 'FE' },
        { name: '代码审查', st: 'ok', d: '12/02', agent: 'CR' },
        { name: '自动化测试', st: 'ok', d: '12/07', agent: 'QA' },
        { name: '预发验收', st: 'wait', d: '待审批', agent: 'PM' }
      ],
      ci: [
        { name: '拉取代码', st: 'ok', d: '13s' }, { name: '安装依赖', st: 'ok', d: '50s' },
        { name: '单元测试', st: 'ok', d: '1m02s' }, { name: '构建', st: 'ok', d: '54s' },
        { name: '代码扫描', st: 'ok', d: '31s' }, { name: '部署预发', st: 'ok', d: '35s' }
      ],
      failure: null
    }
  ];
  var activePipelineId = '142';
  var pipelineProject = '企业级 CRM 重构';
  var pipelineQuery = '';
  var pipelineStatusFilter = '';

  function pipelineSimpleRun(id, project, branch, status, statusKey, duration, age, trigger, coverage, failStage) {
    var ai = [
      { name: '需求澄清', st: 'ok', d: '11/18', agent: 'RA' },
      { name: '方案设计', st: 'ok', d: '11/25', agent: 'ARCH' },
      { name: 'AI 编码', st: 'ok', d: '11/28', agent: 'FE/BE' },
      { name: '代码审查', st: 'ok', d: '12/02', agent: 'CR' },
      { name: '自动化测试', st: failStage ? 'fail' : 'ok', d: '12/06', agent: 'QA' },
      { name: '预发验收', st: failStage ? 'wait' : 'ok', d: failStage ? '—' : '12/08', agent: 'PM' }
    ];
    var ci = [
      { name: '拉取代码', st: 'ok', d: '12s' }, { name: '安装依赖', st: 'ok', d: '46s' },
      { name: '单元测试', st: failStage ? 'fail' : 'ok', d: failStage ? '1m20s' : '1m02s' },
      { name: '构建', st: failStage ? 'wait' : 'ok', d: failStage ? '—' : '50s' },
      { name: '代码扫描', st: failStage ? 'wait' : 'ok', d: failStage ? '—' : '30s' },
      { name: '部署预发', st: failStage ? 'wait' : 'ok', d: failStage ? '—' : '38s' }
    ];
    return {
      id: id, project: project, branch: branch, status: status, statusKey: statusKey,
      duration: duration, age: age, trigger: trigger, commit: 'm' + id + 'a91', coverage: coverage,
      ai: ai, ci: ci,
      failure: failStage ? {
        reason: '测试失败：' + failStage,
        detail: '本次运行在「' + failStage + '」阶段失败，请查看日志定位具体原因。',
        suggestion: '建议：复后重跑，或回滚到上一成功版本。'
      } : null
    };
  }
  var PIPELINE_EXTRA_RUNS = [
    pipelineSimpleRun('118', '智能客服工单系统', 'main', '成功', 'ok', '3m58s', '18 分钟前', '前端工程师 Agent', '81%'),
    pipelineSimpleRun('117', '智能客服工单系统', 'feat/sla', '失败', 'bad', '2m46s', '3 小时前', '后端工程师 Agent', '67%', 'SLA 计时测试'),
    pipelineSimpleRun('096', '移动端电商小程序', 'main', '成功', 'ok', '4m36s', '32 分钟前', '前端工程师 Agent', '84%'),
    pipelineSimpleRun('095', '移动端电商小程序', 'feat/cart', '待审核', 'warn', '3m52s', '昨天', '前端工程师 Agent', '78%'),
    pipelineSimpleRun('074', '数据中台报表', 'feat/metric', '失败', 'bad', '2m12s', '4 小时前', '后端工程师 Agent', '62%', '指标口径校验'),
    pipelineSimpleRun('073', '数据中台报表', 'main', '成功', 'ok', '5m04s', '昨天', '数据工程师 Agent', '88%')
  ];

  // 更多历史运行数据（用于演示滚动与筛选）
  var MORE_PIPELINE_RUNS = [
    { project: '企业级 CRM 重构', ids: ['138', '137', '136', '135', '134', '133', '132', '131'], branches: ['main', 'feat/import', 'feat/permission', 'fix/login', 'feat/report', 'main', 'feat/export', 'fix/list'] },
    { project: '智能客服工单系统', ids: ['116', '115', '114', '113', '112', '111', '110', '109'], branches: ['main', 'feat/sla', 'feat/kb', 'fix/notify', 'main', 'feat/transfer', 'fix/search', 'feat/eval'] },
    { project: '移动端电商小程序', ids: ['094', '093', '092', '091', '090', '089', '088', '087'], branches: ['main', 'feat/cart', 'feat/pay', 'fix/address', 'main', 'feat/coupon', 'fix/order', 'feat/member'] },
    { project: '数据中台报表', ids: ['072', '071', '070', '069', '068', '067', '066', '065'], branches: ['main', 'feat/metric', 'fix/etl', 'main', 'feat/chart', 'feat/alert', 'fix/query', 'main'] }
  ];
  MORE_PIPELINE_RUNS.forEach(function (g, gi) {
    g.ids.forEach(function (id, i) {
      var mod = (i + gi) % 5;
      var st = mod === 0 ? '成功' : mod === 1 ? '成功' : mod === 2 ? '失败' : mod === 3 ? '待审核' : '成功';
      var key = st === '成功' ? 'ok' : st === '失败' ? 'bad' : 'warn';
      var failStage = st === '失败' ? (i % 2 ? '接口契约测试' : '数据校验') : null;
      var triggers = ['后端工程师 Agent', '前端工程师 Agent', '测试工程师 Agent', '架构师 Agent'];
      var r = pipelineSimpleRun(id, g.project, g.branches[i], st, key,
        (3 + (i % 3)) + 'm' + (10 + i * 3) + 's', (i + 1) + ' 天前', triggers[i % triggers.length],
        (62 + ((i * 7 + gi * 5) % 30)) + '%', failStage);
      PIPELINE_EXTRA_RUNS.push(r);
    });
  });

  function pipelineAllRuns() { return PIPELINE_RUNS.concat(PIPELINE_EXTRA_RUNS); }
  function pipelineProjectRuns() {
    return pipelineAllRuns().filter(function (r) { return r.project === pipelineProject; });
  }
  function pipelineFilteredRuns() {
    var q = pipelineQuery.toLowerCase();
    return pipelineProjectRuns().filter(function (r) {
      if (pipelineStatusFilter && r.status !== pipelineStatusFilter) return false;
      if (!q) return true;
      return (r.id + ' ' + r.branch + ' ' + r.trigger).toLowerCase().indexOf(q) > -1;
    });
  }

  // 部署产物 / 访问地址（失败与待审核运行不产出，展示空状态）
  var PIPELINE_DEPLOY_TARGETS = {
    '企业级 CRM 重构': { pre: 'crm-pre.softfactory.dev', prod: 'crm.softfactory.com', pkg: 'crm-web', repo: 'crm/web' },
    '智能客服工单系统': { pre: 'ticket-pre.softfactory.dev', prod: 'ticket.softfactory.com', pkg: 'ticket-service', repo: 'ticket/service' },
    '移动端电商小程序': { pre: 'shop-pre.softfactory.dev', prod: 'shop.softfactory.com', pkg: 'shop-miniapp', repo: 'shop/miniapp' },
    '数据中台报表': { pre: 'bi-pre.softfactory.dev', prod: 'bi.softfactory.com', pkg: 'bi-portal', repo: 'bi/portal' }
  };
  function pipelineDeployInfo(r) {
    if (!r || r.statusKey === 'bad' || r.statusKey === 'warn') return null;
    var t = PIPELINE_DEPLOY_TARGETS[r.project] || PIPELINE_DEPLOY_TARGETS['企业级 CRM 重构'];
    var ver = 'v1.8.0-' + r.id;
    var size = (30 + (parseInt(r.id, 10) % 18) + 0.6).toFixed(1) + ' MB';
    return {
      version: ver,
      urls: [
        { env: '预发', cls: 'pre', url: 'https://' + t.pre + '/r/' + r.id, note: '自动部署' },
        { env: '生产', cls: 'prod', url: 'https://' + t.prod, note: '已发布' }
      ],
      artifact: { name: t.pkg + '-' + ver + '.tar.gz', size: size, sha: 'sha256:9f2c4a…a81e' },
      image: 'registry.softfactory.dev/' + t.repo + ':' + ver,
      build: { no: 'B-20261208-' + r.id, commit: r.commit, time: '12/08 15:42', duration: r.duration },
      deployBy: '赵磊',
      envs: '预发 + 生产',
      history: [
        { time: '12/08 15:46', env: '预发', action: '自动部署', by: '流水线', result: '成功', cls: 'ok' },
        { time: '12/08 15:52', env: '生产', action: '灰度发布 10%', by: '赵磊', result: '成功', cls: 'ok' }
      ]
    };
  }
  function pipelineDeploySection(r) {
    var d = pipelineDeployInfo(r);
    if (!d) {
      var isPending = r.statusKey === 'warn';
      var failStage = (r.ci.filter(function (s) { return s.st === 'fail'; })[0] || {}).name || '自动化测试';
      return '<div class="pipeline-section pipeline-deploy-section">' +
        '<div class="ps-head"><b>部署产物 / 访问地址</b><span class="hint">' + (isPending ? '生产待审批' : '未产出') + '</span></div>' +
        '<div class="deploy-empty">' +
          '<span class="de-icon">' + (isPending ? '⏳' : '✕') + '</span>' +
          '<b>' + (isPending ? '生产产物待审批后生成' : '本次运行未产出部署产物') + '</b>' +
          '<p>' + (isPending
            ? '本次运行已完成预发部署，审批通过后自动生成生产产物、访问地址与下载链接。'
            : '流水线在「' + failStage + '」阶段失败，未进入构建与部署；修复后重跑即可生成产物。') + '</p>' +
          '<div class="pf-actions">' +
            '<button class="btn sm" data-pipeline-action="查看日志">查看日志</button>' +
            (isPending
              ? '<button class="btn sm primary" data-pipeline-action="审批通过 #' + r.id + '">审批通过</button>'
              : '<button class="btn sm primary" data-pipeline-action="重跑 #' + r.id + '">重跑流水线</button>') +
          '</div>' +
        '</div></div>';
    }
    return '<div class="pipeline-section pipeline-deploy-section">' +
      '<div class="ps-head"><b>部署产物 / 访问地址</b><span class="hint">' + d.version + ' · 预发与生产均已部署</span></div>' +
      '<div class="deploy-grid">' +
        '<div class="deploy-block"><div class="db-title">访问地址</div>' +
          d.urls.map(function (u) {
            return '<div class="deploy-url">' +
              '<span class="du-tag ' + u.cls + '">' + u.env + '</span>' +
              '<a href="' + u.url + '" data-open-url="' + u.url + '" title="' + u.url + '">' + u.url + '</a>' +
              '<span class="du-note">' + u.note + '</span>' +
              '<span class="du-actions">' +
                '<button type="button" data-copy-url="' + u.url + '">复制</button>' +
                '<button type="button" data-open-url="' + u.url + '">打开</button>' +
              '</span></div>';
          }).join('') +
        '</div>' +
        '<div class="deploy-block"><div class="db-title">构建产物</div>' +
          '<div class="deploy-file"><span class="df-icon">PKG</span>' +
            '<div><b title="' + d.artifact.name + '">' + d.artifact.name + '</b><span>' + d.artifact.size + ' · ' + d.artifact.sha + '</span></div>' +
            '<button type="button" data-download-artifact="' + d.artifact.name + '">下载</button></div>' +
          '<div class="deploy-kv">' +
            '<div><span>镜像</span><b title="' + d.image + '">' + d.image + '</b></div>' +
            '<div><span>构建号</span><b>' + d.build.no + '</b></div>' +
            '<div><span>Commit</span><b>' + d.build.commit + '</b></div>' +
            '<div><span>构建时间</span><b>' + d.build.time + '</b></div>' +
            '<div><span>部署人</span><b>' + d.deployBy + '</b></div>' +
            '<div><span>环境</span><b>' + d.envs + '</b></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="deploy-history"><div class="db-title">部署历史</div>' +
        d.history.map(function (h) {
          return '<div class="dh-row"><time>' + h.time + '</time><span class="dh-env">' + h.env + '</span><b>' + h.action + '</b><span>' + h.by + '</span><span class="pill ' + h.cls + '"><i></i>' + h.result + '</span></div>';
        }).join('') +
      '</div></div>';
  }

  function pipelineStatusPill(run) {
    var cls = run.statusKey === 'ok' ? 'ok' : run.statusKey === 'bad' ? 'bad' : 'warn';
    return '<span class="pill ' + cls + '"><i></i>' + run.status + '</span>';
  }
  function pipelineStageChips(stages, isCI) {
    return stages.map(function (s) {
      var cls = s.st === 'ok' ? 'done' : s.st === 'fail' ? 'fail' : '';
      var label = s.st === 'ok' ? '✓ ' : s.st === 'fail' ? '✕ ' : '○ ';
      return '<span class="stage-chip ' + cls + '">' + label + s.name +
        '<b>' + s.d + '</b>' + (!isCI && s.agent ? '<em>' + s.agent + '</em>' : '') + '</span>';
    }).join('<span class="stage-arrow">→</span>');
  }
  function renderPipelineRuns() {
    var box = document.getElementById('pipeline-runs');
    if (!box) return;
    var runs = pipelineFilteredRuns();
    var countEl = document.getElementById('pipeline-count');
    if (countEl) countEl.textContent = runs.length + ' 次';
    if (!runs.length) {
      box.innerHTML = '<div class="pipeline-empty">没有符合筛选条件的运行记录</div>';
      return;
    }
    box.innerHTML = runs.map(function (r) {
      return '<button class="pipeline-run' + (r.id === activePipelineId ? ' active' : '') + '" data-pipeline-run="' + r.id + '">' +
        '<div class="pr-top"><b>#' + r.id + '</b>' + pipelineStatusPill(r) + '<span class="pr-age">' + r.age + '</span></div>' +
        '<div class="pr-branch">' + r.branch + '</div>' +
        '<div class="pr-meta">' + r.trigger + ' · ' + r.duration + ' · ' + r.coverage + ' 覆盖率</div>' +
        '</button>';
    }).join('');
  }

  function renderPipelineDetail() {
    var box = document.getElementById('pipeline-detail');
    if (!box) return;
    var r = null;
    var runs = pipelineProjectRuns();
    if (!runs.some(function (x) { return x.id === activePipelineId; })) activePipelineId = runs.length ? runs[0].id : '';
    pipelineAllRuns().forEach(function (x) { if (x.id === activePipelineId) r = x; });
    if (!r) return;
    var failHTML = '';
    if (r.failure) {
      failHTML = '<div class="pipeline-fail">' +
        '<div class="pf-head"><b>✕ 失败处理</b><span class="pill bad"><i></i>' + r.failure.reason + '</span></div>' +
        '<p>' + r.failure.detail + '</p>' +
        '<div class="pf-suggest">' + r.failure.suggestion + '</div>' +
        '<div class="pf-actions">' +
          '<button class="btn sm primary" data-pipeline-action="重试流水线 #' + r.id + '">重试流水线</button>' +
          '<button class="btn sm" data-pipeline-action="查看完整日志">查看日志</button>' +
          '<button class="btn sm" data-pipeline-action="回滚到上一成功版本">回滚版本</button>' +
        '</div></div>';
    }
    var reviewHTML = r.status === '待审核'
      ? '<div class="pipeline-review"><b>待你审批</b><span>预发验收通过后才能发布生产。</span>' +
        '<div class="pf-actions"><button class="btn sm primary" data-pipeline-action="审批通过 #' + r.id + '">审批通过</button>' +
        '<button class="btn sm" data-pipeline-action="驳回并填写原因">驳回</button></div></div>'
      : '';
    box.innerHTML =
      '<div class="pipeline-detail-head">' +
        '<div><div class="pd-title"><b>#' + r.id + '</b> ' + r.branch + ' ' + pipelineStatusPill(r) + '</div>' +
        '<div class="pd-sub">' + r.project + ' · commit ' + r.commit + ' · 触发者 ' + r.trigger + ' · ' + r.age + '</div></div>' +
        '<div class="pd-actions">' +
          '<button class="btn sm" data-pipeline-action="查看日志">查看日志</button>' +
          '<button class="btn sm primary" data-pipeline-action="重跑 #' + r.id + '">重跑</button>' +
        '</div></div>' +
      '<div class="pipeline-section"><div class="ps-head"><b>CI 构建与部署</b><span class="hint">总耗时 ' + r.duration + ' · 覆盖率 ' + r.coverage + '</span></div>' +
        '<div class="pipeline-flow">' + pipelineStageChips(r.ci, true) + '</div>' +
        '<div class="pipeline-bars">' + r.ci.map(function (s) {
          var w = s.d === '—' ? 0 : Math.max(6, Math.min(100, parseInt(s.d, 10) || 20));
          var cls = s.st === 'fail' ? 'fail' : (s.st === 'ok' ? '' : 'wait');
          return '<div class="pb-row"><span>' + s.name + '</span><div class="pb-track"><i class="' + cls + '" style="width:' + (s.st === 'wait' ? 0 : w) + '%"></i></div><b>' + s.d + '</b></div>';
        }).join('') + '</div></div>' +
      pipelineDeploySection(r) +
      failHTML + reviewHTML +
      '<div class="pipeline-section"><div class="ps-head"><b>流水线配置 / 编排</b>' +
        '<button class="btn sm" data-pipeline-action="打开流水线配置">编辑编排</button></div>' +
        '<div class="pipeline-config">' +
          '<div><span>触发条件</span><b>main / feat/* push · 手动触发</b></div>' +
          '<div><span>Agent 团队</span><b>RA · ARCH · FE/BE · CR · QA · PM</b></div>' +
          '<div><span>通知规则</span><b>失败即时通知负责人 · 待审核提醒审批人</b></div>' +
          '<div><span>发布策略</span><b>预发自动部署 · 生产需人工审批</b></div>' +
        '</div></div>' +
      '<div class="pipeline-section"><div class="ps-head"><b>近 7 天运行趋势</b><span class="hint">成功 / 失败 / 待审核</span></div>' +
        '<div class="pipeline-trend">' +
          [['12/02', 3, 1, 0], ['12/03', 4, 0, 1], ['12/04', 2, 2, 0], ['12/05', 5, 0, 0], ['12/06', 3, 1, 1], ['12/07', 4, 0, 0], ['12/08', 2, 1, 1]].map(function (d) {
            return '<div class="pt-col"><div class="pt-stack">' +
              '<i class="wait" style="height:' + d[3] * 14 + 'px"></i>' +
              '<i class="fail" style="height:' + d[2] * 14 + 'px"></i>' +
              '<i class="ok" style="height:' + d[1] * 14 + 'px"></i>' +
              '</div><span>' + d[0] + '</span></div>';
          }).join('') +
        '</div>' +
        '<div class="pt-legend"><span><i class="ok"></i>成功</span><span><i class="fail"></i>失败</span><span><i class="wait"></i>待审核</span></div>' +
      '</div>' +
      '<div class="pipeline-section"><div class="ps-head"><b>最近变更</b><span class="hint">影响当前流水线</span></div>' +
        '<ul class="pipeline-changes">' +
          '<li><b>12/08 10:12</b><span>张明调整了失败策略：失败即停止后续阶段</span></li>' +
          '<li><b>12/06 16:40</b><span>QA Agent 补充预发验收用例 6 条</span></li>' +
          '<li><b>12/04 09:18</b><span>新增代码审查 Agent，作为发布前置条件</span></li>' +
          '<li><b>12/02 14:05</b><span>触发条件由 main push 扩展为 main / feat/*</span></li>' +
        '</ul>' +
      '</div>';
  }
  function renderPipelineMetrics() {
    var box = document.getElementById('pipeline-metrics');
    if (!box) return;
    var runs = pipelineProjectRuns();
    var total = runs.length || 1;
    var ok = runs.filter(function (r) { return r.statusKey === 'ok'; });
    var fail = runs.filter(function (r) { return r.statusKey === 'bad'; });
    var review = runs.filter(function (r) { return r.statusKey === 'warn'; });
    var success = Math.round(ok.length / total * 100);
    var avgMin = Math.round(runs.reduce(function (s, r) {
      var m = r.duration.match(/(\d+)m(\d+)s/);
      return s + (m ? parseInt(m[1], 10) + parseInt(m[2], 10) / 60 : 0);
    }, 0) / total * 10) / 10;
    var cov = Math.round(runs.reduce(function (s, r) { return s + parseInt(r.coverage, 10); }, 0) / total);
    var groups = [
      {
        title: '成功率 / 耗时', items: [
          { label: '成功率', value: success + '%', cls: success >= 75 ? 'ok' : 'warn' },
          { label: '平均耗时', value: avgMin + 'm' },
          { label: '失败运行', value: fail.length + ' 次', cls: fail.length ? 'bad' : '' },
          { label: '待审核', value: review.length + ' 次', cls: 'warn' }
        ]
      },
      {
        title: 'DORA 四项指标', items: [
          { label: '部署频率', value: ok.length + ' 次 / 周' },
          { label: '变更前置时间', value: '1.8 天' },
          { label: '变更失败率', value: Math.round(fail.length / total * 100) + '%', cls: fail.length ? 'bad' : 'ok' },
          { label: '平均恢复时长', value: '42 min' }
        ]
      },
      {
        title: '质量 / Agent 指标', items: [
          { label: '代码审查采纳率', value: '71%' },
          { label: '平均测试覆盖率', value: cov + '%', cls: cov >= 80 ? 'ok' : 'warn' },
          { label: '缺陷逃逸率', value: '4.2%' },
          { label: 'AI 完成任务', value: runs.length * 7 + ' 项' }
        ]
      }
    ];
    box.innerHTML = groups.map(function (g) {
      return '<div class="pipeline-metric-group"><div class="pmg-title">' + g.title + '</div>' +
        '<div class="pmg-items">' + g.items.map(function (it) {
          return '<div class="pmg-item"><span>' + it.label + '</span><b class="' + (it.cls || '') + '">' + it.value + '</b></div>';
        }).join('') + '</div></div>';
    }).join('');
  }

  function renderPipelines() {
    var sel = document.getElementById('pipeline-project');
    if (sel) {
      var projects = ['企业级 CRM 重构', '智能客服工单系统', '移动端电商小程序', '数据中台报表'];
      sel.innerHTML = projects.map(function (x) {
        return '<option value="' + x + '"' + (x === pipelineProject ? ' selected' : '') + '>' + x + '</option>';
      }).join('');
    }
    renderPipelineMetrics();
    renderPipelineRuns();
    renderPipelineDetail();
  }

  function closePipelineOverlays() {
    ['pipeline-new-modal', 'pipeline-rerun-modal', 'pipeline-log-drawer'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.hidden = true;
    });
  }

  function openPipelineNewModal() {
    closePipelineOverlays();
    var sel = document.getElementById('new-pipeline-project');
    if (sel) sel.value = pipelineProject;
    var m = document.getElementById('pipeline-new-modal');
    if (m) m.hidden = false;
  }

  function openPipelineRerunModal() {
    closePipelineOverlays();
    var r = null;
    pipelineAllRuns().forEach(function (x) { if (x.id === activePipelineId) r = x; });
    var box = document.getElementById('rerun-summary');
    if (box && r) box.innerHTML = '运行 #<b>' + r.id + '</b> · ' + r.branch + ' · ' + r.project + '<br>触发者：' + r.trigger + ' · 分支：' + r.branch;
    var m = document.getElementById('pipeline-rerun-modal');
    if (m) m.hidden = false;
  }

  function openPipelineLogDrawer() {
    closePipelineOverlays();
    var r = null;
    pipelineAllRuns().forEach(function (x) { if (x.id === activePipelineId) r = x; });
    if (!r) return;
    var tabs = document.getElementById('pipeline-log-tabs');
    if (tabs) {
      tabs.innerHTML = r.ci.map(function (s, i) {
        return '<button class="log-tab' + (i === 0 ? ' on' : '') + '" data-log-stage="' + i + '">' + s.name + '</button>';
      }).join('');
    }
    window.__pipelineLogRun = r;
    renderPipelineLogs(0);
    var m = document.getElementById('pipeline-log-drawer');
    if (m) m.hidden = false;
  }

  function renderPipelineLogs(idx) {
    var r = window.__pipelineLogRun;
    var box = document.getElementById('pipeline-log-content');
    if (!r || !box) return;
    var s = r.ci[idx] || r.ci[0];
    var fail = s.st === 'fail';
    box.innerHTML =
      '<div class="log-head"><b>#' + r.id + ' / ' + s.name + '</b><span class="pill ' + (fail ? 'bad' : 'ok') + '"><i></i>' + (fail ? '失败' : '成功') + '</span></div>' +
      '<div class="log-meta">分支 ' + r.branch + ' · commit ' + r.commit + ' · 耗时 ' + s.d + '</div>' +
      '<pre class="log-code">' +
      '[00:00] ▶ 开始执行 ' + s.name + '\n' +
      '[00:03] 读取配置：' + r.project + ' / ' + r.branch + '\n' +
      '[00:08] 拉取 commit ' + r.commit + '\n' +
      (fail ? '[01:12] ✕ 单元测试失败：3 个用例未通过\n[01:13] ✕ DB_URL 未配置，权限隔离查询返回空结果\n[01:14] ✕ 任务中止，未进入构建阶段'
            : '[01:02] ✓ 校验通过\n[01:04] ✓ 产物已生成\n[01:06] ✓ 阶段完成，耗时 ' + s.d) +
      '\n[01:10] 采集阶段指标：耗时 / 成功率 / 错误码分布' +
      '\n[01:14] 写入审计日志：运行 ' + r.id + ' · ' + s.name +
      '\n[01:18] 同步 Agent 任务状态：' + r.trigger +
      '\n[01:22] 检查产物清单与版本号' +
      '\n[01:26] 生成可观测指标快照（DORA / 质量 / Agent）' +
      '\n[01:30] 通知订阅者：运行 ' + (fail ? '失败' : '完成') +
      '\n[01:34] 归档运行记录，保留 30 天' +
      '\n[01:38] 同步指标到项目看板（成功率 / 耗时 / DORA）' +
      '\n[01:42] 校验 Agent 任务状态与产物一致性' +
      '\n[01:46] 生成阶段摘要报告' +
      '\n[01:50] 写入审计日志：操作人 ' + r.trigger +
      '\n[01:54] 检查发布窗口与审批状态' +
      '\n[01:58] 同步需求状态与开发任务' +
      '\n[02:02] 记录可观测指标快照' +
      '\n[02:06] 核对制品版本与提交号' +
      '\n[02:10] 通知订阅者：' + (fail ? '失败告警' : '运行完成') +
      '\n[02:14] 归档日志到对象存储' +
      '\n[02:18] 更新流水线健康度评分' +
      '\n[02:22] 完成回调与清理' +
      '\n[done] 流水线运行结束</pre>' +
      '<div class="log-actions"><button class="btn sm" data-pipeline-action="复制日志">复制日志</button>' +
      '<button class="btn sm" data-pipeline-action="下载日志">下载日志</button></div>';
  }

  function showPipelineConfig(on) {
    var main = document.getElementById('pipeline-main-view');
    var cfg = document.getElementById('pipeline-config-view');
    if (main) main.hidden = !!on;
    if (cfg) cfg.hidden = !on;
    if (on) window.scrollTo(0, 0);
  }

  document.addEventListener('click', function (e) {
    if (!pipelinesView || pipelinesView.hidden) return;
    var runBtn = e.target.closest('[data-pipeline-run]');
    if (runBtn) {
      activePipelineId = runBtn.dataset.pipelineRun;
      renderPipelineRuns();
      renderPipelineDetail();
      return;
    }
    var logTab = e.target.closest('[data-log-stage]');
    if (logTab) {
      document.querySelectorAll('.log-tab').forEach(function (b) { b.classList.remove('on'); });
      logTab.classList.add('on');
      renderPipelineLogs(parseInt(logTab.dataset.logStage, 10));
      return;
    }
    if (e.target.closest('[data-pipeline-close]')) { closePipelineOverlays(); return; }
    if (e.target.closest('#pipeline-new-confirm')) {
      closePipelineOverlays();
      showToast('流水线已创建 · 低保真原型');
      return;
    }
    if (e.target.closest('#pipeline-rerun-confirm')) {
      closePipelineOverlays();
      showToast('已触发重跑 · 低保真原型');
      return;
    }
    if (e.target.closest('#pipeline-config-save')) { showToast('编排已保存 · 低保真原型'); return; }
    if (e.target.closest('#pipeline-config-back')) { showPipelineConfig(false); return; }
    var copyUrl = e.target.closest('[data-copy-url]');
    if (copyUrl) {
      var url = copyUrl.dataset.copyUrl;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).catch(function () {});
      }
      showToast('访问地址已复制 · ' + url);
      return;
    }
    var openUrl = e.target.closest('[data-open-url]');
    if (openUrl) {
      e.preventDefault();
      showToast('已在新窗口打开 ' + openUrl.dataset.openUrl + ' · 低保真原型');
      return;
    }
    var dlArtifact = e.target.closest('[data-download-artifact]');
    if (dlArtifact) {
      showToast('开始下载 ' + dlArtifact.dataset.downloadArtifact + ' · 低保真原型');
      return;
    }
    var action = e.target.closest('[data-pipeline-action]');
    if (!action) return;
    var a = action.dataset.pipelineAction;
    if (a === '新建流水线') openPipelineNewModal();
    else if (a === '查看日志') openPipelineLogDrawer();
    else if (a === '查看完整日志') openPipelineLogDrawer();
    else if (a === '重跑' || a.indexOf('重试流水线') === 0) openPipelineRerunModal();
    else if (a === '编辑编排' || a === '打开流水线配置') showPipelineConfig(true);
    else if (a === '刷新') showToast('已刷新 · 低保真原型');
    else showToast(a + ' · 低保真原型');
  });

  var pipelineProjectSel = document.getElementById('pipeline-project');
  if (pipelineProjectSel) {
    pipelineProjectSel.addEventListener('change', function () {
      pipelineProject = this.value;
      var runs = pipelineProjectRuns();
      activePipelineId = runs.length ? runs[0].id : '';
      renderPipelines();
      showToast('已切换到 ' + pipelineProject);
    });
  }
  var pipelineSearch = document.getElementById('pipeline-search');
  if (pipelineSearch) {
    pipelineSearch.addEventListener('input', function () {
      pipelineQuery = this.value.trim();
      renderPipelineRuns();
      renderPipelineMetrics();
    });
  }
  var pipelineFilter = document.getElementById('pipeline-filter');
  if (pipelineFilter) {
    pipelineFilter.addEventListener('change', function () {
      pipelineStatusFilter = this.value === '全部状态' ? '' : this.value;
      renderPipelineRuns();
    });
  }


  // ===== 项目成员 / Agent 原型 =====
  var MEMBER_DATA = [
    { name: '张明', initial: '张', role: '负责人', modules: '全局', tasks: 8, perm: '全部权限', status: '在线', active: '刚刚', load: 82, hours: 142 },
    { name: '李娜', initial: '李', role: '产品经理', modules: '需求 / 验收', tasks: 6, perm: '需求 / 验收', status: '在线', active: '10 分钟前', load: 68, hours: 116 },
    { name: '王磊', initial: '王', role: '后端开发', modules: 'API / 权限', tasks: 9, perm: '开发 / 代码', status: '在线', active: '1 小时前', load: 91, hours: 158 },
    { name: '周敏', initial: '周', role: '测试工程师', modules: '质量', tasks: 7, perm: '测试 / 质量', status: '离开', active: '2 小时前', load: 55, hours: 96 },
    { name: '陈涛', initial: '陈', role: '前端开发', modules: '页面 / 组件', tasks: 5, perm: '开发 / 代码', status: '在线', active: '昨天', load: 47, hours: 88 },
    { name: '赵磊', initial: '赵', role: '运维', modules: '部署 / 环境', tasks: 4, perm: '发布 / 环境', status: '离线', active: '2 天前', load: 30, hours: 64 },
    { name: '孙悦', initial: '孙', role: '数据分析', modules: '报表 / 指标', tasks: 3, perm: '数据 / 报表', status: '在线', active: '今天', load: 42, hours: 76 },
    { name: '吴桐', initial: '吴', role: '设计师', modules: '交互 / 视觉', tasks: 2, perm: '设计 / 产物', status: '离开', active: '昨天', load: 25, hours: 48 },
    { name: '郑楠', initial: '郑', role: '实习生', modules: '文档', tasks: 1, perm: '只读 / 文档', status: '离线', active: '3 天前', load: 12, hours: 26 },
    { name: '顾言', initial: '顾', role: '后端开发', modules: '订单 / 结算', tasks: 6, perm: '开发 / 代码', status: '在线', active: '30 分钟前', load: 63, hours: 121 },
    { name: '林晓', initial: '林', role: '前端开发', modules: '门户 / 表单', tasks: 4, perm: '开发 / 代码', status: '离开', active: '3 小时前', load: 38, hours: 72 },
    { name: '何静', initial: '何', role: '测试工程师', modules: '自动化 / 回归', tasks: 5, perm: '测试 / 质量', status: '在线', active: '20 分钟前', load: 52, hours: 94 },
    { name: '罗成', initial: '罗', role: '数据分析', modules: '报表 / 看板', tasks: 2, perm: '数据 / 报表', status: '离线', active: '4 天前', load: 18, hours: 36 },
    { name: '苏蔓', initial: '苏', role: '设计师', modules: '视觉 / 规范', tasks: 3, perm: '设计 / 产物', status: '在线', active: '2 小时前', load: 34, hours: 68 },
    { name: '方舟', initial: '方', role: '实习生', modules: '文档 / 测试', tasks: 1, perm: '只读 / 文档', status: '离线', active: '5 天前', load: 9, hours: 20 }
  ];
  var AGENT_DATA = [
    { name: '后端工程师 Agent', code: 'BE', status: '工作中', statusKey: 'info', done: 24, success: '92%', taskId: 'T-201', model: 'Claude Sonnet 4.5', tools: 'Git · API 测试 · 数据库' },
    { name: '前端工程师 Agent', code: 'FE', status: '工作中', statusKey: 'info', done: 18, success: '89%', taskId: 'T-206', model: 'Claude Sonnet 4.5', tools: 'Git · 组件库 · 浏览器' },
    { name: '测试工程师 Agent', code: 'QA', status: '空闲', statusKey: '', done: 12, success: '95%', taskId: null, model: 'Claude Haiku 4.5', tools: '测试框架 · 覆盖率' },
    { name: '代码审查员 Agent', code: 'CR', status: '工作中', statusKey: 'info', done: 31, success: '97%', taskId: 'T-211', model: 'Claude Opus 4.1', tools: 'Diff · 规范 · 安全扫描' },
    { name: '需求分析师 Agent', code: 'RA', status: '空闲', statusKey: '', done: 6, success: '88%', taskId: null, model: 'Claude Sonnet 4.5', tools: '需求文档 · 验收标准' },
    { name: '架构师 Agent', code: 'ARCH', status: '工作中', statusKey: 'info', done: 9, success: '94%', taskId: 'T-210', model: 'Claude Opus 4.1', tools: '架构图 · 接口设计' },
    { name: '安全审计 Agent', code: 'SEC', status: '空闲', statusKey: '', done: 5, success: '96%', taskId: null, model: 'Claude Opus 4.1', tools: '安全扫描 · 依赖检查' },
    { name: '文档生成 Agent', code: 'DOC', status: '空闲', statusKey: '', done: 11, success: '93%', taskId: null, model: 'Claude Sonnet 4.5', tools: '文档 · 知识库' }
  ];

  function agentTask(a) {
    return a && a.taskId ? getTaskById(a.taskId) : null;
  }

  function saveTaskState() {
    var agents = AGENT_DATA.map(function (a) {
      return {
        name: a.name, code: a.code, status: a.status, statusKey: a.statusKey || '',
        done: a.done, success: a.success, taskId: a.taskId || null,
        model: a.model, tools: a.tools, trigger: a.trigger || '自动分配'
      };
    });
    var owners = {};
    DEV_TASKS.forEach(function (t) { owners[t.id] = t.owner; });
    lsSet(LS_TASK_STATE, { agents: agents, owners: owners });
  }

  function initTaskState() {
    var saved = lsGet(LS_TASK_STATE);
    if (!saved) { saveTaskState(); return; }
    (saved.agents || []).forEach(function (sa) {
      var hit = null;
      AGENT_DATA.forEach(function (a) { if (a.name === sa.name) hit = a; });
      if (hit) {
        Object.keys(sa).forEach(function (k) { if (k !== 'name') hit[k] = sa[k]; });
      } else if (sa.name) {
        AGENT_DATA.push(sa);
      }
    });
    if (saved.owners) {
      DEV_TASKS.forEach(function (t) {
        if (Object.prototype.hasOwnProperty.call(saved.owners, t.id)) t.owner = saved.owners[t.id];
      });
    }
  }

  function assignAgentTask(agent, taskId) {
    if (!agent) return;
    if (agent.taskId) {
      var oldTask = getTaskById(agent.taskId);
      if (oldTask && oldTask.owner === agent.name) oldTask.owner = '未指派';
    }
    if (taskId) {
      AGENT_DATA.forEach(function (x) {
        if (x !== agent && x.taskId === taskId) {
          x.taskId = null;
          if (x.status !== '已停用') { x.status = '空闲'; x.statusKey = ''; }
        }
      });
      var task = getTaskById(taskId);
      if (task) task.owner = agent.name;
    }
    agent.taskId = taskId || null;
    if (agent.status !== '已停用') {
      agent.status = taskId ? '工作中' : '空闲';
      agent.statusKey = taskId ? 'info' : '';
    }
    saveTaskState();
  }

  function renderMembersPage() {
    var tbody = document.getElementById('member-table-body');
    var agentBody = document.getElementById('agent-table-body');
    var memberCount = document.getElementById('member-count');
    var agentCount = document.getElementById('agent-count');
    if (!tbody || !agentBody) return;

    var q = ((document.getElementById('member-search') || {}).value || '').trim().toLowerCase();
    var role = ((document.getElementById('member-role-filter') || {}).value) || '';
    var members = MEMBER_DATA.filter(function (m) {
      if (role && m.role !== role) return false;
      if (!q) return true;
      return (m.name + ' ' + m.role + ' ' + m.modules).toLowerCase().indexOf(q) > -1;
    });
    if (memberCount) memberCount.textContent = members.length + ' 人';
    var statTotal = document.getElementById('stat-member-total');
    var statOnline = document.getElementById('stat-member-online');
    var statActive = document.getElementById('stat-agent-active');
    if (statTotal) statTotal.textContent = MEMBER_DATA.length + AGENT_DATA.length;
    if (statOnline) statOnline.textContent = MEMBER_DATA.filter(function (m) { return m.status === '在线'; }).length;
    if (statActive) statActive.textContent = AGENT_DATA.filter(function (a) { return a.status === '工作中'; }).length;
    tbody.innerHTML = members.map(function (m) {
      var stCls = m.status === '在线' ? 'ok' : m.status === '离开' ? 'warn' : '';
      return '<tr>' +
        '<td><div class="member-person"><span class="avatar sm">' + m.initial + '</span><b>' + m.name + '</b></div></td>' +
        '<td>' + m.role + '</td>' +
        '<td>' + m.modules + '</td>' +
        '<td><div class="member-load"><div class="ml-track"><i style="width:' + m.load + '%"></i></div><span>' + m.tasks + ' 任务 · ' + m.load + '%</span></div></td>' +
        '<td class="member-hours">' + (m.hours || 0) + ' h</td>' +
        '<td>' + m.perm + '</td>' +
        '<td><span class="pill ' + stCls + '"><i></i>' + m.status + '</span></td>' +
        '<td>' + m.active + '</td>' +
        '<td><div style="display:flex;gap:6px"><button class="btn sm" data-member-detail="' + m.name + '">详情</button><button class="btn sm" data-member-perm="' + m.name + '">权限</button><button class="btn sm" data-member-edit="' + m.name + '">编辑</button></div></td>' +
        '</tr>';
    }).join('');

    if (agentCount) agentCount.textContent = AGENT_DATA.length + ' 个已接入';
    agentBody.innerHTML = AGENT_DATA.map(function (a) {
      var disabled = a.status === '已停用';
      var task = agentTask(a);
      return '<tr>' +
        '<td><div class="member-person"><span class="agent-code">' + a.code + '</span><b>' + a.name + '</b></div></td>' +
        '<td><span class="pill ' + a.statusKey + '"><i></i>' + a.status + '</span></td>' +
        '<td>' + a.done + '</td>' +
        '<td>' + a.success + '</td>' +
        '<td class="agent-current">' + (task ? '<button class="task-inline-link" data-task-open="' + task.id + '" title="打开任务">' + task.id + ' ' + memEsc(task.title) + '</button>' : '—') + '</td>' +
        '<td><div style="display:flex;gap:6px"><button class="btn sm" data-agent-detail="' + a.name + '">详情</button><button class="btn sm" data-agent-config="' + a.name + '">配置</button><button class="btn sm" data-agent-task="' + a.name + '"' + (disabled ? ' disabled' : '') + '>指派</button><button class="btn sm" data-agent-toggle="' + a.name + '">' + (disabled ? '启用' : '停用') + '</button></div></td>' +
        '</tr>';
    }).join('');
  }

  function openMemberPermDrawer(name) {
    var m = null;
    MEMBER_DATA.forEach(function (x) { if (x.name === name) m = x; });
    if (!m) return;
    var box = document.getElementById('member-perm-body');
    if (box) {
      box.innerHTML = '<div class="mem-perm-person"><span class="avatar sm">' + m.initial + '</span><div><b>' + m.name + '</b><span>' + m.role + ' · ' + m.modules + '</span></div></div>' +
        '<div class="mem-perm-grid">' +
          ['查看需求', '编辑需求', '验收需求', '查看任务', '指派任务', '查看代码', '提交代码', '触发流水线', '发布生产', '管理成员'].map(function (p, i) {
            var on = i === 0 || (i < 5 && m.perm !== '只读 / 文档') || (i < 8 && m.role !== '实习生');
            return '<label><input type="checkbox"' + (on ? ' checked' : '') + '> ' + p + '</label>';
          }).join('') +
        '</div>' +
        '<div class="mem-perm-note">原型示意：勾选权限后点击保存，仅更新本地 mock 状态。</div>';
    }
    var d = document.getElementById('member-perm-drawer');
    if (d) d.hidden = false;
  }

  function openAgentConfigDrawer(name) {
    var a = null;
    AGENT_DATA.forEach(function (x) { if (x.name === name) a = x; });
    if (!a) return;
    configuringAgent = name;
    var task = agentTask(a);
    var taskOptions = '<option value="">不指派（空闲）</option>' + DEV_TASKS.map(function (t) {
      return '<option value="' + t.id + '"' + (t.id === a.taskId ? ' selected' : '') + '>' + t.id + ' ' + memEsc(t.title) + ' · ' + memEsc(t.owner) + '</option>';
    }).join('');
    var box = document.getElementById('agent-config-body');
    if (box) {
      box.innerHTML = '<div class="mem-perm-person"><span class="agent-code">' + a.code + '</span><div><b>' + a.name + '</b><span>' + a.status + ' · 已完成 ' + a.done + ' 项 · 成功率 ' + a.success + '</span></div></div>' +
        '<div class="agent-config-form">' +
          '<label>模型<select id="agent-config-model"><option' + (a.model === 'Claude Sonnet 4.5' ? ' selected' : '') + '>Claude Sonnet 4.5</option><option' + (a.model === 'Claude Opus 4.1' ? ' selected' : '') + '>Claude Opus 4.1</option><option' + (a.model === 'Claude Haiku 4.5' ? ' selected' : '') + '>Claude Haiku 4.5</option></select></label>' +
          '<label>当前关联任务<select id="agent-config-task">' + taskOptions + '</select></label>' +
          '<label>工具授权<input id="agent-config-tools" value="' + memEsc(a.tools) + '"></label>' +
          '<label>触发方式<select id="agent-config-trigger"><option>自动分配</option><option>人工指派</option><option>定时运行</option></select></label>' +
        '</div>' +
        '<div class="mem-perm-note">' + (task
          ? '当前关联任务：<button class="task-inline-link" data-task-open="' + task.id + '">' + task.id + ' ' + memEsc(task.title) + '</button> · 负责人 ' + memEsc(task.owner)
          : '当前未关联任务 · 负责人：—') + '</div>';
    }
    var d = document.getElementById('agent-config-drawer');
    if (d) d.hidden = false;
  }

  var MEMBER_ROLES = ['负责人', '产品经理', '后端开发', '前端开发', '测试工程师', '运维', '数据分析', '设计师', '实习生'];
  var MEMBER_PERMS = ['全部权限', '需求 / 验收', '开发 / 代码', '测试 / 质量', '发布 / 环境', '数据 / 报表', '设计 / 产物', '只读 / 文档'];
  var editingMember = null;
  var assigningAgent = null;
  var configuringAgent = null;
  var detailMemberName = null;
  var detailAgentName = null;

  function findMember(name) {
    var hit = null;
    MEMBER_DATA.forEach(function (x) { if (x.name === name) hit = x; });
    return hit;
  }

  function findAgent(name) {
    var hit = null;
    AGENT_DATA.forEach(function (x) { if (x.name === name) hit = x; });
    return hit;
  }

  function memEsc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function selectOptions(list, current) {
    return list.map(function (v) {
      return '<option' + (v === current ? ' selected' : '') + '>' + memEsc(v) + '</option>';
    }).join('');
  }

  function closeMemberLayers() {
    ['member-invite-modal', 'member-perm-drawer', 'agent-config-drawer', 'member-edit-drawer', 'agent-add-drawer', 'agent-task-drawer', 'member-detail-drawer', 'agent-detail-drawer'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.hidden = true;
    });
  }

  function openMemberEditDrawer(name) {
    var m = findMember(name);
    if (!m) return;
    editingMember = name;
    var owned = DEV_TASKS.filter(function (t) { return t.owner === m.name; });
    var ownedHTML = owned.length
      ? owned.map(function (t) {
          var cls = t.statusKey === 'doing' ? 'info' : t.statusKey === 'review' ? 'warn' : t.statusKey === 'done' ? 'ok' : '';
          return '<button class="task-link-row" data-task-open="' + t.id + '" title="打开任务">' +
            '<span class="rid">' + t.id + '</span><span class="t">' + memEsc(t.title) + '</span>' +
            '<span class="pill ' + cls + '"><i></i>' + escHTML(t.status) + '</span>' +
            '<span class="task-link-open">↗</span></button>';
        }).join('')
      : '<div class="hint">暂无负责任务 · 当前项目任务主要由 Agent 执行</div>';
    var box = document.getElementById('member-edit-body');
    if (box) {
      box.innerHTML = '<div class="mem-perm-person"><span class="avatar sm">' + memEsc(m.initial) + '</span><div><b>' + memEsc(m.name) + '</b><span>' + memEsc(m.role) + ' · ' + memEsc(m.modules) + '</span></div></div>' +
        '<div class="agent-config-form">' +
          '<label>项目角色<select id="member-edit-role">' + selectOptions(MEMBER_ROLES, m.role) + '</select></label>' +
          '<label>负责模块<input id="member-edit-modules" value="' + memEsc(m.modules) + '"></label>' +
          '<label>权限范围<select id="member-edit-perm">' + selectOptions(MEMBER_PERMS, m.perm) + '</select></label>' +
          '<label>协作状态<select id="member-edit-status">' + selectOptions(['在线', '离开', '离线'], m.status) + '</select></label>' +
        '</div>' +
        '<div style="margin-top:16px"><h4 style="font-size:11px;margin:0 0 7px">负责任务 · ' + owned.length + '</h4>' + ownedHTML + '</div>' +
        '<div class="mem-perm-note">调整角色与负责模块会同步到成员表；移出项目后该成员将失去本项目访问权限。</div>';
    }
    var d = document.getElementById('member-edit-drawer');
    if (d) d.hidden = false;
  }

  function openAgentAddDrawer() {
    var box = document.getElementById('agent-add-body');
    if (box) {
      box.innerHTML = '<div class="agent-config-form">' +
          '<label>Agent 名称<input id="agent-add-name" placeholder="例如：安全审计 Agent"></label>' +
          '<label>标识（最多 4 位）<input id="agent-add-code" maxlength="4" placeholder="SEC"></label>' +
          '<label>模型<select id="agent-add-model"><option>Claude Sonnet 4.5</option><option>Claude Opus 4.1</option><option>Claude Haiku 4.5</option></select></label>' +
          '<label>触发方式<select id="agent-add-trigger"><option>自动分配</option><option>人工指派</option><option>定时运行</option></select></label>' +
          '<label style="grid-column:1/-1">工具授权<input id="agent-add-tools" value="Git · 代码规范"></label>' +
        '</div>' +
        '<div class="mem-perm-note">从智能体中心接入后，Agent 将出现在本项目列表中，默认处于空闲状态。</div>';
    }
    var d = document.getElementById('agent-add-drawer');
    if (d) d.hidden = false;
  }

  function openAgentTaskDrawer(name) {
    var a = findAgent(name);
    if (!a) return;
    assigningAgent = name;
    var current = agentTask(a);
    var options = DEV_TASKS.map(function (t) {
      return '<option value="' + t.id + '"' + (t.id === a.taskId ? ' selected' : '') + '>' + t.id + ' ' + memEsc(t.title) + ' · ' + escHTML(t.status) + ' · ' + memEsc(t.owner) + '</option>';
    }).join('');
    var box = document.getElementById('agent-task-body');
    if (box) {
      box.innerHTML = '<div class="mem-perm-person"><span class="agent-code">' + memEsc(a.code) + '</span><div><b>' + memEsc(a.name) + '</b><span>' + memEsc(a.status) + ' · 已完成 ' + a.done + ' 项</span></div></div>' +
        '<div class="agent-config-form">' +
          '<label style="grid-column:1/-1">关联任务<select id="agent-task-select"><option value="">不指派（空闲）</option>' + options + '</select></label>' +
        '</div>' +
        (current
          ? '<div class="mem-perm-note">当前任务：<button class="task-inline-link" data-task-open="' + current.id + '">' + current.id + ' ' + memEsc(current.title) + '</button> · 负责人 ' + memEsc(current.owner) + '</div>'
          : '<div class="mem-perm-note">当前未关联任务。保存后 Agent 状态会自动切换：「有任务 → 工作中」，「无任务 → 空闲」。</div>');
    }
    var d = document.getElementById('agent-task-drawer');
    if (d) d.hidden = false;
  }

  function toggleAgent(name) {
    var a = findAgent(name);
    if (!a) return;
    if (a.status === '已停用') {
      a.status = '空闲';
      a.statusKey = '';
      saveTaskState();
      showToast('「' + a.name + '」已启用 · 低保真原型');
    } else {
      var t = agentTask(a);
      if (t && !window.confirm('停用「' + a.name + '」将解除与任务「' + t.title + '」的关联，确定继续？')) return;
      if (a.taskId) {
        var old = getTaskById(a.taskId);
        if (old && old.owner === a.name) old.owner = '未指派';
        a.taskId = null;
      }
      a.status = '已停用';
      a.statusKey = '';
      saveTaskState();
      showToast('「' + a.name + '」已停用 · 低保真原型');
    }
    renderMembersPage();
  }

  function detailItem(k, v) {
    return '<div><div class="k">' + k + '</div><div class="v">' + v + '</div></div>';
  }

  function taskRowHTML(t) {
    var cls = t.statusKey === 'doing' ? 'info' : t.statusKey === 'review' ? 'warn' : t.statusKey === 'done' ? 'ok' : '';
    return '<button class="task-link-row" data-task-open="' + t.id + '" title="打开任务">' +
      '<span class="rid">' + t.id + '</span><span class="t">' + memEsc(t.title) + '</span>' +
      '<span class="pill ' + cls + '"><i></i>' + escHTML(t.status) + '</span>' +
      '<span class="task-link-open">↗</span></button>';
  }

  function openMemberDetail(name) {
    var m = findMember(name);
    if (!m) return;
    detailMemberName = name;
    var stCls = m.status === '在线' ? 'ok' : m.status === '离开' ? 'warn' : '';
    var owned = DEV_TASKS.filter(function (t) { return t.owner === m.name; });
    var ownedHTML = owned.length
      ? owned.map(taskRowHTML).join('')
      : '<div class="hint">暂无直接负责任务 · 当前项目任务主要由 Agent 执行</div>';
    var acts = owned.slice(0, 2).map(function (t) {
      return '<div class="detail-activity"><span class="dot"></span><div class="main">负责任务 <b>' + t.id + '</b> · ' + memEsc(t.title) + '</div><span class="when">' + escHTML(t.recent) + '</span></div>';
    });
    acts.push('<div class="detail-activity"><span class="dot"></span><div class="main">最近活跃：<b>' + escHTML(m.active) + '</b></div><span class="when">' + escHTML(m.active) + '</span></div>');
    acts.push('<div class="detail-activity"><span class="dot"></span><div class="main">以「' + memEsc(m.role) + '」身份加入项目</div><span class="when">项目初期</span></div>');
    var box = document.getElementById('member-detail-body');
    if (box) {
      box.innerHTML =
        '<div class="detail-hero"><span class="avatar sm">' + memEsc(m.initial) + '</span>' +
          '<div class="hero-main"><b>' + memEsc(m.name) + '</b><span>' + memEsc(m.role) + ' · ' + memEsc(m.modules) + '</span></div>' +
          '<span class="pill ' + stCls + '"><i></i>' + escHTML(m.status) + '</span></div>' +
        '<div class="detail-grid">' +
          detailItem('项目角色', memEsc(m.role)) +
          detailItem('负责模块', memEsc(m.modules)) +
          detailItem('权限范围', memEsc(m.perm)) +
          detailItem('协作状态', '<span class="pill ' + stCls + '"><i></i>' + escHTML(m.status) + '</span>') +
          detailItem('最近活跃', escHTML(m.active)) +
          detailItem('任务负载', m.tasks + ' 任务 · ' + m.load + '%') +
        '</div>' +
        '<div class="detail-title">负责任务 · ' + owned.length + '</div>' + ownedHTML +
        '<div class="detail-title">最近活动</div>' + acts.join('');
    }
    var d = document.getElementById('member-detail-drawer');
    if (d) d.hidden = false;
  }

  function openAgentDetail(name) {
    var a = findAgent(name);
    if (!a) return;
    detailAgentName = name;
    var task = agentTask(a);
    var acts = [];
    if (task) {
      acts.push('<div class="detail-activity"><span class="dot"></span><div class="main">正在执行 <b>' + task.id + '</b> · ' + memEsc(task.title) + '</div><span class="when">进行中</span></div>');
    } else {
      acts.push('<div class="detail-activity"><span class="dot"></span><div class="main">当前空闲，等待任务指派</div><span class="when">实时</span></div>');
    }
    acts.push('<div class="detail-activity"><span class="dot"></span><div class="main">累计完成 <b>' + a.done + '</b> 项任务 · 成功率 ' + escHTML(a.success) + '</div><span class="when">累计</span></div>');
    acts.push('<div class="detail-activity"><span class="dot"></span><div class="main">' + (a.status === '已停用' ? 'Agent 已停用，等待重新启用' : 'Agent 运行中 · ' + escHTML(a.model)) + '</div><span class="when">实时</span></div>');
    var box = document.getElementById('agent-detail-body');
    if (box) {
      box.innerHTML =
        '<div class="detail-hero"><span class="agent-code">' + memEsc(a.code) + '</span>' +
          '<div class="hero-main"><b>' + memEsc(a.name) + '</b><span>' + escHTML(a.model) + ' · ' + escHTML(a.tools) + '</span></div>' +
          '<span class="pill ' + (a.statusKey || '') + '"><i></i>' + escHTML(a.status) + '</span></div>' +
        '<div class="detail-metrics">' +
          '<div class="detail-metric"><b>' + a.done + '</b><span>已完成任务</span></div>' +
          '<div class="detail-metric"><b>' + escHTML(a.success) + '</b><span>成功率</span></div>' +
          '<div class="detail-metric"><b>' + (task ? '1' : '0') + '</b><span>关联任务</span></div>' +
        '</div>' +
        '<div class="detail-grid">' +
          detailItem('标识', memEsc(a.code)) +
          detailItem('模型', escHTML(a.model)) +
          detailItem('触发方式', escHTML(a.trigger || '自动分配')) +
          detailItem('状态', '<span class="pill ' + (a.statusKey || '') + '"><i></i>' + escHTML(a.status) + '</span>') +
          detailItem('工具授权', escHTML(a.tools)) +
          detailItem('当前任务', task ? ('<button class="task-inline-link" data-task-open="' + task.id + '">' + task.id + ' ' + memEsc(task.title) + '</button>') : '—') +
        '</div>' +
        '<div class="detail-title">当前关联任务</div>' +
        (task ? taskRowHTML(task) : '<div class="hint">未关联任务 · 可在「指派」中选择</div>') +
        '<div class="detail-title">最近活动</div>' + acts.join('');
    }
    var d = document.getElementById('agent-detail-drawer');
    if (d) d.hidden = false;
  }

  document.addEventListener('click', function (e) {
    var pane = document.getElementById('dtab-members');
    if (!pane || pane.hidden) return;
    if (e.target.closest('[data-member-invite]')) {
      var m = document.getElementById('member-invite-modal');
      if (m) m.hidden = false;
      return;
    }
    var md = e.target.closest('[data-member-detail]');
    if (md) { openMemberDetail(md.dataset.memberDetail); return; }
    var ad = e.target.closest('[data-agent-detail]');
    if (ad) { openAgentDetail(ad.dataset.agentDetail); return; }
    var mp = e.target.closest('[data-member-perm]');
    if (mp) { openMemberPermDrawer(mp.dataset.memberPerm); return; }
    var me = e.target.closest('[data-member-edit]');
    if (me) { openMemberEditDrawer(me.dataset.memberEdit); return; }
    var ac = e.target.closest('[data-agent-config]');
    if (ac) { openAgentConfigDrawer(ac.dataset.agentConfig); return; }
    if (e.target.closest('[data-agent-add]')) { openAgentAddDrawer(); return; }
    var at = e.target.closest('[data-agent-task]');
    if (at) { openAgentTaskDrawer(at.dataset.agentTask); return; }
    var tg = e.target.closest('[data-agent-toggle]');
    if (tg) { toggleAgent(tg.dataset.agentToggle); return; }
    if (e.target.closest('[data-member-close]')) {
      closeMemberLayers();
      return;
    }
    if (e.target.closest('#member-invite-confirm')) {
      closeMemberLayers();
      showToast('邀请已发送 · 低保真原型');
      return;
    }
    if (e.target.closest('#member-perm-save')) {
      closeMemberLayers();
      showToast('权限已保存 · 低保真原型');
      return;
    }
    if (e.target.closest('#member-detail-edit')) {
      var dm = detailMemberName;
      closeMemberLayers();
      if (dm) openMemberEditDrawer(dm);
      return;
    }
    if (e.target.closest('#agent-detail-config')) {
      var da = detailAgentName;
      closeMemberLayers();
      if (da) openAgentConfigDrawer(da);
      return;
    }
    if (e.target.closest('#agent-config-save')) {
      var ca = findAgent(configuringAgent);
      if (ca) {
        var cfgModel = document.getElementById('agent-config-model');
        var cfgTools = document.getElementById('agent-config-tools');
        var cfgTrigger = document.getElementById('agent-config-trigger');
        var cfgTask = document.getElementById('agent-config-task');
        if (cfgModel) ca.model = cfgModel.value;
        if (cfgTools && cfgTools.value.trim()) ca.tools = cfgTools.value.trim();
        if (cfgTrigger) ca.trigger = cfgTrigger.value;
        if (cfgTask) assignAgentTask(ca, cfgTask.value || null);
        else saveTaskState();
      }
      closeMemberLayers();
      renderMembersPage();
      showToast('Agent 配置已保存 · 低保真原型');
      return;
    }
    if (e.target.closest('#member-edit-save')) {
      var em = findMember(editingMember);
      var roleEl = document.getElementById('member-edit-role');
      var modEl = document.getElementById('member-edit-modules');
      var permEl = document.getElementById('member-edit-perm');
      var stEl = document.getElementById('member-edit-status');
      if (em) {
        if (roleEl) em.role = roleEl.value;
        if (modEl) em.modules = modEl.value.trim() || '—';
        if (permEl) em.perm = permEl.value;
        if (stEl) em.status = stEl.value;
      }
      closeMemberLayers();
      renderMembersPage();
      showToast('成员信息已更新 · 低保真原型');
      return;
    }
    if (e.target.closest('#member-edit-remove')) {
      var rm = findMember(editingMember);
      if (!rm) return;
      if (!window.confirm('确定将「' + rm.name + '」移出当前项目？')) return;
      MEMBER_DATA.splice(MEMBER_DATA.indexOf(rm), 1);
      closeMemberLayers();
      renderMembersPage();
      showToast('「' + rm.name + '」已移出项目 · 低保真原型');
      return;
    }
    if (e.target.closest('#agent-add-save')) {
      var nameEl = document.getElementById('agent-add-name');
      var name = nameEl ? nameEl.value.trim() : '';
      if (!name) { showToast('请填写 Agent 名称'); return; }
      var codeEl = document.getElementById('agent-add-code');
      var code = codeEl ? codeEl.value.trim().toUpperCase() : '';
      var modelEl = document.getElementById('agent-add-model');
      var toolsEl = document.getElementById('agent-add-tools');
      AGENT_DATA.push({
        name: name,
        code: code || 'AG',
        status: '空闲',
        statusKey: '',
        done: 0,
        success: '—',
        taskId: null,
        model: modelEl ? modelEl.value : 'Claude Sonnet 4.5',
        tools: toolsEl && toolsEl.value.trim() ? toolsEl.value.trim() : 'Git · 代码规范',
        trigger: (document.getElementById('agent-add-trigger') || {}).value || '自动分配'
      });
      saveTaskState();
      closeMemberLayers();
      renderMembersPage();
      showToast('「' + name + '」已接入项目 · 低保真原型');
      return;
    }
    if (e.target.closest('#agent-task-save')) {
      var aa = findAgent(assigningAgent);
      var sel = document.getElementById('agent-task-select');
      if (aa) assignAgentTask(aa, sel ? (sel.value || null) : null);
      closeMemberLayers();
      renderMembersPage();
      showToast('任务指派已更新 · 低保真原型');
      return;
    }
    if (e.target.closest('#agent-unassign')) {
      var ua = findAgent(assigningAgent);
      if (ua) assignAgentTask(ua, null);
      closeMemberLayers();
      renderMembersPage();
      showToast('已取消当前任务 · 低保真原型');
      return;
    }
  });

  var memberSearch = document.getElementById('member-search');
  if (memberSearch) memberSearch.addEventListener('input', renderMembersPage);
  var memberRole = document.getElementById('member-role-filter');
  if (memberRole) memberRole.addEventListener('change', renderMembersPage);

  // ===== 发布与环境 =====
  var RELEASE_PROJECT = '企业级 CRM 重构';
  var RELEASE_ENVS = [
    { id: 'dev', name: '开发环境', code: 'DEV', version: 'v1.3.0-dev.4', status: '健康', statusKey: 'ok',
      owner: '张明', updated: '12/09 10:24', branch: 'feature/T-202-import-map', pipeline: 'RUN-3188', url: 'crm-dev.internal' },
    { id: 'test', name: '测试环境', code: 'TEST', version: 'v1.2.0-rc.2', status: '部署中', statusKey: 'warn',
      owner: '李娜', updated: '12/09 09:58', branch: 'release/v1.2', pipeline: 'RUN-3186', url: 'crm-test.internal' },
    { id: 'prod', name: '生产环境', code: 'PROD', version: 'v1.1.0', status: '健康', statusKey: 'ok',
      owner: '王磊', updated: '12/06 21:10', branch: 'main', pipeline: 'RUN-3172', url: 'crm.example.com' }
  ];
  var RELEASE_PENDING = [
    { id: 'REL-1026', version: 'v1.2.0', from: 'test', to: 'prod', requester: '李娜', time: '今天 09:40',
      changes: ['客户导入 Excel 字段映射与失败行下载', '合同到期提醒渠道与提前天数配置', '权限按部门隔离与跨部门审批'],
      trail: [
        { who: '李娜', text: '发起生产发布申请', time: '今天 09:40' },
        { who: '张明', text: '代码审查通过', time: '今天 10:02' }
      ] },
    { id: 'REL-1025', version: 'v1.2.0-rc.2', from: 'dev', to: 'test', requester: '张明', time: '今天 10:12',
      changes: ['导入失败行下载与二次导入', '客户列表自定义列联调'],
      trail: [{ who: '张明', text: '发起测试环境发布', time: '今天 10:12' }] }
  ];
  var RELEASE_RECORDS = [
    { id: 'REL-1023', time: '12/08 18:20', version: 'v1.2.0-rc.2', env: 'test', type: '发布', operator: '张明', duration: '2m 18s', result: '成功',
      note: '导入校验与失败行下载', changes: ['客户导入字段映射校验', '失败行下载与二次导入', '导入结果页统计'],
      trail: [{ who: '张明', text: '触发测试环境部署', time: '12/08 18:18' }, { who: '张明', text: '冒烟测试通过', time: '12/08 18:20' }] },
    { id: 'REL-1022', time: '12/08 11:02', version: 'v1.1.0', env: 'prod', type: '回滚', operator: '王磊', duration: '1m 36s', result: '成功',
      note: '回滚至 v1.1.0，恢复合同提醒任务', changes: ['回滚原因：提醒任务堆积影响发送', '目标版本 v1.1.0 已通过上一轮验收'],
      trail: [{ who: '王磊', text: '发起生产环境回滚', time: '12/08 11:00' }, { who: '王磊', text: '健康检查通过', time: '12/08 11:02' }] },
    { id: 'REL-1021', time: '12/06 21:10', version: 'v1.1.0', env: 'prod', type: '发布', operator: '王磊', duration: '3m 05s', result: '成功',
      note: '合同到期提醒正式上线', changes: ['合同到期提醒渠道配置', '提前天数按合同类型设置', '审计日志记录'],
      trail: [{ who: '李娜', text: '发起生产发布申请', time: '12/06 20:42' }, { who: '张明', text: '审批通过', time: '12/06 21:02' }, { who: '王磊', text: '部署完成', time: '12/06 21:10' }] },
    { id: 'REL-1020', time: '12/05 16:42', version: 'v1.2.0-rc.1', env: 'test', type: '发布', operator: '李娜', duration: '2m 44s', result: '失败',
      note: '数据库迁移超时，已自动回滚', changes: ['数据库迁移脚本执行超时', '已自动回滚至 v1.1.0-rc.3'],
      trail: [{ who: '李娜', text: '触发测试环境部署', time: '12/05 16:40' }, { who: '系统', text: '迁移超时，自动回滚', time: '12/05 16:42' }] },
    { id: 'REL-1018', time: '11/26 20:14', version: 'v1.0.0', env: 'prod', type: '发布', operator: '王磊', duration: '2m 40s', result: '成功',
      note: '客户列表基础版本上线', changes: ['客户列表与筛选', '角色权限初始化'],
      trail: [{ who: '王磊', text: '部署完成', time: '11/26 20:14' }] }
  ];
  var RELEASE_CONFIGS = [
    { env: 'dev', api: 'api-dev.crm.internal', flags: 'import_v2=true · auto_merge=true', data: 'seed-20261209', note: '每日 04:00 重置数据库，允许不兼容变更。' },
    { env: 'test', api: 'api-test.crm.internal', flags: 'import_v2=true · auto_merge=false', data: 'snapshot-20261208', note: '发布后自动执行回归测试，失败自定回滚。' },
    { env: 'prod', api: 'api.crm.example.com', flags: 'import_v2=false', data: 'prod-20261206', note: '仅审批后可变更配置，敏感变量由平台托管。' }
  ];
  var RELEASE_NOTES = [
    { version: 'v1.2.0', date: '12/06', status: '待发布', items: ['客户导入 Excel 字段映射与失败行下载', '合同到期提醒支持渠道与提前天数配置', '权限按部门隔离与跨部门审批'] },
    { version: 'v1.1.0', date: '12/02', status: '已生产', items: ['客户列表批量导入入口', '合同列表到期状态与筛选'] },
    { version: 'v1.0.0', date: '11/24', status: '已生产', items: ['客户列表与基础筛选', '登录与权限初始化'] }
  ];
  var RELEASE_BUILDS = ['v1.3.0-dev.4', 'v1.2.0-rc.2', 'v1.2.0', 'v1.1.0'];
  var RELEASE_RANGE = '24h';
  var RELEASE_TAB = 'overview';
  var RELEASE_RANGE_LABELS = { '1h': '近 1 小时', '24h': '近 24 小时', '7d': '近 7 天' };
  var RELEASE_RANGE_DATA = {
    '1h': {
      successRate: 100, total: 1, successCount: 1, failCount: 0, prodCount: 0,
      avg: '2m18s', avgDelta: '+0s', avgDeploy: '2m 00s', avgVerify: '18s', avgP95: '3m40s',
      rollbackRate: 0, rollbackCount: 0, mttr: '—',
      sparks: {
        success: [100, 100, 100, 100, 100, 100, 100],
        total: [0, 0, 0, 0, 0, 1, 1],
        avg: [138, 139, 140, 141, 140, 139, 138],
        rollback: [0, 0, 0, 0, 0, 0, 0]
      },
      trend: {
        labels: ['-60m', '-50m', '-40m', '-30m', '-20m', '-10m', '现在'],
        dev: [0, 0, 0, 0, 0, 0, 0], test: [0, 0, 0, 0, 0, 1, 0], prod: [0, 0, 0, 0, 0, 0, 0]
      },
      trendNote: '近 1 小时共 1 次发布 · 平均耗时 2m18s',
      alerts: [
        { id: 'ALT-241', sev: 'P2', sevClass: 'p2', title: '测试环境内存使用率接近阈值', env: 'test', time: '18 分钟前', status: '观察中', statusClass: 'warn',
          detail: '测试环境内存使用率 70%，已达到阈值；容器 test-app-2 内存增长较快，暂无错误率上升。',
          metrics: '内存 70% · QPS 472 · P95 214ms',
          suggest: '建议：观察 30 分钟，若持续高于 75% 则扩容 test-app 实例。' }
      ],
      events: [['10:24', '测试环境部署中，健康检查持续通过'], ['10:18', '生产环境健康检查通过']],
      monitor: {
        dev: { cpu: 36, mem: 51, disk: 31, qps: 118, p95: 94, err: '0.02', uptime: '99.97', instances: 2, alerts: 0, health: 98, spark: [92, 96, 94, 98, 101, 97, 99] },
        test: { cpu: 62, mem: 70, disk: 54, qps: 472, p95: 214, err: '0.10', uptime: '99.92', instances: 4, alerts: 1, health: 91, spark: [210, 218, 225, 219, 230, 222, 217] },
        prod: { cpu: 46, mem: 57, disk: 42, qps: 1780, p95: 244, err: '0.06', uptime: '99.99', instances: 6, alerts: 0, health: 97, spark: [238, 242, 246, 240, 248, 245, 243] }
      }
    },
    '24h': {
      successRate: 92, total: 12, successCount: 11, failCount: 1, prodCount: 4,
      avg: '2m41s', avgDelta: '-18s', avgDeploy: '2m 00s', avgVerify: '41s', avgP95: '4m12s',
      rollbackRate: 8, rollbackCount: 1, mttr: '18 min',
      sparks: {
        success: [86, 88, 90, 91, 92, 92, 92],
        total: [1, 2, 1, 3, 2, 2, 1],
        avg: [168, 161, 158, 162, 159, 160, 161],
        rollback: [12, 10, 9, 8, 8, 8, 8]
      },
      trend: {
        labels: ['-24h', '-20h', '-16h', '-12h', '-8h', '-4h', '现在'],
        dev: [0, 1, 0, 1, 0, 1, 0], test: [1, 1, 1, 1, 1, 0, 0], prod: [0, 0, 1, 1, 1, 1, 0]
      },
      trendNote: '近 24 小时共 12 次发布 · 生产 4 次 · 成功率 92%',
      alerts: [
        { id: 'ALT-238', sev: 'P1', sevClass: 'p1', title: '生产环境 P95 延迟超过 250ms', env: 'prod', time: '12 分钟前', status: '处理中', statusClass: 'warn',
          detail: '生产环境 P95 延迟达到 252ms，超过 250ms 告警阈值；主要集中在下单与客户查询接口，当前错误率仍低于 0.1%。',
          metrics: 'P95 252ms · 错误率 0.07% · QPS 1,840',
          suggest: '建议：检查下游客户查询服务连接池，必要时临时扩容 prod-app 实例。' },
        { id: 'ALT-237', sev: 'P2', sevClass: 'p2', title: '测试环境内存使用率 73%，超过阈值', env: 'test', time: '38 分钟前', status: '已确认', statusClass: 'warn',
          detail: '测试环境整体内存使用率 73%，高于 70% 阈值；test-app-2 容器内存增长较快。',
          metrics: '内存 73% · QPS 510 · P95 238ms',
          suggest: '建议：观察一次回归后再决定是否扩容；若持续高于 78%，扩容 test-app 实例。' },
        { id: 'ALT-236', sev: 'P2', sevClass: 'p2', title: '测试环境部署中，健康检查待通过', env: 'test', time: '1 小时前', status: '观察中', statusClass: 'info',
          detail: '测试环境正在部署 v1.2.0-rc.2，健康检查已连续通过 2 次，仍需最后一次确认。',
          metrics: '部署进度 80% · 实例 4 · 就绪 3',
          suggest: '建议：等待部署完成；若 10 分钟内未就绪，检查发布流水线 RUN-3186。' }
      ],
      events: [['10:24', '测试环境部署中，健康检查持续通过'], ['09:40', 'REL-1026 生产发布待审批'], ['08:12', '生产环境健康检查通过']],
      monitor: {
        dev: { cpu: 41, mem: 54, disk: 31, qps: 126, p95: 101, err: '0.03', uptime: '99.97', instances: 2, alerts: 0, health: 97, spark: [98, 102, 99, 104, 101, 106, 100] },
        test: { cpu: 66, mem: 73, disk: 54, qps: 510, p95: 238, err: '0.14', uptime: '99.90', instances: 4, alerts: 2, health: 88, spark: [220, 228, 236, 232, 245, 240, 236] },
        prod: { cpu: 48, mem: 59, disk: 42, qps: 1840, p95: 252, err: '0.07', uptime: '99.99', instances: 6, alerts: 0, health: 96, spark: [244, 248, 252, 249, 255, 251, 250] }
      }
    },
    '7d': {
      successRate: 89, total: 46, successCount: 41, failCount: 5, prodCount: 14,
      avg: '2m58s', avgDelta: '-6s', avgDeploy: '2m 12s', avgVerify: '46s', avgP95: '4m38s',
      rollbackRate: 11, rollbackCount: 5, mttr: '26 min',
      sparks: {
        success: [84, 86, 87, 88, 89, 90, 89],
        total: [5, 7, 6, 8, 7, 7, 6],
        avg: [182, 178, 176, 180, 175, 179, 178],
        rollback: [13, 12, 11, 12, 11, 10, 11]
      },
      trend: {
        labels: ['12/03', '12/04', '12/05', '12/06', '12/07', '12/08', '12/09'],
        dev: [1, 2, 2, 3, 2, 2, 2], test: [2, 3, 2, 3, 3, 3, 2], prod: [2, 1, 3, 2, 2, 2, 2]
      },
      trendNote: '近 7 天共 46 次发布 · 生产 14 次 · 成功率 89%',
      alerts: [
        { id: 'ALT-238', sev: 'P1', sevClass: 'p1', title: '生产环境 P95 延迟超过 250ms', env: 'prod', time: '12 分钟前', status: '处理中', statusClass: 'warn',
          detail: '生产环境 P95 延迟达到 252ms，超过 250ms 告警阈值；主要集中在下单与客户查询接口，当前错误率仍低于 0.1%。',
          metrics: 'P95 252ms · 错误率 0.07% · QPS 1,840',
          suggest: '建议：检查下游客户查询服务连接池，必要时临时扩容 prod-app 实例。' },
        { id: 'ALT-237', sev: 'P2', sevClass: 'p2', title: '测试环境内存使用率 73%，超过阈值', env: 'test', time: '38 分钟前', status: '已确认', statusClass: 'warn',
          detail: '测试环境整体内存使用率 73%，高于 70% 阈值；test-app-2 容器内存增长较快。',
          metrics: '内存 73% · QPS 510 · P95 238ms',
          suggest: '建议：观察一次回归后再决定是否扩容；若持续高于 78%，扩容 test-app 实例。' },
        { id: 'ALT-236', sev: 'P2', sevClass: 'p2', title: '测试环境部署中，健康检查待通过', env: 'test', time: '1 小时前', status: '观察中', statusClass: 'info',
          detail: '测试环境正在部署 v1.2.0-rc.2，健康检查已连续通过 2 次，仍需最后一次确认。',
          metrics: '部署进度 80% · 实例 4 · 就绪 3',
          suggest: '建议：等待部署完成；若 10 分钟内未就绪，检查发布流水线 RUN-3186。' },
        { id: 'ALT-235', sev: 'P2', sevClass: 'p2', title: '生产环境错误率较基线上升 0.05pt', env: 'prod', time: '昨天', status: '已恢复', statusClass: 'ok',
          detail: '生产环境错误率从 0.06% 上升至 0.07%，持续约 20 分钟后恢复，未影响核心链路。',
          metrics: '错误率 0.07% · P95 241ms · QPS 1,760',
          suggest: '建议：纳入周度质量复盘，关注相同接口的重复波动。' },
        { id: 'ALT-234', sev: 'P3', sevClass: 'p3', title: '开发环境部署失败 1 次', env: 'dev', time: '12/07', status: '已处理', statusClass: 'info',
          detail: '开发环境一次部署因依赖缓存失效失败，重试后成功，未影响测试环境。',
          metrics: '失败 1 次 · 重试成功 1 次 · 耗时 4m12s',
          suggest: '建议：检查 CI 依赖缓存策略，避免重复拉取。' }
      ],
      events: [['今天 10:24', '测试环境部署中'], ['12/08 18:20', '测试环境发布成功'], ['12/08 11:02', '生产环境回滚完成']],
      monitor: {
        dev: { cpu: 43, mem: 56, disk: 32, qps: 132, p95: 108, err: '0.04', uptime: '99.96', instances: 2, alerts: 1, health: 95, spark: [104, 108, 106, 112, 109, 111, 107] },
        test: { cpu: 61, mem: 69, disk: 53, qps: 486, p95: 221, err: '0.11', uptime: '99.91', instances: 4, alerts: 2, health: 90, spark: [208, 216, 212, 224, 218, 222, 219] },
        prod: { cpu: 45, mem: 57, disk: 41, qps: 1760, p95: 241, err: '0.06', uptime: '99.99', instances: 6, alerts: 2, health: 96, spark: [236, 240, 238, 244, 242, 246, 239] }
      }
    }
  };

  var RELEASE_FILTER = 'all';
  var releaseSeq = 1027;
  var releaseDrawer = document.getElementById('release-drawer');
  var releaseModal = document.getElementById('release-modal');
  var releaseModalOk = null;
  var RELEASE_PROJECT_ID = '1';
  var RELEASE_STATES = {};

  function releaseProjectName() {
    var p = PROJECTS[RELEASE_PROJECT_ID] || PROJECTS['1'];
    return p ? p.name : '未命名项目';
  }

  function buildReleaseSeed(id) {
    var p = PROJECTS[id] || PROJECTS['1'];
    var n = parseInt(id, 10) || 1;
    var major = 1 + (n % 3);
    var minor = n % 5;
    var cur = 'v' + major + '.' + minor + '.0';
    var next = 'v' + major + '.' + (minor + 1) + '.0';
    var dev = next + '-dev.' + ((n % 4) + 1);
    var rc = next + '-rc.1';
    var prev = minor > 0 ? 'v' + major + '.' + (minor - 1) + '.0' : 'v' + (major - 1) + '.0.0';
    var ready = p.stage === '已上线' || p.stage === '已归档';
    var devDeploy = (p.stage === 'AI 编码中' || p.stage === '需求澄清') ? '部署中' : '健康';
    var testDeploy = p.stage === '测试中' ? '部署中' : '健康';
    var envs = [
      { id: 'dev', name: '开发环境', code: 'DEV', version: ready ? cur : dev,
        status: devDeploy, statusKey: devDeploy === '健康' ? 'ok' : 'warn',
        owner: p.owner, updated: '12/0' + (1 + (n % 8)) + ' 10:2' + (n % 9),
        branch: 'feature/' + id + '-release', pipeline: 'RUN-' + (3200 + n), url: 'dev-' + id + '.internal' },
      { id: 'test', name: '测试环境', code: 'TEST', version: ready ? cur : rc,
        status: testDeploy, statusKey: testDeploy === '健康' ? 'ok' : 'warn',
        owner: p.owner, updated: '12/0' + (2 + (n % 7)) + ' 16:4' + (n % 9),
        branch: 'release/' + cur, pipeline: 'RUN-' + (3100 + n), url: 'test-' + id + '.internal' },
      { id: 'prod', name: '生产环境', code: 'PROD', version: cur,
        status: '健康', statusKey: 'ok',
        owner: p.owner, updated: '11/2' + (4 + (n % 5)) + ' 20:1' + (n % 9),
        branch: 'main', pipeline: 'RUN-' + (3000 + n), url: 'app-' + id + '.example.com' }
    ];
    var pending = [];
    if (['待审核', '测试中', '待发布'].indexOf(p.stage) > -1) {
      pending.push({
        id: 'REL-' + (2100 + n * 10), version: next, from: 'test', to: 'prod',
        requester: p.owner, time: '今天 10:0' + (n % 9),
        changes: ['「' + p.name + '」核心流程验收通过', '补充异常与权限校验', '发布配置与回滚点已更新'],
        trail: [{ who: p.owner, text: '发起生产发布申请', time: '今天 09:5' + (n % 9) }]
      });
    }
    var records = [
      { id: 'REL-' + (2100 + n * 10 + 1), time: '12/0' + (8 - (n % 4)) + ' 18:20', version: rc, env: 'test',
        type: '发布', operator: p.owner, duration: '2m 12s', result: '成功', note: '测试环境回归通过',
        changes: ['核心流程联调', '异常场景用例', '冒烟测试通过'],
        trail: [{ who: p.owner, text: '触发测试环境部署', time: '12/08 18:18' }, { who: p.owner, text: '回归通过', time: '12/08 18:20' }] },
      { id: 'REL-' + (2100 + n * 10 + 2), time: '12/0' + (6 - (n % 4)) + ' 21:10', version: cur, env: 'prod',
        type: '发布', operator: p.owner, duration: '2m 38s', result: '成功', note: '生产环境正式发布',
        changes: ['主流程上线', '权限与审计完善'],
        trail: [{ who: p.owner, text: '审批通过', time: '12/06 20:50' }, { who: p.owner, text: '部署完成', time: '12/06 21:10' }] },
      { id: 'REL-' + (2100 + n * 10 + 3), time: '11/2' + (4 + (n % 5)) + ' 20:10', version: prev, env: 'prod',
        type: '发布', operator: p.owner, duration: '2m 30s', result: '成功', note: '上一版本发布',
        changes: [p.name + ' 初版流程', '基础权限配置'],
        trail: [{ who: p.owner, text: '部署完成', time: '11/26 20:10' }] }
    ];
    var configs = envs.map(function (env) {
      return {
        env: env.id,
        api: 'api-' + env.id + '-' + id + '.internal',
        flags: 'module_' + id + '=true · auto_merge=' + (env.id === 'dev' ? 'true' : 'false'),
        data: 'snap-' + id + '-' + env.id,
        note: env.id === 'dev' ? '每日 04:00 重置数据库，允许不兼容变更。'
          : env.id === 'test' ? '发布后自动执行回归，失败自动回滚。'
          : '仅审批后可变更配置，敏感变量由平台托管。'
      };
    });
    var notes = [
      { version: next, date: '12/08', status: pending.length ? '待发布' : '开发中',
        items: ['「' + p.name + '」核心流程', '异常与权限处理', '发布配置更新'] },
      { version: cur, date: '12/02', status: '已生产',
        items: [p.name + ' 主流程上线', '权限与审计完善'] },
      { version: prev, date: '11/24', status: '已生产',
        items: [p.name + ' 初版', '基础配置'] }
    ];
    return { envs: envs, pending: pending, records: records, configs: configs, notes: notes, builds: [dev, rc, next, cur, prev] };
  }

  function releaseSeedForProject(id) {
    if (id === '1') {
      return { envs: RELEASE_ENVS, pending: RELEASE_PENDING, records: RELEASE_RECORDS, configs: RELEASE_CONFIGS, notes: RELEASE_NOTES, builds: RELEASE_BUILDS };
    }
    return buildReleaseSeed(id);
  }

  function releaseState() {
    if (!RELEASE_STATES[RELEASE_PROJECT_ID]) {
      RELEASE_STATES[RELEASE_PROJECT_ID] = releaseSeedForProject(RELEASE_PROJECT_ID);
    }
    return RELEASE_STATES[RELEASE_PROJECT_ID];
  }

  function releaseEnvById(id) {
    var envs = releaseState().envs;
    for (var i = 0; i < envs.length; i++) if (envs[i].id === id) return envs[i];
    return null;
  }
  function releaseEnvName(id) {
    var env = releaseEnvById(id);
    return env ? env.name : id;
  }
  function releaseFindById(arr, id) {
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  }
  function releasePillClass(key) {
    return key === 'ok' ? 'ok' : key === 'warn' ? 'warn' : 'info';
  }
  function releaseStatusPill(text, key) {
    return '<span class="pill ' + releasePillClass(key) + '"><i></i>' + text + '</span>';
  }

  function releaseRangeData() {
    return RELEASE_RANGE_DATA[RELEASE_RANGE] || RELEASE_RANGE_DATA['24h'];
  }
  function releaseRangeLabel() {
    return RELEASE_RANGE_LABELS[RELEASE_RANGE] || RELEASE_RANGE_LABELS['24h'];
  }
  function releaseNum(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function releaseLevelClass(v, warn, bad) {
    return v >= bad ? 'bad' : v >= warn ? 'warn' : '';
  }
  function releaseSparkline(values) {
    var max = Math.max.apply(null, values);
    var min = Math.min.apply(null, values);
    var span = (max - min) || 1;
    var pts = values.map(function (v, i) {
      var x = 2 + i * (116 / (values.length - 1));
      var y = 26 - ((v - min) / span) * 22;
      return x.toFixed(1) + ',' + y.toFixed(1);
    }).join(' ');
    return '<svg class="rls-spark-svg" viewBox="0 0 120 28" preserveAspectRatio="none" aria-hidden="true">' +
      '<polyline points="' + pts + '"/></svg>';
  }

  function releaseKpisHTML(rd) {
    var okState = rd.successRate >= 90;
    var rbState = rd.rollbackRate <= 10;
    var volDelta = RELEASE_RANGE === '1h' ? '—' : RELEASE_RANGE === '7d' ? '+8 较上期' : '+2 较上期';
    var successDelta = RELEASE_RANGE === '1h' ? '+0pt' : RELEASE_RANGE === '7d' ? '+2pt' : '+3pt';
    var rollbackDelta = RELEASE_RANGE === '1h' ? '0pt' : RELEASE_RANGE === '7d' ? '-1pt' : '-2pt';
    var items = [
      { dim: 'release', tag: '发布 · 质量', state: okState ? '达标' : '关注', stateClass: okState ? '' : 'warn',
        value: String(rd.successRate), unit: '%', label: '发布成功率', delta: successDelta + ' 较上期', deltaClass: 'up',
        spark: rd.sparks.success,
        sub: [['成功', rd.successCount + ' 次'], ['失败', rd.failCount + ' 次'], ['窗口', releaseRangeLabel()]] },
      { dim: 'volume', tag: '发布 · 频率', state: '稳定', value: String(rd.total), unit: '次',
        label: '发布次数', delta: volDelta, deltaClass: 'up', spark: rd.sparks.total,
        sub: [['生产', rd.prodCount + ' 次'], ['非生产', (rd.total - rd.prodCount) + ' 次'], ['窗口', releaseRangeLabel()]] },
      { dim: 'duration', tag: '发布 · 效率', state: '改善', value: rd.avg, unit: '',
        label: '平均发布时长', delta: rd.avgDelta + ' 较上期', deltaClass: 'up', spark: rd.sparks.avg,
        sub: [['部署', rd.avgDeploy], ['验证', rd.avgVerify], ['P95', rd.avgP95]] },
      { dim: 'rollback', tag: '稳定性 · 回滚', state: rbState ? '可控' : '关注', stateClass: rbState ? '' : 'warn',
        value: String(rd.rollbackRate), unit: '%', label: '回滚率', delta: rollbackDelta + ' 较上期', deltaClass: 'up',
        spark: rd.sparks.rollback,
        sub: [['回滚', rd.rollbackCount + ' 次'], ['MTTR', rd.mttr], ['失败', rd.failCount + ' 次']] }
    ];
    return items.map(function (k) {
      return '<div class="ppl-kpi" data-dim="' + k.dim + '">' +
        '<div class="ppl-kpi-head"><span class="ppl-dim">' + k.tag + '</span>' +
        '<span class="ppl-state ' + (k.stateClass || '') + '">' + k.state + '</span></div>' +
        '<div class="ppl-value"><b>' + k.value + '</b><span>' + k.unit + '</span></div>' +
        '<div class="ppl-label"><span>' + k.label + '</span>' +
        '<span class="ppl-delta ' + (k.deltaClass || '') + '">' + k.delta + '</span></div>' +
        releaseSparkline(k.spark) +
        '<div class="ppl-sub">' + k.sub.map(function (s) {
          return '<span>' + s[0] + '<b>' + s[1] + '</b></span>';
        }).join('') + '</div></div>';
    }).join('');
  }

  function releaseTrendHTML(rd) {
    var t = rd.trend;
    var max = 1;
    var totals = t.labels.map(function (_, i) {
      var v = t.dev[i] + t.test[i] + t.prod[i];
      if (v > max) max = v;
      return v;
    });
    var scale = 100 / max;
    return t.labels.map(function (lbl, i) {
      var parts = [
        ['dev', t.dev[i]], ['test', t.test[i]], ['prod', t.prod[i]]
      ].filter(function (x) { return x[1] > 0; }).map(function (x) {
        return '<i class="' + x[0] + '" style="height:' + Math.max(2, Math.round(x[1] * scale)) + 'px"></i>';
      }).join('');
      return '<div class="rls-tcol" title="' + lbl + ' · 发布 ' + totals[i] + ' 次">' +
        '<div class="rls-stack">' + parts + '</div><span>' + lbl + '</span></div>';
    }).join('');
  }

  function releaseAlertsHTML(rd) {
    if (!rd.alerts.length) return '<div class="release-empty">当前周期无活跃告警</div>';
    return rd.alerts.map(function (a) {
      return '<button class="rls-alert" data-release-alert="' + a.id + '">' +
        '<span class="rls-sev ' + a.sevClass + '">' + a.sev + '</span>' +
        '<span class="rls-alert-main"><b>' + a.title + '</b><em>' + releaseEnvName(a.env) + ' · ' + a.time + '</em></span>' +
        '<span class="pill ' + a.statusClass + '"><i></i>' + a.status + '</span></button>';
    }).join('');
  }

  function releaseEnvCard(env, mon) {
    var hClass = mon.health >= 95 ? 'ok' : mon.health >= 90 ? 'warn' : 'bad';
    var hColor = hClass === 'ok' ? 'var(--ok)' : hClass === 'warn' ? 'var(--warn)' : 'var(--bad)';
    var resources = [['CPU', mon.cpu], ['内存', mon.mem], ['磁盘', mon.disk]];
    return '<div class="release-env-card rls-monitor-card">' +
      '<div class="release-env-head">' +
        '<div class="release-env-title"><span class="release-env-code">' + env.code + '</span>' +
          '<div><h3>' + env.name + '</h3><span class="hint">' + releaseProjectName() + ' · ' + mon.instances + ' 实例</span></div></div>' +
        '<div class="rls-env-right">' + releaseStatusPill(env.status, env.statusKey) +
          '<div class="rls-health ' + hClass + '" style="--s:' + mon.health + ';--hc:' + hColor + '" title="健康分 ' + mon.health + '"><b>' + mon.health + '</b></div>' +
        '</div>' +
      '</div>' +
      '<div class="release-env-version"><b>' + env.version + '</b><span>当前版本 · ' + env.updated + '</span></div>' +
      '<div class="rls-res-grid">' + resources.map(function (r) {
        var lvl = releaseLevelClass(r[1], 70, 85);
        return '<div class="rls-res"><div class="rls-res-top"><span>' + r[0] + '</span><b>' + r[1] + '%</b></div>' +
          '<div class="rls-res-track"><i class="' + lvl + '" style="width:' + r[1] + '%"></i></div></div>';
      }).join('') + '</div>' +
      '<div class="rls-apm">' +
        '<div><span>QPS</span><b>' + releaseNum(mon.qps) + '</b></div>' +
        '<div><span>P95 延迟</span><b>' + mon.p95 + ' ms</b></div>' +
        '<div><span>错误率</span><b>' + mon.err + '%</b></div>' +
        '<div><span>可用性</span><b>' + mon.uptime + '%</b></div>' +
      '</div>' +
      '<div class="rls-spark-block"><div class="rls-spark-head"><span>P95 延迟趋势</span><b>' + mon.p95 + ' ms</b></div>' + releaseSparkline(mon.spark) + '</div>' +
      (mon.alerts ? '<div class="rls-env-alert">' + mon.alerts + ' 条活跃告警 · 建议查看监控详情</div>' : '') +
      '<div class="rls-env-meta">' + env.owner + ' · ' + env.branch + ' · ' + env.pipeline + '</div>' +
      '<div class="release-env-actions">' +
        '<button class="btn sm" data-release-monitor="' + env.id + '">查看监控</button>' +
        '<button class="btn sm" data-release-env-logs="' + env.id + '">查看日志</button>' +
        '<button class="btn sm" data-release-rollback-env="' + env.id + '">回滚</button>' +
        (env.id === 'prod' ? '<button class="btn sm primary" data-release-new-prod>发起上线</button>' : '') +
      '</div></div>';
  }

  function releaseTrailHTML(item) {
    var trail = item.trail || [];
    if (!trail.length) return '<div class="hint">暂无审批记录</div>';
    return '<ul class="release-trail">' + trail.map(function (t) {
      return '<li><span class="who">' + t.who + '</span><span class="what">' + t.text + '</span>' +
        '<span class="when">' + t.time + '</span></li>';
    }).join('') + '</ul>';
  }

  function renderReleases() {
    var root = document.getElementById('release-page');
    if (!root) return;
    var st = releaseState();
    var RELEASE_ENVS = st.envs;
    var RELEASE_PENDING = st.pending;
    var RELEASE_RECORDS = st.records;
    var RELEASE_CONFIGS = st.configs;
    var RELEASE_NOTES = st.notes;
    var projectOptions = Object.keys(PROJECTS).map(function (id) {
      return '<option value="' + id + '"' + (id === RELEASE_PROJECT_ID ? ' selected' : '') + '>' +
        PROJECTS[id].name + '</option>';
    }).join('');
    var okCount = RELEASE_ENVS.filter(function (e) { return e.statusKey === 'ok'; }).length;
    var rd = releaseRangeData();
    var envCards = RELEASE_ENVS.map(function (env) {
      return releaseEnvCard(env, rd.monitor[env.id]);
    }).join('');
    var rangeBtns = Object.keys(RELEASE_RANGE_LABELS).map(function (k) {
      return '<button class="' + (RELEASE_RANGE === k ? 'active' : '') + '" data-release-range="' + k +
        '" role="tab" aria-selected="' + (RELEASE_RANGE === k) + '">' + RELEASE_RANGE_LABELS[k] + '</button>';
    }).join('');
    var tabDefs = [['overview', '概览'], ['monitor', '环境监控'], ['manage', '发布管理'], ['config', '配置与变更']];
    var tabBtns = tabDefs.map(function (t) {
      return '<button class="' + (RELEASE_TAB === t[0] ? 'active' : '') + '" data-release-tab="' + t[0] +
        '" role="tab" aria-selected="' + (RELEASE_TAB === t[0]) + '">' + t[1] + '</button>';
    }).join('');
    var showRange = RELEASE_TAB === 'overview' || RELEASE_TAB === 'monitor';
    var tabBar = '<div class="release-subbar"><div class="release-subtabs" role="tablist" aria-label="发布与环境子页">' +
      tabBtns + '</div>' +
      (showRange ? '<div class="ppl-range" role="tablist" aria-label="发布与监控周期">' + rangeBtns + '</div>' : '') +
      '</div>';
    var kpiHTML = '<div class="ppl-kpi-grid">' + releaseKpisHTML(rd) + '</div>';
    var trendCard = '<div class="card rls-trend-card"><div class="card-head"><h3>发布趋势</h3>' +
      '<div class="ppl-head-chips">' +
        '<span class="ppl-chip">发布 <b>' + rd.total + '</b></span>' +
        '<span class="ppl-chip">生产 <b>' + rd.prodCount + '</b></span>' +
        '<span class="ppl-chip ' + (rd.successRate >= 90 ? 'ok' : 'warn') + '">成功率 <b>' + rd.successRate + '%</b></span>' +
      '</div></div>' +
      '<div class="rls-chart-body"><div class="rls-trend">' + releaseTrendHTML(rd) + '</div>' +
      '<div class="rls-trend-foot"><div class="rls-legend">' +
        '<span><i class="dev"></i>开发</span><span><i class="test"></i>测试</span><span><i class="prod"></i>生产</span>' +
      '</div><span>' + rd.trendNote + '</span></div></div></div>';
    var alertsCard = '<div class="card rls-alert-card"><div class="card-head"><h3>活跃告警</h3>' +
      '<span class="hint">' + rd.alerts.length + ' 条 · ' + releaseRangeLabel() + '</span></div>' +
      '<div class="rls-alert-list">' + releaseAlertsHTML(rd) + '</div>' +
      '<div class="rls-event-title">最近事件</div><ul class="rls-events">' +
        rd.events.map(function (ev) { return '<li><b>' + ev[0] + '</b><span>' + ev[1] + '</span></li>'; }).join('') +
      '</ul></div>';

    var pendingCard = '<div class="card release-card"><div class="card-head"><h3>发布审批</h3>' +
      '<span class="hint">' + RELEASE_PENDING.length + ' 条待处理</span></div><div class="card-body">' +
      (RELEASE_PENDING.length ? RELEASE_PENDING.map(function (p) {
        return '<div class="release-pending"><div class="release-pending-main">' +
          '<div class="release-pending-top"><b>' + p.id + '</b>' +
            '<span class="release-route">' + releaseEnvName(p.from) + ' → ' + releaseEnvName(p.to) + '</span>' +
            releaseStatusPill('待审批', 'warn') + '</div>' +
          '<div class="release-pending-sub">' + p.version + ' · ' + p.requester + ' 发起 · ' + p.time + '</div>' +
          '<div class="release-pending-note">' + p.changes.slice(0, 2).join('；') +
            (p.changes.length > 2 ? ' 等 ' + p.changes.length + ' 项' : '') + '</div></div>' +
          '<div class="release-pending-actions">' +
            '<button class="btn sm" data-release-detail="' + p.id + '">详情</button>' +
            '<button class="btn sm" data-release-reject="' + p.id + '">驳回</button>' +
            '<button class="btn sm primary" data-release-approve="' + p.id + '">通过并发布</button>' +
          '</div></div>';
      }).join('') : '<div class="release-empty">暂无待审批发布，所有环境已同步。</div>') +
      '</div></div>';

    var filtered = RELEASE_RECORDS.filter(function (r) {
      return RELEASE_FILTER === 'all' || r.env === RELEASE_FILTER;
    });
    var filterBtns = ['all', 'dev', 'test', 'prod'].map(function (k) {
      return '<button class="release-filter-btn' + (RELEASE_FILTER === k ? ' active' : '') +
        '" data-release-filter="' + k + '">' + (k === 'all' ? '全部' : releaseEnvName(k)) + '</button>';
    }).join('');
    var recordRows = filtered.map(function (r) {
      return '<tr>' +
        '<td class="release-time">' + r.time + '</td>' +
        '<td><b>' + r.id + '</b></td>' +
        '<td>' + r.version + '</td>' +
        '<td>' + releaseEnvName(r.env) + '</td>' +
        '<td><span class="release-type' + (r.type === '回滚' ? ' rollback' : '') + '">' + r.type + '</span></td>' +
        '<td>' + r.operator + '</td>' +
        '<td>' + r.duration + '</td>' +
        '<td>' + releaseStatusPill(r.result, r.result === '成功' ? 'ok' : 'warn') + '</td>' +
        '<td class="release-ops"><button class="req-cta" data-release-detail="' + r.id + '">详情</button>' +
          (r.result === '成功' ? '<button class="req-cta" data-release-rollback="' + r.id + '">回滚</button>' : '') +
        '</td></tr>';
    }).join('');
    var recordsCard = '<div class="card release-card"><div class="card-head"><h3>发布记录</h3>' +
      '<span class="hint">' + filtered.length + ' 条</span></div>' +
      '<div class="release-filter">' + filterBtns + '</div>' +
      '<div class="table-wrap release-table-wrap"><table class="release-table"><thead><tr>' +
        '<th>时间</th><th>发布单</th><th>版本</th><th>环境</th><th>类型</th><th>操作人</th><th>耗时</th><th>结果</th><th>操作</th>' +
      '</tr></thead><tbody>' +
        (recordRows || '<tr><td colspan="9"><div class="release-empty">当前筛选下暂无发布记录</div></td></tr>') +
      '</tbody></table></div></div>';

    var configCard = '<div class="card release-card"><div class="card-head"><h3>环境配置</h3>' +
      '<span class="hint">生产配置需审批后变更</span></div><div class="card-body">' +
      RELEASE_CONFIGS.map(function (c) {
        var env = releaseEnvById(c.env);
        return '<div class="release-config-block"><div class="release-config-head"><b>' + releaseEnvName(c.env) + '</b>' +
          releaseStatusPill(env.version, c.env === 'prod' ? 'warn' : 'info') + '</div>' +
          '<div class="release-config-row"><span>API</span><code>' + c.api + '</code></div>' +
          '<div class="release-config-row"><span>Feature Flags</span><code>' + c.flags + '</code></div>' +
          '<div class="release-config-row"><span>数据版本</span><code>' + c.data + '</code></div>' +
          '<div class="release-config-note">' + c.note + '</div></div>';
      }).join('') + '</div></div>';

    var notesCard = '<div class="card release-card"><div class="card-head"><h3>变更说明</h3>' +
      '<span class="hint">' + RELEASE_NOTES.length + ' 个版本</span></div><div class="card-body">' +
      RELEASE_NOTES.map(function (n) {
        return '<div class="release-note"><div class="release-note-head"><b>' + n.version + '</b>' +
          '<span class="hint">' + n.date + '</span>' +
          releaseStatusPill(n.status, n.status === '已生产' ? 'ok' : n.status === '待发布' ? 'warn' : 'info') +
          '</div><ul>' + n.items.map(function (it) { return '<li>' + it + '</li>'; }).join('') + '</ul></div>';
      }).join('') + '</div></div>';

    var tabNote = '<div class="release-tabnote">' + releaseProjectName() + ' · ' + releaseRangeLabel() + ' · 更新于 2 分钟前</div>';
    var tabContent;
    if (RELEASE_TAB === 'monitor') {
      tabContent = tabNote + '<div class="release-env-grid">' + envCards + '</div>';
    } else if (RELEASE_TAB === 'manage') {
      tabContent = '<div class="release-manage-grid">' + pendingCard + recordsCard + '</div>';
    } else if (RELEASE_TAB === 'config') {
      tabContent = '<div class="release-grid"><div class="release-col">' + configCard + '</div>' +
        '<div class="release-col release-col-side">' + notesCard + '</div></div>';
    } else {
      tabContent = tabNote + kpiHTML + '<div class="rls-chart-grid">' + trendCard + alertsCard + '</div>';
    }

    root.innerHTML =
      '<div class="page-head"><div>' +
        '<h1>发布与环境 ' + releaseStatusPill(okCount + ' / ' + RELEASE_ENVS.length + ' 环境健康', okCount === RELEASE_ENVS.length ? 'ok' : 'warn') + '</h1>' +
        '<p class="sub">' + releaseProjectName() + ' · 环境状态、发布指标、监控告警与回滚记录</p></div>' +
        '<div class="release-head-actions">' +
          '<select class="select release-project-select" id="release-project-select" aria-label="切换项目">' + projectOptions + '</select>' +
          '<button class="btn primary" data-release-new>＋ 发起发布</button></div>' +
      '</div>' +
      tabBar +
      tabContent;
  }

  function openReleaseDrawer(id) {
    if (!releaseDrawer) return;
    var st = releaseState();
    var RELEASE_PENDING = st.pending;
    var RELEASE_RECORDS = st.records;
    var pending = releaseFindById(RELEASE_PENDING, id);
    var record = pending ? null : releaseFindById(RELEASE_RECORDS, id);
    var item = pending || record;
    if (!item) return;
    var isPending = !!pending;
    var envId = isPending ? item.to : item.env;
    var head = document.getElementById('release-drawer-head');
    var body = document.getElementById('release-drawer-body');
    var foot = document.getElementById('release-drawer-foot');
    var env = releaseEnvById(envId);

    head.innerHTML = '<div class="h-main">' +
      '<div class="release-drawer-top"><span class="rid">' + item.id + '</span>' +
        releaseStatusPill(isPending ? '待审批' : item.result, isPending ? 'warn' : (item.result === '成功' ? 'ok' : 'warn')) +
        '<span class="release-type' + (item.type === '回滚' ? ' rollback' : '') + '">' + (item.type || '发布') + '</span></div>' +
      '<div class="release-drawer-title" id="release-drawer-title">' + item.version + ' · ' + releaseEnvName(envId) + '</div></div>' +
      '<button class="icon-btn" data-release-close aria-label="关闭发布详情">✕</button>';

    var meta = '<div class="release-meta-grid">' +
      '<div><div class="k">目标环境</div><div class="v">' + releaseEnvName(envId) + '</div></div>' +
      '<div><div class="k">版本</div><div class="v">' + item.version + '</div></div>' +
      '<div><div class="k">' + (isPending ? '发起人' : '操作人') + '</div><div class="v">' + (isPending ? item.requester : item.operator) + '</div></div>' +
      '<div><div class="k">时间</div><div class="v">' + item.time + '</div></div>' +
      (isPending
        ? '<div><div class="k">来源环境</div><div class="v">' + releaseEnvName(item.from) + '</div></div>'
        : '<div><div class="k">耗时</div><div class="v">' + item.duration + '</div></div>') +
      '<div><div class="k">关联流水线</div><div class="v">' + (env ? env.pipeline : '—') + '</div></div>' +
    '</div>';
    var changes = item.changes || (item.note ? [item.note] : []);
    body.innerHTML =
      '<div class="drawer-section"><h4>基本信息</h4>' + meta + '</div>' +
      '<div class="drawer-section"><h4>变更内容 · ' + changes.length + ' 项</h4>' +
        '<ul class="release-change-list">' + changes.map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ul></div>' +
      '<div class="drawer-section"><h4>' + (isPending ? '审批记录' : '执行记录') + '</h4>' + releaseTrailHTML(item) + '</div>';

    foot.innerHTML = '<div class="hint">' + releaseProjectName() + ' · ' + releaseEnvName(envId) + '</div>' +
      '<div class="actions">' +
        '<button class="btn sm" data-release-close>关闭</button>' +
        (isPending
          ? '<button class="btn sm" data-release-reject="' + item.id + '">驳回</button>' +
            '<button class="btn sm primary" data-release-approve="' + item.id + '">通过并发布</button>'
          : (item.result === '成功' ? '<button class="btn sm" data-release-rollback="' + item.id + '">回滚此环境</button>' : '')) +
      '</div>';

    releaseDrawer.hidden = false;
    syncBodyScroll();
  }

  function closeReleaseDrawer() {
    if (releaseDrawer) releaseDrawer.hidden = true;
    syncBodyScroll();
  }

  function openReleaseAlert(id) {
    var rd = releaseRangeData();
    var alert = null;
    rd.alerts.forEach(function (a) { if (a.id === id) alert = a; });
    if (!alert) return;
    var env = releaseEnvById(alert.env);
    var body = '<div class="rls-alert-detail-head"><span class="rls-sev ' + alert.sevClass + '">' + alert.sev + '</span>' +
      '<b>' + alert.title + '</b>' + releaseStatusPill(alert.status, alert.statusClass) + '</div>' +
      '<p class="rls-alert-detail-text">' + alert.detail + '</p>' +
      '<div class="release-meta-grid">' +
        '<div><div class="k">环境</div><div class="v">' + (env ? env.name : alert.env) + '</div></div>' +
        '<div><div class="k">触发时间</div><div class="v">' + alert.time + '</div></div>' +
        '<div style="grid-column:1/-1"><div class="k">指标快照</div><div class="v">' + alert.metrics + '</div></div>' +
        '<div><div class="k">处理状态</div><div class="v">' + alert.status + '</div></div>' +
      '</div>' +
      '<div class="rls-alert-suggest">' + alert.suggest + '</div>';
    openReleaseModal({
      title: '告警详情 · ' + alert.id,
      sub: (env ? env.name : alert.env) + ' · ' + releaseRangeLabel() + ' · ' + alert.time,
      body: body,
      ok: '关闭',
      single: true,
      onOk: closeReleaseModal
    });
  }

  function openReleaseLogs(envId) {
    if (!releaseDrawer) return;
    var env = releaseEnvById(envId);
    if (!env) return;
    var mon = releaseRangeData().monitor[envId] || {};
    var lines = [
      '[10:20:01] ▶ 拉取发布产物 ' + env.version,
      '[10:20:04] ✓ 校验镜像签名与构建号',
      '[10:20:09] ✓ 滚动更新 ' + (mon.instances || 2) + ' 个实例',
      '[10:20:31] ✓ 健康检查通过（健康分 ' + (mon.health || 95) + '）',
      '[10:20:36] ✓ 流量切换完成',
      '[10:20:40] ✓ 部署完成，耗时 39s',
      '[10:21:02] · QPS ' + (mon.qps || 0) + ' · P95 ' + (mon.p95 || 0) + 'ms · 错误率 ' + (mon.err || '0.00') + '%'
    ];
    if (mon.alerts) lines.push('[10:21:10] ! 当前有 ' + mon.alerts + ' 条活跃告警，请查看监控');
    lines.push('[10:21:12] ✓ 日志已归档，保留 30 天');

    document.getElementById('release-drawer-head').innerHTML = '<div class="h-main">' +
      '<div class="release-drawer-top"><span class="rid">' + env.code + '</span>' +
        releaseStatusPill(env.status, env.statusKey) +
        '<span class="release-type">日志</span></div>' +
      '<div class="release-drawer-title" id="release-drawer-title">环境日志 · ' + env.name + '</div></div>' +
      '<button class="icon-btn" data-release-close aria-label="关闭环境日志">✕</button>';
    document.getElementById('release-drawer-body').innerHTML =
      '<div class="drawer-section"><h4>运行信息</h4><div class="release-meta-grid">' +
        '<div><div class="k">环境</div><div class="v">' + env.name + '</div></div>' +
        '<div><div class="k">版本</div><div class="v">' + env.version + '</div></div>' +
        '<div><div class="k">流水线</div><div class="v">' + env.pipeline + '</div></div>' +
        '<div><div class="k">实例数</div><div class="v">' + (mon.instances || 2) + ' 个</div></div>' +
        '<div><div class="k">健康分</div><div class="v">' + (mon.health || 95) + '</div></div>' +
        '<div><div class="k">日志保留</div><div class="v">30 天</div></div>' +
      '</div></div>' +
      '<div class="drawer-section"><h4>部署日志</h4><pre class="log-code">' + lines.join('\n') + '</pre></div>';
    document.getElementById('release-drawer-foot').innerHTML =
      '<div class="hint">' + env.name + ' · ' + releaseRangeLabel() + '</div>' +
      '<div class="actions"><button class="btn sm" data-release-close>关闭</button></div>';
    releaseDrawer.hidden = false;
    syncBodyScroll();
  }

  function openReleaseMonitor(envId) {
    if (!releaseDrawer) return;
    var env = releaseEnvById(envId);
    var rd = releaseRangeData();
    var mon = rd.monitor[envId];
    if (!env || !mon) return;
    var alerts = rd.alerts.filter(function (a) { return a.env === envId; });
    var resources = [['CPU', mon.cpu], ['内存', mon.mem], ['磁盘', mon.disk]];
    var instances = [];
    for (var i = 1; i <= mon.instances; i++) {
      instances.push('<div class="rls-instance"><span class="dot"></span><b>' + env.id + '-app-' + i +
        '</b><span>就绪 · P95 ' + Math.max(60, mon.p95 - i * 3) + ' ms</span></div>');
    }
    document.getElementById('release-drawer-head').innerHTML = '<div class="h-main">' +
      '<div class="release-drawer-top"><span class="rid">' + env.code + '</span>' +
        releaseStatusPill(env.status, env.statusKey) +
        '<span class="release-type">监控</span></div>' +
      '<div class="release-drawer-title" id="release-drawer-title">' + env.name + ' · 运行监控</div></div>' +
      '<button class="icon-btn" data-release-close aria-label="关闭监控详情">✕</button>';
    document.getElementById('release-drawer-body').innerHTML =
      '<div class="drawer-section"><h4>环境概况</h4><div class="release-meta-grid">' +
        '<div><div class="k">当前版本</div><div class="v">' + env.version + '</div></div>' +
        '<div><div class="k">健康分</div><div class="v">' + mon.health + '</div></div>' +
        '<div><div class="k">实例数</div><div class="v">' + mon.instances + ' 个</div></div>' +
        '<div><div class="k">可用性</div><div class="v">' + mon.uptime + '%</div></div>' +
        '<div><div class="k">负责人</div><div class="v">' + env.owner + '</div></div>' +
        '<div><div class="k">关联流水线</div><div class="v">' + env.pipeline + '</div></div>' +
      '</div></div>' +
      '<div class="drawer-section"><h4>资源使用</h4><div class="rls-res-grid">' + resources.map(function (r) {
        var lvl = releaseLevelClass(r[1], 70, 85);
        return '<div class="rls-res"><div class="rls-res-top"><span>' + r[0] + '</span><b>' + r[1] + '%</b></div>' +
          '<div class="rls-res-track"><i class="' + lvl + '" style="width:' + r[1] + '%"></i></div></div>';
      }).join('') + '</div></div>' +
      '<div class="drawer-section"><h4>APM 指标</h4>' +
        '<div class="rls-apm">' +
          '<div><span>QPS</span><b>' + releaseNum(mon.qps) + '</b></div>' +
          '<div><span>P95 延迟</span><b>' + mon.p95 + ' ms</b></div>' +
          '<div><span>错误率</span><b>' + mon.err + '%</b></div>' +
          '<div><span>可用性</span><b>' + mon.uptime + '%</b></div>' +
        '</div>' +
        '<div class="rls-spark-block"><div class="rls-spark-head"><span>P95 延迟趋势</span><b>' + mon.p95 + ' ms</b></div>' +
          releaseSparkline(mon.spark) + '</div></div>' +
      '<div class="drawer-section"><h4>实例状态 · ' + mon.instances + '</h4>' + instances.join('') + '</div>' +
      '<div class="drawer-section"><h4>活跃告警 · ' + alerts.length + '</h4>' +
        (alerts.length ? alerts.map(function (a) {
          return '<button class="rls-alert" data-release-alert="' + a.id + '">' +
            '<span class="rls-sev ' + a.sevClass + '">' + a.sev + '</span>' +
            '<span class="rls-alert-main"><b>' + a.title + '</b><em>' + a.time + '</em></span>' +
            '<span class="pill ' + a.statusClass + '"><i></i>' + a.status + '</span></button>';
        }).join('') : '<div class="release-empty">当前环境无活跃告警</div>') +
      '</div>';
    document.getElementById('release-drawer-foot').innerHTML = '<div class="hint">' + releaseProjectName() + ' · ' + releaseRangeLabel() + '</div>' +
      '<div class="actions"><button class="btn sm" data-release-close>关闭</button>' +
      '<button class="btn sm" data-release-env-logs="' + env.id + '">查看日志</button></div>';
    releaseDrawer.hidden = false;
    syncBodyScroll();
  }

  function openReleaseModal(opts) {
    if (!releaseModal) return;
    document.getElementById('release-modal-title').textContent = opts.title || '确认操作';
    document.getElementById('release-modal-sub').textContent = opts.sub || '';
    document.getElementById('release-modal-body').innerHTML = opts.body || '';
    document.getElementById('release-modal-ok').textContent = opts.ok || '确认';
    var cancelBtn = document.querySelector('#release-modal .release-modal-foot [data-release-modal-close]');
    if (cancelBtn) cancelBtn.hidden = !!opts.single;
    releaseModalOk = opts.onOk || null;
    releaseModal.hidden = false;
    syncBodyScroll();
  }

  function closeReleaseModal() {
    if (releaseModal) releaseModal.hidden = true;
    releaseModalOk = null;
    syncBodyScroll();
  }

  function openReleaseForm(prefEnv) {
    var st = releaseState();
    var RELEASE_ENVS = st.envs;
    var RELEASE_BUILDS = st.builds;
    var envOpts = RELEASE_ENVS.map(function (env) {
      return '<option value="' + env.id + '"' + (env.id === prefEnv ? ' selected' : '') + '>' +
        env.name + ' · ' + env.version + '</option>';
    }).join('');
    var verOpts = RELEASE_BUILDS.map(function (v) {
      return '<option value="' + v + '">' + v + '</option>';
    }).join('');
    openReleaseModal({
      title: '发起发布',
      sub: releaseProjectName() + ' · 生产环境发布需审批',
      body: '<div class="release-form">' +
        '<label>目标环境<select id="release-form-env">' + envOpts + '</select></label>' +
        '<label>发布版本<select id="release-form-version">' + verOpts + '</select></label>' +
        '<label>变更说明<textarea id="release-form-note" rows="3" placeholder="简要说明本次发布内容"></textarea></label>' +
      '</div>',
      ok: '提交发布',
      onOk: submitRelease
    });
  }

  function submitRelease() {
    var st = releaseState();
    var RELEASE_PENDING = st.pending;
    var RELEASE_RECORDS = st.records;
    var RELEASE_BUILDS = st.builds;
    var envSel = document.getElementById('release-form-env');
    var verSel = document.getElementById('release-form-version');
    var noteEl = document.getElementById('release-form-note');
    var envId = envSel ? envSel.value : 'test';
    var version = verSel ? verSel.value : RELEASE_BUILDS[0];
    var note = noteEl && noteEl.value.trim() ? noteEl.value.trim() : '常规版本发布';
    if (envId === 'prod') {
      RELEASE_PENDING.unshift({
        id: 'REL-' + (releaseSeq++), version: version, from: 'test', to: 'prod',
        requester: '张明', time: '刚刚', changes: [note],
        trail: [{ who: '张明', text: '发起生产发布申请', time: '刚刚' }]
      });
      closeReleaseModal();
      renderReleases();
      showToast('已提交生产发布审批');
      return;
    }
    var env = releaseEnvById(envId);
    if (env) {
      env.version = version;
      env.updated = '刚刚';
      env.status = '健康';
      env.statusKey = 'ok';
    }
    RELEASE_RECORDS.unshift({
      id: 'REL-' + (releaseSeq++), time: '刚刚', version: version, env: envId, type: '发布',
      operator: '张明', duration: '1m 46s', result: '成功', note: note, changes: [note],
      trail: [{ who: '张明', text: '触发部署', time: '刚刚' }]
    });
    closeReleaseModal();
    renderReleases();
    showToast('已发布 ' + version + ' 到 ' + releaseEnvName(envId));
  }

  function approveRelease(id) {
    var st = releaseState();
    var RELEASE_PENDING = st.pending;
    var RELEASE_RECORDS = st.records;
    var p = releaseFindById(RELEASE_PENDING, id);
    if (!p) return;
    openReleaseModal({
      title: '通过并发布',
      sub: p.id + ' · ' + p.version + ' → ' + releaseEnvName(p.to),
      body: '<p class="release-modal-text">确认通过该发布申请？确认后将把 <b>' + p.version +
        '</b> 发布到「' + releaseEnvName(p.to) + '」。</p>',
      ok: '通过并发布',
      onOk: function () {
        var env = releaseEnvById(p.to);
        if (env) {
          env.version = p.version;
          env.updated = '刚刚';
          env.status = '健康';
          env.statusKey = 'ok';
        }
        st.pending = st.pending.filter(function (x) { return x.id !== id; });
        RELEASE_RECORDS.unshift({
          id: p.id, time: '刚刚', version: p.version, env: p.to, type: '发布',
          operator: '张明', duration: '2m 06s', result: '成功', note: p.changes.join('；'),
          changes: p.changes.slice(),
          trail: (p.trail || []).concat([{ who: '张明', text: '审批通过并部署', time: '刚刚' }])
        });
        closeReleaseModal();
        closeReleaseDrawer();
        renderReleases();
        showToast('已通过并发布 ' + p.version + ' 到 ' + releaseEnvName(p.to));
      }
    });
  }

  function rejectRelease(id) {
    var st = releaseState();
    var RELEASE_PENDING = st.pending;
    var p = releaseFindById(RELEASE_PENDING, id);
    if (!p) return;
    openReleaseModal({
      title: '驳回发布申请',
      sub: p.id + ' · ' + p.version,
      body: '<p class="release-modal-text">确认驳回该发布申请？发起人可修改变更说明后重新提交。</p>',
      ok: '确认驳回',
      onOk: function () {
        st.pending = st.pending.filter(function (x) { return x.id !== id; });
        closeReleaseModal();
        closeReleaseDrawer();
        renderReleases();
        showToast('已驳回 ' + p.id);
      }
    });
  }

  function rollbackEnv(envId) {
    var RELEASE_RECORDS = releaseState().records;
    var env = releaseEnvById(envId);
    if (!env) return;
    var target = null;
    for (var i = 0; i < RELEASE_RECORDS.length; i++) {
      var r = RELEASE_RECORDS[i];
      if (r.env === envId && r.result === '成功' && r.version !== env.version) { target = r.version; break; }
    }
    if (!target) { showToast(releaseEnvName(envId) + ' 暂无可回滚版本'); return; }
    openReleaseModal({
      title: '确认回滚',
      sub: releaseEnvName(envId) + ' · ' + env.version + ' → ' + target,
      body: '<p class="release-modal-text">回滚会立即切换该环境的运行版本，请确认已完成影响评估。</p>',
      ok: '确认回滚',
      onOk: function () {
        var from = env.version;
        env.version = target;
        env.updated = '刚刚';
        env.status = '健康';
        env.statusKey = 'ok';
        RELEASE_RECORDS.unshift({
          id: 'REL-' + (releaseSeq++), time: '刚刚', version: target, env: envId, type: '回滚',
          operator: '张明', duration: '1m 24s', result: '成功',
          note: '从 ' + from + ' 回滚到 ' + target,
          changes: ['回滚原因：线上异常影响核心流程', '目标版本 ' + target + ' 已通过上一轮验收'],
          trail: [{ who: '张明', text: '发起回滚操作', time: '刚刚' }]
        });
        closeReleaseModal();
        closeReleaseDrawer();
        renderReleases();
        showToast(releaseEnvName(envId) + ' 已回滚到 ' + target);
      }
    });
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    if (e.target.closest('[data-release-modal-close]')) { closeReleaseModal(); return; }
    if (e.target.closest('#release-modal-ok')) {
      if (releaseModalOk) { var fn = releaseModalOk; releaseModalOk = null; fn(); }
      return;
    }
    if (e.target.closest('[data-release-close]')) { closeReleaseDrawer(); return; }
    var tabBtn = e.target.closest('[data-release-tab]');
    if (tabBtn) { RELEASE_TAB = tabBtn.dataset.releaseTab; renderReleases(); return; }
    var rangeBtn = e.target.closest('[data-release-range]');
    if (rangeBtn) { RELEASE_RANGE = rangeBtn.dataset.releaseRange; renderReleases(); return; }
    var alertBtn = e.target.closest('[data-release-alert]');
    if (alertBtn) { openReleaseAlert(alertBtn.dataset.releaseAlert); return; }
    var monitorBtn = e.target.closest('[data-release-monitor]');
    if (monitorBtn) { openReleaseMonitor(monitorBtn.dataset.releaseMonitor); return; }
    var newBtn = e.target.closest('[data-release-new],[data-release-new-prod]');
    if (newBtn) { openReleaseForm(newBtn.hasAttribute('data-release-new-prod') ? 'prod' : 'test'); return; }
    var filterBtn = e.target.closest('[data-release-filter]');
    if (filterBtn) { RELEASE_FILTER = filterBtn.dataset.releaseFilter; renderReleases(); return; }
    var detailBtn = e.target.closest('[data-release-detail]');
    if (detailBtn) { openReleaseDrawer(detailBtn.dataset.releaseDetail); return; }
    var approveBtn = e.target.closest('[data-release-approve]');
    if (approveBtn) { approveRelease(approveBtn.dataset.releaseApprove); return; }
    var rejectBtn = e.target.closest('[data-release-reject]');
    if (rejectBtn) { rejectRelease(rejectBtn.dataset.releaseReject); return; }
    var rollbackBtn = e.target.closest('[data-release-rollback]');
    if (rollbackBtn) {
      var rec = releaseFindById(releaseState().records, rollbackBtn.dataset.releaseRollback);
      rollbackEnv(rec ? rec.env : 'prod');
      return;
    }
    var rollbackEnvBtn = e.target.closest('[data-release-rollback-env]');
    if (rollbackEnvBtn) { rollbackEnv(rollbackEnvBtn.dataset.releaseRollbackEnv); return; }
    var logsBtn = e.target.closest('[data-release-env-logs]');
    if (logsBtn) { openReleaseLogs(logsBtn.dataset.releaseEnvLogs); return; }
  });

  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'release-project-select') {
      RELEASE_PROJECT_ID = e.target.value;
      RELEASE_FILTER = 'all';
      try { history.replaceState(null, '', '#/releases/' + RELEASE_PROJECT_ID); } catch (err) { /* ignore */ }
      closeReleaseModal();
      closeReleaseDrawer();
      renderReleases();
    }
  });

  // ===== 产物中心：验收清单 / 批量通过 / 发布追溯 =====
  var ARTIFACT_TYPE = 'all';
  var ARTIFACT_PROJECT = '';
  var ARTIFACT_STATUS = '';
  var ARTIFACT_QUERY = '';
  var ARTIFACT_SELECTED = '';
  var ARTIFACT_VIEW = 'preview';
  var ARTIFACT_REJECT_ID = null;
  var ARTIFACT_DETAIL_ID = null;
  var ARTIFACT_CHECKED = {};
  var ARTIFACT_PENDING_ONLY = false;
  var artifactSearchTimer = null;

  var ARTIFACT_TYPES = [
    { key: 'all', label: '全部' },
    { key: 'page', label: '页面' },
    { key: 'api', label: 'API' },
    { key: 'doc', label: '文档' },
    { key: 'data', label: '测试数据' }
  ];
  var ARTIFACT_TYPE_META = {
    page: { icon: 'UI', label: '页面' },
    api: { icon: 'API', label: 'API' },
    doc: { icon: 'DOC', label: '文档' },
    data: { icon: 'DATA', label: '测试数据' }
  };
  var ARTIFACT_STATUS_META = {
    '待验收': { cls: 'warn' },
    '已验收': { cls: 'ok' },
    '生成中': { cls: 'info' },
    '生成失败': { cls: 'bad' },
    '已驳回': { cls: 'bad' },
    '已归档': { cls: '' }
  };

  var ARTIFACTS = [
    {
      id: 'ART-301', name: '客户列表页', type: 'page', project: '企业级 CRM 重构',
      version: 'v1.3', prev: 'v1.2', status: '待验收', owner: '前端工程师 Agent', updated: '12 分钟前',
      desc: '客户列表、筛选、批量导入入口与空状态。', preview: 'customer',
      versions: [
        { version: 'v1.3', time: '今天 10:18', author: '前端工程师 Agent', status: '待验收', note: '新增批量导入入口与客户标签筛选' },
        { version: 'v1.2', time: '昨天 16:40', author: '前端工程师 Agent', status: '已验收', note: '补充空状态与分页' },
        { version: 'v1.1', time: '12/06', author: '前端工程师 Agent', status: '已归档', note: '初版列表与列配置' }
      ],
      diff: [
        { t: 'add', text: '新增「批量导入」按钮与导入结果入口' },
        { t: 'add', text: '筛选区增加「客户标签」多选' },
        { t: 'change', text: '表格列宽与空状态文案调整' },
        { t: 'del', text: '移除旧的「导入 Excel」独立页面入口' }
      ]
    },
    {
      id: 'ART-302', name: '登录页组件', type: 'page', project: '企业级 CRM 重构',
      version: 'v1.0', prev: 'v0.9', status: '待验收', owner: '前端工程师 Agent', updated: '32 分钟前',
      desc: '账号密码登录、验证码倒计时与错误态。', preview: 'login',
      versions: [
        { version: 'v1.0', time: '今天 09:52', author: '前端工程师 Agent', status: '待验收', note: '新增验证码倒计时与错误提示' },
        { version: 'v0.9', time: '12/07', author: '前端工程师 Agent', status: '已归档', note: '基础登录表单' }
      ],
      diff: [
        { t: 'add', text: '新增验证码倒计时与重新发送' },
        { t: 'add', text: '新增账号或密码错误提示' },
        { t: 'change', text: '登录按钮禁用态改为点击后校验' }
      ]
    },
    {
      id: 'ART-303', name: '合同详情页', type: 'page', project: '企业级 CRM 重构',
      version: 'v0.8', prev: 'v0.7', status: '生成中', owner: '前端工程师 Agent', updated: '生成中 8 分钟', progress: 68,
      desc: '合同基本信息、回款计划与变更记录。', preview: 'contract',
      versions: [
        { version: 'v0.7', time: '昨天 15:20', author: '前端工程师 Agent', status: '已验收', note: '合同基本信息与回款计划' },
        { version: 'v0.6', time: '12/05', author: '架构师 Agent', status: '已归档', note: '页面结构初稿' }
      ],
      diff: [
        { t: 'add', text: '新增回款计划时间轴' },
        { t: 'change', text: '合同金额展示增加千分位' }
      ]
    },
    {
      id: 'ART-304', name: '用户模块 API', type: 'api', project: '企业级 CRM 重构',
      version: 'v2.1', prev: 'v2.0', status: '已验收', owner: '后端工程师 Agent', updated: '1 小时前',
      desc: '用户分页查询、创建、更新与停用接口。',
      endpoints: [
        { method: 'GET', path: '/api/v2/users', desc: '分页查询用户，支持部门与状态筛选' },
        { method: 'POST', path: '/api/v2/users', desc: '创建用户并分配角色' },
        { method: 'PUT', path: '/api/v2/users/{id}', desc: '更新用户资料与权限' },
        { method: 'DELETE', path: '/api/v2/users/{id}', desc: '停用用户并释放占用席位' }
      ],
      sample: '{\n  "data": [\n    { "id": "U-1024", "name": "张明", "role": "admin" }\n  ],\n  "page": { "cursor": "eyJpZCI6MTAyNH0", "has_more": true }\n}',
      versions: [
        { version: 'v2.1', time: '今天 09:36', author: '后端工程师 Agent', status: '已验收', note: '支持部门筛选与游标分页' },
        { version: 'v2.0', time: '12/05', author: '后端工程师 Agent', status: '已归档', note: 'v2 接口重构' }
      ],
      diff: [
        { t: 'add', text: 'GET /users 支持 department_id 筛选' },
        { t: 'change', text: '响应字段 last_login_at 改为 ISO 8601' },
        { t: 'del', text: '移除 deprecated 参数 page_size_v1' }
      ]
    },
    {
      id: 'ART-305', name: '客户导入 API', type: 'api', project: '企业级 CRM 重构',
      version: 'v0.9', prev: 'v0.8', status: '生成失败', owner: '后端工程师 Agent', updated: '昨天',
      failReason: '依赖契约 customer.import.v2 未就绪，生成任务中止。',
      desc: 'Excel 导入任务、进度查询与失败行下载。',
      endpoints: [
        { method: 'POST', path: '/api/v1/customers/import', desc: '创建导入任务并返回 jobId' },
        { method: 'GET', path: '/api/v1/customers/import/{jobId}', desc: '查询导入进度与统计' },
        { method: 'GET', path: '/api/v1/customers/import/{jobId}/errors', desc: '下载失败行与错误原因' }
      ],
      sample: '{\n  "jobId": "IMP-2088",\n  "status": "parsing",\n  "total": 1280,\n  "success": 1264,\n  "failed": 16\n}',
      versions: [
        { version: 'v0.9', time: '昨天 14:10', author: '后端工程师 Agent', status: '生成失败', note: '依赖契约未就绪，任务中止' },
        { version: 'v0.8', time: '12/06', author: '后端工程师 Agent', status: '已归档', note: '导入任务基础接口' }
      ],
      diff: [
        { t: 'add', text: '新增失败行下载接口' },
        { t: 'change', text: '导入进度字段由 percent 改为 success / failed 计数' }
      ]
    },
    {
      id: 'ART-306', name: '部署手册', type: 'doc', project: '企业级 CRM 重构',
      version: 'v1.2', prev: 'v1.1', status: '已验收', owner: '架构师 Agent', updated: '12/06',
      desc: '环境要求、发布步骤与回滚方案。',
      sections: [
        { title: '1. 环境要求', lines: ['Node.js 20+ / PostgreSQL 15+ / Redis 7+', '生产环境需配置 DB_URL、REDIS_URL 与对象存储凭证。'] },
        { title: '2. 发布步骤', lines: ['构建并推送镜像至制品仓库。', '执行数据库迁移并校验版本。', '滚动发布应用实例，观察健康检查与错误率。'] },
        { title: '3. 回滚方案', lines: ['切换上一稳定镜像并执行反向迁移。', '验证登录、客户列表与合同提醒核心链路。'] }
      ],
      versions: [
        { version: 'v1.2', time: '12/06 18:20', author: '架构师 Agent', status: '已验收', note: '补充回滚与健康检查步骤' },
        { version: 'v1.1', time: '11/28', author: '架构师 Agent', status: '已归档', note: '初版部署流程' }
      ],
      diff: [
        { t: 'add', text: '新增回滚验证清单与健康检查命令' },
        { t: 'change', text: '数据库迁移步骤调整为发布前置检查' }
      ]
    },
    {
      id: 'ART-307', name: '接口变更说明', type: 'doc', project: '智能客服工单系统',
      version: 'v0.4', prev: 'v0.3', status: '待验收', owner: '后端工程师 Agent', updated: '2 小时前',
      desc: '工单查询与通知回调的接口变更、兼容性与迁移建议。',
      sections: [
        { title: '1. 变更范围', lines: ['工单查询接口升级至 v2，支持游标分页与状态过滤。', '通知回调新增 retry_count 与 signature_version 字段。'] },
        { title: '2. 兼容性', lines: ['旧字段保留 2 个版本，deprecated 标记将在 v3 移除。', '旧版分页参数仍可用，但不支持游标续查。'] },
        { title: '3. 迁移建议', lines: ['客户端升级到 SDK v0.4，切换至 cursor 分页。', '回调验签需兼容 signature_version=2。'] }
      ],
      versions: [
        { version: 'v0.4', time: '今天 08:40', author: '后端工程师 Agent', status: '待验收', note: '补充迁移建议与兼容性说明' },
        { version: 'v0.3', time: '12/05', author: '后端工程师 Agent', status: '已归档', note: '接口变更初稿' }
      ],
      diff: [
        { t: 'add', text: '新增 cursor 分页参数与示例' },
        { t: 'add', text: '新增回调验签版本兼容说明' },
        { t: 'change', text: '旧字段废弃时间调整为 v3' }
      ]
    },
    {
      id: 'ART-308', name: '客户测试数据集', type: 'data', project: '企业级 CRM 重构',
      version: 'v1.0', prev: 'v0.9', status: '已验收', owner: '测试工程师 Agent', updated: '12/05',
      desc: '客户导入与列表筛选回归使用的 2,000 条测试数据。',
      dataStats: { rows: '2,000', fields: '24', size: '3.8 MB' },
      dataColumns: ['客户名称', '行业', '等级', '负责人', '最近跟进'],
      dataRows: [
        ['云海科技', '软件', '重点', '张明', '今天'],
        ['恒星制造', '制造', '普通', '李娜', '昨天'],
        ['北辰数据', '数据服务', '重点', '周敏', '12/07'],
        ['远航物流', '物流', '普通', '陈涛', '12/06'],
        ['山岳能源', '能源', '重点', '王磊', '12/05']
      ],
      versions: [
        { version: 'v1.0', time: '12/05 16:40', author: '测试工程师 Agent', status: '已验收', note: '补充边界数据与客户标签' },
        { version: 'v0.9', time: '11/30', author: '测试工程师 Agent', status: '已归档', note: '基础客户数据' }
      ],
      diff: [
        { t: 'add', text: '新增 customer_tag 字段' },
        { t: 'add', text: '新增 200 条边界数据' },
        { t: 'change', text: '行业枚举从 12 类调整为 15 类' }
      ]
    }
  ];

  var ARTIFACT_CONTEXT = {
    'ART-301': { req: 'R-101', release: 'REL-1023', reviewer: '张明' },
    'ART-302': { req: 'R-101', release: '—', reviewer: '李娜' },
    'ART-303': { req: 'R-103', release: '—', reviewer: '张明' },
    'ART-304': { req: 'R-102', release: 'REL-1021', reviewer: '王磊' },
    'ART-305': { req: 'R-104', release: '—', reviewer: '王磊' },
    'ART-306': { req: '—', release: 'REL-1021', reviewer: '周敏' },
    'ART-307': { req: '—', release: '—', reviewer: '李娜' },
    'ART-308': { req: 'R-101', release: 'REL-1023', reviewer: '赵磊' }
  };

  function artifactStatusPill(status) {
    var meta = ARTIFACT_STATUS_META[status] || { cls: '' };
    return '<span class="pill ' + meta.cls + '"><i></i>' + status + '</span>';
  }
  function artifactFind(id) {
    for (var i = 0; i < ARTIFACTS.length; i++) if (ARTIFACTS[i].id === id) return ARTIFACTS[i];
    return null;
  }
  function artifactFiltered(includeType) {
    var q = ARTIFACT_QUERY.trim().toLowerCase();
    return ARTIFACTS.filter(function (a) {
      if (includeType && ARTIFACT_TYPE !== 'all' && a.type !== ARTIFACT_TYPE) return false;
      if (ARTIFACT_PROJECT && a.project !== ARTIFACT_PROJECT) return false;
      if (ARTIFACT_STATUS && a.status !== ARTIFACT_STATUS) return false;
      if (ARTIFACT_PENDING_ONLY && a.status !== '待验收') return false;
      if (!q) return true;
      return (a.name + ' ' + a.project + ' ' + a.owner + ' ' + a.id + ' ' + a.version).toLowerCase().indexOf(q) > -1;
    });
  }

  function artifactListItem(a) {
    var meta = ARTIFACT_TYPE_META[a.type] || { icon: 'DOC' };
    var sub = a.project + ' · ' + a.version + (a.status === '生成中' && a.progress ? ' · ' + a.progress + '%' : '');
    return '<button class="artifact-item' + (a.id === ARTIFACT_SELECTED ? ' active' : '') + '" data-artifact-id="' + a.id + '">' +
      '<span class="artifact-icon ' + a.type + '">' + meta.icon + '</span>' +
      '<span class="artifact-item-main"><b>' + a.name + '</b><em>' + sub + '</em></span>' +
      artifactStatusPill(a.status) + '</button>';
  }

  function artifactPagePreview(a) {
    var head = '<div class="art-browser-bar"><i></i><i></i><i></i><span class="art-browser-url">' +
      (a.preview === 'login' ? 'crm.example.com/login' : a.preview === 'contract' ? 'crm.example.com/contracts/CT-2088' : 'crm.example.com/customers') +
      '</span></div>';
    var side = '<div class="art-page-side"><b>CRM</b><span class="' + (a.preview === 'customer' ? 'on' : '') + '">客户管理</span><span>商机</span><span class="' + (a.preview === 'contract' ? 'on' : '') + '">合同</span><span>报表</span><span>设置</span></div>';
    if (a.preview === 'login') {
      return '<div class="art-browser">' + head +
        '<div class="art-login-mock"><div class="art-login-logo">CRM</div><h4>登录企业工作台</h4>' +
        '<div class="art-login-field">手机号 / 邮箱</div><div class="art-login-field">密码</div>' +
        '<div class="art-login-btn">登录</div><div class="art-login-links"><span>忘记密码</span><span>验证码登录</span></div>' +
        '<div class="art-login-error">账号或密码错误，请重试</div></div></div>';
    }
    if (a.preview === 'contract') {
      return '<div class="art-browser">' + head + '<div class="art-page">' + side +
        '<div class="art-page-main"><div class="art-mock-title"><b>合同详情 · CT-2088</b><span class="art-mock-btn primary">提交审批</span></div>' +
        '<div class="art-contract-meta"><span>客户 <b>云海科技</b></span><span>金额 <b>¥ 480,000</b></span><span>状态 <b>审批中</b></span><span>负责人 <b>张明</b></span></div>' +
        '<div class="art-contract-tabs"><span class="on">基本信息</span><span>回款计划</span><span>变更记录</span></div>' +
        '<div class="art-contract-block"><b>回款计划</b>' +
        '<div class="art-contract-row"><span>首付款 30%</span><b>¥ 144,000</b><span>12/15</span></div>' +
        '<div class="art-contract-row"><span>验收款 50%</span><b>¥ 240,000</b><span>01/10</span></div>' +
        '<div class="art-contract-row"><span>尾款 20%</span><b>¥ 96,000</b><span>02/28</span></div></div>' +
        '</div></div></div>';
    }
    return '<div class="art-browser">' + head + '<div class="art-page">' + side +
      '<div class="art-page-main"><div class="art-mock-title"><b>客户列表</b><span class="art-mock-btn primary">批量导入</span><span class="art-mock-btn">+ 新建客户</span></div>' +
      '<div class="art-mock-toolbar"><span class="art-mock-input">搜索客户 / 手机号</span><span class="art-mock-input">全部标签</span><span class="art-mock-btn">筛选</span></div>' +
      '<table class="art-mock-table"><thead><tr><th>客户</th><th>行业</th><th>等级</th><th>负责人</th><th>最近跟进</th></tr></thead><tbody>' +
      '<tr><td>云海科技</td><td>软件</td><td><span class="art-mock-tag">重点</span></td><td>张明</td><td>今天</td></tr>' +
      '<tr><td>恒星制造</td><td>制造</td><td>普通</td><td>李娜</td><td>昨天</td></tr>' +
      '<tr><td>北辰数据</td><td>数据服务</td><td><span class="art-mock-tag">重点</span></td><td>周敏</td><td>12/07</td></tr>' +
      '<tr><td>远航物流</td><td>物流</td><td>普通</td><td>陈涛</td><td>12/06</td></tr>' +
      '</tbody></table></div></div></div>';
  }

  function artifactApiPreview(a) {
    var endpoints = (a.endpoints || []).map(function (e) {
      var m = e.method.toLowerCase() === 'delete' ? 'del' : e.method.toLowerCase();
      return '<div class="art-endpoint"><span class="art-method ' + m + '">' + e.method + '</span>' +
        '<div><b>' + e.path + '</b><span>' + e.desc + '</span></div></div>';
    }).join('');
    return '<div class="art-api-head"><b>接口列表</b><span class="hint">' + (a.endpoints || []).length + ' 个接口 · ' + a.version + '</span></div>' +
      '<div class="art-endpoints">' + endpoints + '</div>' +
      '<div class="art-code-head">响应示例</div><pre class="art-code">' + (a.sample || '') + '</pre>';
  }

  function artifactDocPreview(a) {
    var outline = (a.sections || []).map(function (s) { return '<span>' + s.title + '</span>'; }).join('');
    var body = (a.sections || []).map(function (s) {
      return '<div class="art-doc-section"><h4>' + s.title + '</h4>' +
        s.lines.map(function (l) { return '<p>' + l + '</p>'; }).join('') + '</div>';
    }).join('');
    return '<div class="art-doc-outline">' + outline + '</div><div class="art-doc">' + body + '</div>';
  }

  function artifactDataPreview(a) {
    var stats = [['数据行数', a.dataStats.rows], ['字段数', a.dataStats.fields], ['文件大小', a.dataStats.size]];
    return '<div class="art-data-stats">' + stats.map(function (s) {
      return '<div><span>' + s[0] + '</span><b>' + s[1] + '</b></div>';
    }).join('') + '</div>' +
      '<div class="table-wrap"><table class="art-data-table"><thead><tr>' +
      a.dataColumns.map(function (c) { return '<th>' + c + '</th>'; }).join('') +
      '</tr></thead><tbody>' + a.dataRows.map(function (row) {
        return '<tr>' + row.map(function (cell) { return '<td>' + cell + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
  }

  function artifactPreviewContent(a) {
    if (a.type === 'page') return artifactPagePreview(a);
    if (a.type === 'api') return artifactApiPreview(a);
    if (a.type === 'doc') return artifactDocPreview(a);
    return artifactDataPreview(a);
  }

  function artifactVersionsHTML(a) {
    return (a.versions || []).map(function (v) {
      return '<div class="art-version-item"><div class="art-version-row"><b>' + v.version + '</b>' +
        '<span class="hint">' + v.time + ' · ' + v.author + '</span>' + artifactStatusPill(v.status) + '</div>' +
        '<div class="art-version-note">' + v.note + '</div></div>';
    }).join('');
  }

  function artifactDiffHTML(a) {
    if (a.status === '生成中') return '<div class="art-empty">产物生成中，暂无版本对比。</div>';
    var rows = a.diff || [];
    if (!rows.length) return '<div class="art-empty">暂无版本差异。</div>';
    return '<div class="art-diff-head"><span class="pill info"><i></i>' + a.prev + ' → ' + a.version + '</span>' +
      '<span class="hint">' + rows.length + ' 处变更</span></div>' +
      rows.map(function (d) {
        var mark = d.t === 'add' ? '+' : d.t === 'del' ? '-' : '~';
        return '<div class="art-diff-row ' + d.t + '"><b>' + mark + '</b><span>' + d.text + '</span></div>';
      }).join('');
  }

  function artifactPreviewHTML(a) {
    if (!a) return '<div class="art-empty">选择左侧产物查看预览</div>';
    var actions = [];
    if (a.status === '待验收') {
      actions.push('<button class="btn sm primary" data-artifact-accept="' + a.id + '">验收通过</button>');
      actions.push('<button class="btn sm" data-artifact-reject="' + a.id + '">驳回</button>');
    } else if (a.status === '生成失败') {
      actions.push('<button class="btn sm primary" data-artifact-retry="' + a.id + '">重新生成</button>');
    } else if (a.status === '生成中') {
      actions.push('<button class="btn sm primary" data-artifact-progress="' + a.id + '">刷新进度</button>');
    } else if (a.status === '已驳回') {
      actions.push('<button class="btn sm primary" data-artifact-resubmit="' + a.id + '">重新提交</button>');
    }
    actions.push('<button class="btn sm" data-artifact-download="' + a.id + '">下载</button>');

    var banner = '';
    if (a.status === '生成中') {
      banner = '<div class="art-banner info"><span>AI 正在生成，已完成 ' + (a.progress || 0) + '%</span>' +
        '<div class="progress"><div class="track"><i style="width:' + (a.progress || 0) + '%"></i></div><span>' + (a.progress || 0) + '%</span></div></div>';
    } else if (a.status === '生成失败') {
      banner = '<div class="art-banner bad"><span>生成失败：' + (a.failReason || '未知原因') + '</span></div>';
    } else if (a.status === '已驳回') {
      banner = '<div class="art-banner bad"><span>已驳回：' + (a.rejectReason || '需修改后重新提交') + '</span></div>';
    }

    var tabs = [['preview', '预览'], ['versions', '版本记录'], ['diff', '版本对比']].map(function (t) {
      return '<button class="' + (ARTIFACT_VIEW === t[0] ? 'active' : '') + '" data-artifact-view="' + t[0] + '">' + t[1] + '</button>';
    }).join('');
    var body = ARTIFACT_VIEW === 'versions' ? artifactVersionsHTML(a)
      : ARTIFACT_VIEW === 'diff' ? artifactDiffHTML(a)
      : artifactPreviewContent(a);

    return '<div class="art-preview-head">' +
      '<span class="artifact-icon ' + a.type + '">' + (ARTIFACT_TYPE_META[a.type] || { icon: 'DOC' }).icon + '</span>' +
      '<div class="art-preview-title"><h3>' + a.name + ' ' + artifactStatusPill(a.status) + '</h3>' +
        '<div class="art-preview-meta"><span>' + a.project + '</span><span>' + a.version + '</span>' +
        '<span>' + a.owner + '</span><span>' + a.updated + '</span><span>' + a.id + '</span></div>' +
        '<div class="art-preview-desc">' + a.desc + '</div></div>' +
      '<div class="art-preview-actions">' + actions.join('') + '</div></div>' +
      '<div class="art-tabs">' + tabs + '</div>' +
      '<div class="art-preview-body">' + banner + body + '</div>';
  }

  function artifactContext(a) {
    return ARTIFACT_CONTEXT[a.id] || { req: '—', release: '—', reviewer: '—' };
  }
  function artifactStatusRank(a) {
    if (a.status === '待验收') return 0;
    if (a.status === '生成失败' || a.status === '已驳回') return 1;
    if (a.status === '生成中') return 2;
    return 3;
  }
  function artifactRowActions(a) {
    var btns = [];
    if (a.status === '待验收') {
      btns.push('<button class="btn sm primary" data-artifact-accept="' + a.id + '">通过</button>');
      btns.push('<button class="btn sm" data-artifact-reject="' + a.id + '">驳回</button>');
    } else if (a.status === '生成失败') {
      btns.push('<button class="btn sm primary" data-artifact-retry="' + a.id + '">重新生成</button>');
    } else if (a.status === '生成中') {
      btns.push('<button class="btn sm primary" data-artifact-progress="' + a.id + '">推进</button>');
    } else if (a.status === '已驳回') {
      btns.push('<button class="btn sm primary" data-artifact-resubmit="' + a.id + '">重新提交</button>');
    }
    btns.push('<button class="btn sm" data-artifact-detail="' + a.id + '">详情</button>');
    return btns.join('');
  }
  function artifactRowHTML(a) {
    var ctx = artifactContext(a);
    var meta = ARTIFACT_TYPE_META[a.type] || { icon: 'DOC', label: '—' };
    var checked = !!ARTIFACT_CHECKED[a.id];
    var canCheck = a.status === '待验收';
    return '<tr class="' + (a.id === ARTIFACT_SELECTED ? 'art-row-selected' : '') + '">' +
      '<td><input type="checkbox" data-artifact-check="' + a.id + '"' +
        (checked && canCheck ? ' checked' : '') + (canCheck ? '' : ' disabled') + '></td>' +
      '<td><div class="art-cell-name"><span class="artifact-icon ' + a.type + '">' + meta.icon + '</span>' +
        '<div><b>' + a.name + '</b><em>' + a.id + ' · ' + a.version + '</em></div></div></td>' +
      '<td>' + meta.label + '</td>' +
      '<td>' + a.owner + '</td>' +
      '<td>' + (ctx.req === '—' ? '—' : '<a href="requirements.html#/requirements/' + ctx.req + '">' + ctx.req + '</a>') + '</td>' +
      '<td>' + (ctx.release === '—' ? '—' : '<a href="release.html#/releases">' + ctx.release + '</a>') + '</td>' +
      '<td>' + a.updated + '</td>' +
      '<td>' + artifactStatusPill(a.status) + '</td>' +
      '<td><div class="art-row-actions">' + artifactRowActions(a) + '</div></td></tr>';
  }
  function artifactGroupHTML(project, items) {
    var pending = items.filter(function (a) { return a.status === '待验收'; }).length;
    var rows = items.slice().sort(function (a, b) {
      return artifactStatusRank(a) - artifactStatusRank(b);
    }).map(artifactRowHTML).join('');
    return '<div class="art-group"><div class="art-group-head"><b>' + project + '</b>' +
      '<span>' + items.length + ' 个产物 · 待验收 ' + pending + '</span></div>' +
      '<div class="table-wrap"><table class="art-check-table"><thead><tr>' +
      '<th></th><th>产物</th><th>类型</th><th>负责人</th><th>关联需求</th><th>关联发布</th><th>更新时间</th><th>状态</th><th>操作</th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table></div></div>';
  }

  function renderArtifacts() {
    var root = document.getElementById('artifact-page');
    if (!root) return;
    var activeEl = document.activeElement;
    var activeId = activeEl ? activeEl.id : '';
    var caret = activeId === 'artifact-search' ? (activeEl.selectionStart || 0) : 0;

    var base = artifactFiltered(false);
    var list = artifactFiltered(true);

    var projects = [];
    ARTIFACTS.forEach(function (a) { if (projects.indexOf(a.project) === -1) projects.push(a.project); });
    var projectOpts = '<option value="">全部项目</option>' + projects.map(function (p) {
      return '<option value="' + p + '"' + (p === ARTIFACT_PROJECT ? ' selected' : '') + '>' + p + '</option>';
    }).join('');
    var statuses = ['待验收', '已验收', '生成中', '生成失败', '已驳回'];
    var statusOpts = '<option value="">全部状态</option>' + statuses.map(function (s) {
      return '<option value="' + s + '"' + (s === ARTIFACT_STATUS ? ' selected' : '') + '>' + s + '</option>';
    }).join('');
    var typeTabs = ARTIFACT_TYPES.map(function (t) {
      var count = t.key === 'all' ? base.length : base.filter(function (a) { return a.type === t.key; }).length;
      return '<button class="' + (ARTIFACT_TYPE === t.key ? 'active' : '') + '" data-artifact-type="' + t.key + '">' +
        t.label + '<span class="count">' + count + '</span></button>';
    }).join('');

    var pending = ARTIFACTS.filter(function (a) { return a.status === '待验收'; }).length;
    var accepted = ARTIFACTS.filter(function (a) { return a.status === '已验收'; }).length;
    var rejected = ARTIFACTS.filter(function (a) { return a.status === '已驳回'; }).length;
    var generating = ARTIFACTS.filter(function (a) { return a.status === '生成中' || a.status === '生成失败'; }).length;

    var groups = [];
    list.forEach(function (a) {
      var g = null;
      for (var i = 0; i < groups.length; i++) if (groups[i].project === a.project) g = groups[i];
      if (!g) { g = { project: a.project, items: [] }; groups.push(g); }
      g.items.push(a);
    });
    var groupHTML = groups.length
      ? groups.map(function (g) { return artifactGroupHTML(g.project, g.items); }).join('')
      : '<div class="art-empty">没有符合条件的产物</div>';

    var pendingInList = list.filter(function (a) { return a.status === '待验收'; });
    var checkedCount = pendingInList.filter(function (a) { return ARTIFACT_CHECKED[a.id]; }).length;
    var allChecked = pendingInList.length > 0 && pendingInList.every(function (a) { return ARTIFACT_CHECKED[a.id]; });

    root.innerHTML =
      '<div class="page-head"><div>' +
        '<h1>产物中心 <span class="pill ' + (pending ? 'warn' : 'ok') + '"><i></i>' + pending + ' 个待验收</span></h1>' +
        '<p class="sub">按项目聚合的产物验收清单 · 批量通过、驳回与发布追溯</p></div>' +
        '<div class="artifact-head-actions"><button class="btn" data-artifact-import>导入产物</button>' +
          '<button class="btn primary" data-artifact-new>新建产物</button></div>' +
      '</div>' +
      '<div class="art-summary">' +
        '<div><span>待验收</span><b class="warn">' + pending + '</b></div>' +
        '<div><span>已验收</span><b class="ok">' + accepted + '</b></div>' +
        '<div><span>已驳回</span><b class="bad">' + rejected + '</b></div>' +
        '<div><span>生成中 / 失败</span><b class="info">' + generating + '</b></div>' +
      '</div>' +
      '<div class="artifact-toolbar">' +
        '<div class="art-type-tabs" role="tablist" aria-label="产物类型">' + typeTabs + '</div>' +
        '<div class="art-filters">' +
          '<input id="artifact-search" class="input" type="search" placeholder="搜索产物 / 项目 / 负责人" aria-label="搜索产物">' +
          '<select id="artifact-project" class="select" aria-label="项目筛选">' + projectOpts + '</select>' +
          '<select id="artifact-status" class="select" aria-label="状态筛选">' + statusOpts + '</select>' +
          '<label class="art-toggle"><input type="checkbox" id="artifact-pending-only"' + (ARTIFACT_PENDING_ONLY ? ' checked' : '') + '> 仅看待验收</label>' +
          '<button class="btn sm" data-artifact-reset>重置</button>' +
          '<span class="hint">共 ' + list.length + ' 个</span>' +
        '</div>' +
      '</div>' +
      '<div class="card art-checklist-card">' +
        '<div class="card-head"><h3>验收清单</h3><span class="hint">待验收 ' + pendingInList.length + ' / 共 ' + list.length + ' 个</span></div>' +
        '<div class="art-batchbar">' +
          '<label><input type="checkbox" id="artifact-check-all"' + (allChecked ? ' checked' : '') + (pendingInList.length ? '' : ' disabled') + '> 全选当前待验收</label>' +
          '<span>已选 ' + checkedCount + ' 项</span>' +
          '<button class="btn sm primary" data-artifact-batch-accept' + (checkedCount ? '' : ' disabled') + '>批量通过</button>' +
          '<button class="btn sm" data-artifact-clear-checks' + (checkedCount ? '' : ' disabled') + '>清空选择</button>' +
          '<span class="hint">仅待验收产物可勾选</span>' +
        '</div>' +
        '<div class="artifact-checklist">' + groupHTML + '</div>' +
      '</div>';

    if (activeId === 'artifact-search') {
      var input = document.getElementById('artifact-search');
      if (input) {
        input.focus();
        try { input.setSelectionRange(caret, caret); } catch (err) { /* ignore */ }
      }
    }
  }

  function openArtifactDetail(id) {
    var a = artifactFind(id);
    var modal = document.getElementById('artifact-detail-modal');
    if (!a || !modal) return;
    ARTIFACT_DETAIL_ID = id;
    ARTIFACT_SELECTED = id;
    var ctx = artifactContext(a);
    var meta = ARTIFACT_TYPE_META[a.type] || { label: '—' };
    var title = document.getElementById('artifact-detail-title');
    var sub = document.getElementById('artifact-detail-sub');
    var body = document.getElementById('artifact-detail-body');
    var actions = document.getElementById('artifact-detail-actions');
    if (title) title.textContent = a.name;
    if (sub) sub.textContent = a.project + ' · ' + a.version + ' · ' + a.id;
    if (body) {
      body.innerHTML = '<div class="art-detail-grid">' +
        '<div><span>类型</span><b>' + meta.label + ' · ' + a.version + '</b></div>' +
        '<div><span>负责人</span><b>' + a.owner + '</b></div>' +
        '<div><span>验收人</span><b>' + ctx.reviewer + '</b></div>' +
        '<div><span>状态</span><b>' + a.status + '</b></div>' +
        '<div><span>关联需求</span><b>' + ctx.req + '</b></div>' +
        '<div><span>关联发布</span><b>' + ctx.release + '</b></div>' +
        '<div><span>更新时间</span><b>' + a.updated + '</b></div>' +
        '<div><span>项目</span><b>' + a.project + '</b></div>' +
        '</div>' +
        '<div class="art-detail-desc">' + a.desc + '</div>' +
        (a.rejectReason ? '<div class="art-detail-bad">驳回原因：' + a.rejectReason + '</div>' : '') +
        (a.failReason ? '<div class="art-detail-bad">生成失败：' + a.failReason + '</div>' : '') +
        '<div class="art-detail-hint">验收通过后，产物会关联到对应发布记录，作为上线依据。</div>';
    }
    if (actions) {
      var buttons = '<button class="btn" data-artifact-detail-close>关闭</button>';
      if (a.status === '待验收') {
        buttons = '<button class="btn" data-artifact-detail-close>关闭</button>' +
          '<button class="btn sm" data-artifact-reject="' + a.id + '">驳回</button>' +
          '<button class="btn sm primary" data-artifact-accept="' + a.id + '">验收通过</button>';
      }
      actions.innerHTML = buttons;
    }
    modal.hidden = false;
    syncBodyScroll();
  }

  function closeArtifactDetail() {
    var modal = document.getElementById('artifact-detail-modal');
    if (modal) modal.hidden = true;
    ARTIFACT_DETAIL_ID = null;
    syncBodyScroll();
  }

  function artifactBatchAccept() {
    var count = 0;
    ARTIFACTS.forEach(function (a) {
      if (ARTIFACT_CHECKED[a.id] && a.status === '待验收') {
        a.status = '已验收';
        a.updated = '刚刚';
        count++;
      }
    });
    ARTIFACT_CHECKED = {};
    renderArtifacts();
    showToast(count ? '已批量通过 ' + count + ' 个产物' : '请先勾选待验收产物');
  }

  function artifactAccept(id) {
    var a = artifactFind(id);
    if (!a) return;
    closeArtifactDetail();
    delete ARTIFACT_CHECKED[id];
    a.status = '已验收';
    a.updated = '刚刚';
    renderArtifacts();
    showToast(a.name + ' 已验收通过');
  }

  function artifactRetry(id) {
    var a = artifactFind(id);
    if (!a) return;
    a.status = '生成中';
    a.progress = 12;
    a.failReason = '';
    a.updated = '刚刚';
    renderArtifacts();
    showToast('已重新加入生成队列');
  }

  function artifactAdvance(id) {
    var a = artifactFind(id);
    if (!a || a.status !== '生成中') return;
    a.progress = Math.min(100, (a.progress || 0) + 18);
    if (a.progress >= 100) {
      a.status = '待验收';
      a.updated = '刚刚';
      showToast('生成完成，等待验收');
    } else {
      showToast('生成进度 ' + a.progress + '%');
    }
    renderArtifacts();
  }

  function artifactResubmit(id) {
    var a = artifactFind(id);
    if (!a) return;
    a.status = '待验收';
    a.rejectReason = '';
    a.updated = '刚刚';
    renderArtifacts();
    showToast(a.name + ' 已重新提交验收');
  }

  function openArtifactReject(id) {
    var a = artifactFind(id);
    var modal = document.getElementById('artifact-reject-modal');
    if (!a || !modal) return;
    closeArtifactDetail();
    ARTIFACT_REJECT_ID = id;
    var sub = document.getElementById('artifact-reject-sub');
    if (sub) sub.textContent = a.name + ' · ' + a.version + ' · ' + a.project;
    var reason = document.getElementById('artifact-reject-reason');
    if (reason) reason.value = '';
    modal.hidden = false;
    syncBodyScroll();
    if (reason) reason.focus();
  }

  function closeArtifactReject() {
    var modal = document.getElementById('artifact-reject-modal');
    if (modal) modal.hidden = true;
    ARTIFACT_REJECT_ID = null;
    syncBodyScroll();
  }

  function confirmArtifactReject() {
    var a = artifactFind(ARTIFACT_REJECT_ID);
    var reasonEl = document.getElementById('artifact-reject-reason');
    var reason = reasonEl ? reasonEl.value.trim() : '';
    if (!a) return;
    if (!reason) {
      showToast('请填写驳回原因');
      if (reasonEl) reasonEl.focus();
      return;
    }
    a.status = '已驳回';
    a.rejectReason = reason;
    a.updated = '刚刚';
    delete ARTIFACT_CHECKED[a.id];
    closeArtifactReject();
    renderArtifacts();
    showToast(a.name + ' 已驳回');
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    if (e.target.closest('[data-artifact-modal-close]')) { closeArtifactReject(); return; }
    if (e.target.closest('[data-artifact-detail-close]')) { closeArtifactDetail(); return; }
    if (e.target.closest('#artifact-reject-confirm')) { confirmArtifactReject(); return; }
    if (e.target.closest('[data-artifact-batch-accept]')) { artifactBatchAccept(); return; }
    if (e.target.closest('[data-artifact-clear-checks]')) { ARTIFACT_CHECKED = {}; renderArtifacts(); return; }
    var typeBtn = e.target.closest('[data-artifact-type]');
    if (typeBtn) { ARTIFACT_TYPE = typeBtn.dataset.artifactType; ARTIFACT_CHECKED = {}; renderArtifacts(); return; }
    var detailBtn = e.target.closest('[data-artifact-detail]');
    if (detailBtn) { openArtifactDetail(detailBtn.dataset.artifactDetail); return; }
    var acceptBtn = e.target.closest('[data-artifact-accept]');
    if (acceptBtn) { artifactAccept(acceptBtn.dataset.artifactAccept); return; }
    var rejectBtn = e.target.closest('[data-artifact-reject]');
    if (rejectBtn) { openArtifactReject(rejectBtn.dataset.artifactReject); return; }
    var retryBtn = e.target.closest('[data-artifact-retry]');
    if (retryBtn) { artifactRetry(retryBtn.dataset.artifactRetry); return; }
    var progressBtn = e.target.closest('[data-artifact-progress]');
    if (progressBtn) { artifactAdvance(progressBtn.dataset.artifactProgress); return; }
    var resubmitBtn = e.target.closest('[data-artifact-resubmit]');
    if (resubmitBtn) { artifactResubmit(resubmitBtn.dataset.artifactResubmit); return; }
    var downloadBtn = e.target.closest('[data-artifact-download]');
    if (downloadBtn) {
      var a = artifactFind(downloadBtn.dataset.artifactDownload);
      showToast((a ? a.name : '产物') + ' 下载已开始（mock）');
      return;
    }
    var resetBtn = e.target.closest('[data-artifact-reset]');
    if (resetBtn) {
      ARTIFACT_TYPE = 'all'; ARTIFACT_PROJECT = ''; ARTIFACT_STATUS = ''; ARTIFACT_QUERY = ''; ARTIFACT_PENDING_ONLY = false; ARTIFACT_CHECKED = {};
      renderArtifacts();
      return;
    }
    if (e.target.closest('[data-artifact-import],[data-artifact-new]')) {
      showToast('低保真原型：产物导入将在后续展开');
      return;
    }
  });

  document.addEventListener('input', function (e) {
    if (!e.target || e.target.id !== 'artifact-search' || e.isComposing) return;
    ARTIFACT_QUERY = e.target.value;
    ARTIFACT_CHECKED = {};
    clearTimeout(artifactSearchTimer);
    artifactSearchTimer = setTimeout(renderArtifacts, 180);
  });

  document.addEventListener('change', function (e) {
    if (!e.target) return;
    if (e.target.id === 'artifact-project') {
      ARTIFACT_PROJECT = e.target.value;
      ARTIFACT_CHECKED = {};
      renderArtifacts();
    } else if (e.target.id === 'artifact-status') {
      ARTIFACT_STATUS = e.target.value;
      ARTIFACT_CHECKED = {};
      renderArtifacts();
    } else if (e.target.id === 'artifact-pending-only') {
      ARTIFACT_PENDING_ONLY = e.target.checked;
      ARTIFACT_CHECKED = {};
      renderArtifacts();
    } else if (e.target.id === 'artifact-check-all') {
      var pendingList = artifactFiltered(true).filter(function (a) { return a.status === '待验收'; });
      if (e.target.checked) {
        pendingList.forEach(function (a) { ARTIFACT_CHECKED[a.id] = true; });
      } else {
        ARTIFACT_CHECKED = {};
      }
      renderArtifacts();
    } else if (e.target.hasAttribute && e.target.hasAttribute('data-artifact-check')) {
      var cid = e.target.getAttribute('data-artifact-check');
      if (e.target.checked) ARTIFACT_CHECKED[cid] = true;
      else delete ARTIFACT_CHECKED[cid];
      renderArtifacts();
    }
  });

  // ===== 智能体中心：列表 / 配置 / 工具授权 / 运行日志 =====
  var AGENT_SELECTED = 'AG-01';
  var AGENT_TAB = 'overview';
  var AGENT_QUERY = '';
  var AGENT_STATUS_FILTER = '';
  var AGENT_ROLE_FILTER = '';
  var AGENT_LOG_FILTER = '';
  var AGENT_TEST_ID = null;
  var agentSearchTimer = null;

  var AGENT_STATUS_META = {
    '在线': { cls: 'ok', dot: 'online' },
    '忙碌': { cls: 'warn', dot: 'busy' },
    '离线': { cls: '', dot: 'offline' }
  };
  var AGENT_TOOL_DEFS = [
    { key: 'repo', name: '代码仓库', desc: '读取与提交代码', scope: '读写' },
    { key: 'test', name: '测试环境', desc: '执行测试并查看报告', scope: '读写' },
    { key: 'release', name: '发布平台', desc: '部署与回滚', scope: '需审批' },
    { key: 'kb', name: '知识库', desc: '检索项目文档与规范', scope: '只读' },
    { key: 'logs', name: '日志平台', desc: '查询运行日志与告警', scope: '只读' },
    { key: 'ticket', name: '工单系统', desc: '创建与更新 Bug / 任务', scope: '读写' }
  ];
  var AGENT_SKILL_SETS = {
    requirement: ['需求澄清', '验收标准生成', '原型标注', '用户故事拆解'],
    architecture: ['方案设计', '技术选型', '依赖分析', '风险评估'],
    frontend: ['页面生成', '组件设计', '接口联调', '响应式适配'],
    backend: ['接口实现', '数据建模', '事务与幂等', '性能优化'],
    test: ['用例生成', '自动化测试', '失败复现', '回归验证'],
    review: ['Diff 审查', '规范检查', '安全扫描', '修复建议'],
    security: ['权限审计', '敏感信息扫描', '依赖漏洞', '合规检查'],
    doc: ['文档生成', '变更说明', '发布手册', 'API 文档'],
    data: ['数据建模', 'ETL 编排', '指标口径', '数据校验'],
    ops: ['环境部署', '健康检查', '回滚执行', '监控告警'],
    design: ['界面方案', '组件规范', '交互状态', '视觉走查'],
    knowledge: ['知识检索', '文档索引', '问答生成', '引用校验'],
    efficiency: ['成本分析', '模型路由', 'Token 优化', '容量规划']
  };
  var AGENT_TOOL_PRESETS = {
    requirement: ['kb', 'ticket'],
    architecture: ['repo', 'kb', 'logs'],
    frontend: ['repo', 'test', 'kb'],
    backend: ['repo', 'test', 'logs'],
    test: ['test', 'logs', 'ticket'],
    review: ['repo', 'test'],
    security: ['repo', 'logs', 'ticket'],
    doc: ['kb'],
    data: ['repo', 'test', 'logs'],
    ops: ['release', 'logs', 'ticket', 'test'],
    design: ['kb'],
    knowledge: ['kb'],
    efficiency: ['logs', 'release']
  };
  var AGENT_SEED = [
    ['需求分析师 Agent', 'RA', '需求分析', 'requirement', '企业级 CRM 重构', '张明', '在线', 'Claude Sonnet 5.5', '0.3', '把模糊需求澄清为可验收的用户故事与原型标注。', '先复述目标与边界，再列出待澄清问题。'],
    ['架构师 Agent', 'ARCH', '架构设计', 'architecture', '企业级 CRM 重构', '张明', '在线', 'Claude Opus 5.5', '0.2', '负责技术方案、模块拆分与依赖风险评估。', '优先给出可落地的取舍，不要堆叠方案。'],
    ['前端工程师 Agent', 'FE', '前端开发', 'frontend', '移动端电商小程序', '陈涛', '忙碌', 'Claude Sonnet 5.5', '0.4', '实现页面、组件与交互状态，联动接口与埋点。', '先确认接口契约，再实现页面与异常态。'],
    ['后端工程师 Agent', 'BE', '后端开发', 'backend', '企业级 CRM 重构', '王磊', '忙碌', 'Claude Sonnet 5.5', '0.3', '实现接口、数据模型与事务一致性。', '幂等、权限与异常处理必须显式覆盖。'],
    ['测试工程师 Agent', 'QA', '测试', 'test', '企业级 CRM 重构', '李娜', '在线', 'Claude Sonnet 5.5', '0.3', '生成用例、执行回归并复现失败场景。', '失败用例必须给出最小复现路径与影响范围。'],
    ['代码审查员 Agent', 'CR', '代码审查', 'review', '企业级 CRM 重构', '张明', '在线', 'Claude Opus 5.5', '0.2', '检查 Diff、规范、安全与可维护性。', '只提出可执行的修改建议，并标注优先级。'],
    ['安全审计 Agent', 'SEC', '安全审计', 'security', '智能客服工单系统', '王磊', '在线', 'Claude Opus 5.5', '0.2', '扫描权限、敏感信息与依赖漏洞。', '涉及权限与敏感数据时必须给出风险等级。'],
    ['文档生成 Agent', 'DOC', '文档', 'doc', '企业级 CRM 重构', '周敏', '在线', 'Claude Haiku 5.5', '0.4', '生成接口文档、部署手册与变更说明。', '文档需与当前版本和代码保持一致。'],
    ['数据工程师 Agent', 'DATA', '数据', 'data', '数据中台报表', '赵磊', '在线', 'Claude Sonnet 5.5', '0.3', '负责数据模型、ETL 编排与指标口径。', '任何指标口径变更都要给出对比样例。'],
    ['运维发布 Agent', 'OPS', '运维发布', 'ops', '企业级 CRM 重构', '王磊', '忙碌', 'Claude Opus 5.5', '0.2', '执行环境部署、健康检查与回滚。', '发布前必须确认审批、回滚点与窗口期。'],
    ['UI 设计师 Agent', 'UI', '设计', 'design', '移动端电商小程序', '李娜', '在线', 'Claude Sonnet 5.5', '0.5', '输出界面方案、组件规范与交互状态。', '优先复用现有组件，标注响应式与空状态。'],
    ['接口联调 Agent', 'API', '接口联调', 'backend', '企业级 CRM 重构', '陈涛', '在线', 'Claude Sonnet 5.5', '0.3', '对齐前后端接口契约与联调问题。', '先冻结字段，再处理错误码与兼容。'],
    ['性能优化 Agent', 'PERF', '性能优化', 'backend', '企业级 CRM 重构', '王磊', '在线', 'Claude Opus 5.5', '0.2', '定位慢查询、渲染瓶颈与资源浪费。', '给出基线、优化项与可验证的收益。'],
    ['缺陷复现 Agent', 'BUG', '缺陷复现', 'test', '智能客服工单系统', '李娜', '在线', 'Claude Sonnet 5.5', '0.3', '复现缺陷、补充现场信息与影响范围。', '必须提供步骤、环境与期望 / 实际结果。'],
    ['权限审计 Agent', 'ACL', '权限审计', 'security', '企业级 CRM 重构', '王磊', '在线', 'Claude Opus 5.5', '0.2', '检查角色授权、字段隔离与越权风险。', '按角色矩阵逐项核对，输出风险清单。'],
    ['日志分析 Agent', 'LOG', '日志分析', 'ops', '企业级 CRM 重构', '赵磊', '在线', 'Claude Haiku 5.5', '0.4', '聚合错误日志、定位异常链路。', '优先给出时间线与高频错误码。'],
    ['数据迁移 Agent', 'MIG', '数据迁移', 'data', '数据中台报表', '赵磊', '在线', 'Claude Sonnet 5.5', '0.2', '设计迁移脚本、校验与回滚方案。', '先做抽样校验，再执行全量迁移。'],
    ['质量门禁 Agent', 'GATE', '质量门禁', 'test', '企业级 CRM 重构', '李娜', '离线', 'Claude Sonnet 5.5', '0.2', '检查覆盖率、通过率与缺陷阈值。', '门禁未通过时给出阻塞项与建议。'],
    ['发布审批 Agent', 'REL', '发布审批', 'ops', '企业级 CRM 重构', '张明', '在线', 'Claude Opus 5.5', '0.2', '汇总发布内容、风险与回滚点。', '生产发布必须给出审批结论与依据。'],
    ['知识检索 Agent', 'KB', '知识检索', 'knowledge', '全部项目', '周敏', '在线', 'Claude Haiku 5.5', '0.4', '检索项目文档、规范与历史决策。', '回答必须附带来源文档与更新时间。'],
    ['监控告警 Agent', 'MON', '监控告警', 'ops', '企业级 CRM 重构', '赵磊', '在线', 'Claude Haiku 5.5', '0.3', '聚合环境指标、活跃告警与最近事件。', '按影响面与严重度排序，避免噪音。'],
    ['成本优化 Agent', 'COST', '成本优化', 'efficiency', '全部项目', '张明', '在线', 'Claude Sonnet 5.5', '0.3', '分析 Token 成本、模型路由与容量。', '给出可量化的节省空间与风险。']
  ];

  function agentStatusPill(status) {
    var meta = AGENT_STATUS_META[status] || { cls: '' };
    return '<span class="pill ' + meta.cls + '"><i></i>' + status + '</span>';
  }
  function agentFind(id) {
    for (var i = 0; i < AGENTS.length; i++) if (AGENTS[i].id === id) return AGENTS[i];
    return null;
  }
  function buildAgentRuns(seed, i) {
    var tasks = [
      ['处理需求 R-' + (101 + i % 20)],
      ['执行流水线 RUN-31' + (80 + i)],
      ['生成产物 ART-30' + (1 + i % 8)],
      ['审查 PR #22' + (i % 9)],
      ['巡检环境 ' + (i % 3 === 0 ? 'prod' : 'test')]
    ];
    var times = ['今天 10:24', '今天 09:46', '昨天 18:12', '昨天 14:30', '12/07'];
    var results = ['成功', '成功', '成功', '失败', '待审核'];
    return tasks.map(function (t, j) {
      var result = results[(i + j) % results.length];
      return {
        id: 'RUN-' + (4000 + i * 10 + j),
        task: t[0],
        project: j % 2 === 0 ? seed[4] : '企业级 CRM 重构',
        time: times[j],
        duration: (40 + j * 25 + i * 3) + 's',
        result: result,
        tokens: (0.8 + j * 0.4).toFixed(1) + 'k',
        note: result === '失败' ? '依赖未就绪，已记录失败原因' : '—'
      };
    });
  }

  var AGENTS = AGENT_SEED.map(function (seed, i) {
    var skills = (AGENT_SKILL_SETS[seed[3]] || ['任务执行']).map(function (name, si) {
      return { name: name, enabled: true, level: si === 0 ? '专家' : '熟练' };
    });
    var enabledTools = AGENT_TOOL_PRESETS[seed[3]] || ['kb'];
    var tools = AGENT_TOOL_DEFS.map(function (t) {
      return { key: t.key, name: t.name, desc: t.desc, scope: t.scope, enabled: enabledTools.indexOf(t.key) > -1 };
    });
    return {
      id: 'AG-' + (i + 1 < 10 ? '0' : '') + (i + 1),
      name: seed[0], code: seed[1], role: seed[2], roleKey: seed[3],
      project: seed[4], supervisor: seed[5], status: seed[6],
      model: seed[7], temp: seed[8], desc: seed[9],
      prompt: seed[10] + ' 输出需包含结论、依据与下一步建议；涉及发布、权限或敏感数据时先请求人工确认。',
      concurrency: 2 + (i % 5), retry: i % 2 === 0 ? '1 次' : '2 次',
      metrics: {
        tasks: 38 + (i * 7) % 160,
        today: 4 + (i * 3) % 18,
        success: 88 + (i * 3) % 11,
        avg: (1.4 + (i % 6) * 0.8).toFixed(1) + ' min',
        tokens: (2.6 + (i % 8) * 1.1).toFixed(1) + ' 万',
        health: 92 + i % 8
      },
      lastActive: ['2 分钟前', '8 分钟前', '15 分钟前', '1 小时前', '昨天'][i % 5],
      skills: skills,
      tools: tools,
      runs: buildAgentRuns(seed, i)
    };
  });

  function agentFiltered() {
    var q = AGENT_QUERY.trim().toLowerCase();
    return AGENTS.filter(function (a) {
      if (AGENT_STATUS_FILTER && a.status !== AGENT_STATUS_FILTER) return false;
      if (AGENT_ROLE_FILTER && a.roleKey !== AGENT_ROLE_FILTER) return false;
      if (!q) return true;
      return (a.name + ' ' + a.role + ' ' + a.project + ' ' + a.model).toLowerCase().indexOf(q) > -1;
    });
  }

  function agentListItem(a) {
    var meta = AGENT_STATUS_META[a.status] || { dot: '' };
    return '<button class="agent-item' + (a.id === AGENT_SELECTED ? ' active' : '') + '" data-agent-id="' + a.id + '">' +
      '<span class="agent-avatar-lg">' + a.code + '</span>' +
      '<span class="agent-item-main"><b>' + a.name + '</b><em>' + a.role + ' · ' + a.project + '</em></span>' +
      '<span class="agent-item-side"><span class="agent-status-dot ' + meta.dot + '"></span><em>今日 ' + a.metrics.today + '</em></span></button>';
  }

  function agentLogRowsHTML(a) {
    var runs = a.runs.filter(function (r) { return !AGENT_LOG_FILTER || r.result === AGENT_LOG_FILTER; });
    if (!runs.length) return '<div class="agent-empty">当前筛选下暂无运行记录</div>';
    return '<div class="table-wrap"><table class="agent-log-table"><thead><tr>' +
      '<th>时间</th><th>任务</th><th>项目</th><th>结果</th><th>耗时</th><th>Token</th><th>备注</th>' +
      '</tr></thead><tbody>' + runs.map(function (r) {
        var cls = r.result === '成功' ? 'ok' : r.result === '失败' ? 'bad' : 'warn';
        return '<tr><td>' + r.time + '</td><td><b>' + r.task + '</b></td><td>' + r.project + '</td>' +
          '<td><span class="pill ' + cls + '"><i></i>' + r.result + '</span></td>' +
          '<td>' + r.duration + '</td><td>' + r.tokens + '</td><td>' + r.note + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function agentOverviewHTML(a) {
    return '<div class="agent-metrics">' +
      '<div><span>完成任务</span><b>' + a.metrics.tasks + '</b></div>' +
      '<div><span>成功率</span><b>' + a.metrics.success + '%</b></div>' +
      '<div><span>平均耗时</span><b>' + a.metrics.avg + '</b></div>' +
      '<div><span>Token 成本</span><b>' + a.metrics.tokens + '</b></div>' +
      '</div>' +
      '<div class="agent-info-grid">' +
        '<div><span>模型</span><b>' + a.model + '</b></div>' +
        '<div><span>温度</span><b>' + a.temp + '</b></div>' +
        '<div><span>健康分</span><b>' + a.metrics.health + '</b></div>' +
        '<div><span>最近活跃</span><b>' + a.lastActive + '</b></div>' +
        '<div><span>项目</span><b>' + a.project + '</b></div>' +
        '<div><span>负责人</span><b>' + a.supervisor + '</b></div>' +
      '</div>' +
      '<div class="agent-section-head"><b>最近运行</b><button class="link-btn" data-agent-recent-all>查看全部 →</button></div>' +
      '<div class="agent-recent">' + a.runs.slice(0, 3).map(function (r) {
        var cls = r.result === '成功' ? 'ok' : r.result === '失败' ? 'bad' : 'warn';
        return '<div class="agent-recent-row"><span class="pill ' + cls + '"><i></i>' + r.result + '</span>' +
          '<b>' + r.task + '</b><em>' + r.time + ' · ' + r.duration + '</em></div>';
      }).join('') + '</div>';
  }

  function agentConfigHTML(a) {
    var modelOpts = ['Claude Opus 5.5', 'Claude Sonnet 5.5', 'Claude Haiku 5.5'].map(function (m) {
      return '<option' + (m === a.model ? ' selected' : '') + '>' + m + '</option>';
    }).join('');
    var tempOpts = ['0.2', '0.3', '0.4', '0.5', '0.6'].map(function (t) {
      return '<option' + (t === a.temp ? ' selected' : '') + '>' + t + '</option>';
    }).join('');
    return '<div class="agent-form">' +
      '<label>角色定位<input id="agent-field-role" value="' + a.role + '"></label>' +
      '<div class="agent-form-cols">' +
        '<label>模型<select id="agent-field-model">' + modelOpts + '</select></label>' +
        '<label>温度<select id="agent-field-temp">' + tempOpts + '</select></label>' +
        '<label>最大并发<input id="agent-field-concurrency" type="number" min="1" max="8" value="' + a.concurrency + '"></label>' +
        '<label>失败重试<select id="agent-field-retry"><option' + (a.retry === '1 次' ? ' selected' : '') + '>1 次</option><option' + (a.retry === '2 次' ? ' selected' : '') + '>2 次</option><option>3 次</option></select></label>' +
      '</div>' +
      '<label>系统提示词<textarea id="agent-field-prompt" rows="5">' + a.prompt + '</textarea></label>' +
      '<div class="agent-form-note">修改后点击右上角「保存配置」生效；发布、权限与敏感数据工具需人工审批。</div>' +
    '</div>';
  }

  function agentSkillsHTML(a) {
    return '<div class="agent-auth-grid">' +
      '<div class="agent-auth-card"><div class="agent-auth-head"><b>技能</b><span class="hint">' + a.skills.length + ' 项</span></div>' +
        '<div class="agent-check-list">' + a.skills.map(function (s, i) {
          return '<label class="agent-check"><input type="checkbox" data-agent-skill="' + i + '"' + (s.enabled ? ' checked' : '') + '>' +
            '<span>' + s.name + '</span><em>' + s.level + '</em></label>';
        }).join('') + '</div></div>' +
      '<div class="agent-auth-card"><div class="agent-auth-head"><b>工具授权</b><span class="hint">按最小权限开放</span></div>' +
        '<div class="agent-check-list">' + a.tools.map(function (t) {
          return '<label class="agent-check agent-tool"><input type="checkbox" data-agent-tool="' + t.key + '"' + (t.enabled ? ' checked' : '') + '>' +
            '<span>' + t.name + '<em>' + t.desc + '</em></span><i class="agent-scope ' + (t.scope === '需审批' ? 'warn' : '') + '">' + t.scope + '</i></label>';
        }).join('') + '</div></div>' +
    '</div>' +
    '<div class="agent-form-note">技能与工具变更会即时应用到下一次运行；高风险工具建议保持「需审批」。</div>';
  }

  function agentDetailHTML(a) {
    if (!a) return '<div class="agent-empty">选择左侧 Agent 查看详情</div>';
    var tabs = [['overview', '概览'], ['config', '角色与提示词'], ['skills', '技能与工具'], ['logs', '运行日志']].map(function (t) {
      return '<button class="' + (AGENT_TAB === t[0] ? 'active' : '') + '" data-agent-tab="' + t[0] + '">' + t[1] + '</button>';
    }).join('');
    var logToolbar = '<div class="agent-log-toolbar">' +
      '<select id="agent-log-filter" class="select" aria-label="运行结果筛选">' +
        '<option value="">全部结果</option>' +
        ['成功', '失败', '待审核'].map(function (s) {
          return '<option value="' + s + '"' + (s === AGENT_LOG_FILTER ? ' selected' : '') + '>' + s + '</option>';
        }).join('') +
      '</select>' +
      '<span class="hint">共 ' + a.runs.length + ' 条运行记录</span>' +
      '</div>';
    var body = AGENT_TAB === 'config' ? agentConfigHTML(a)
      : AGENT_TAB === 'skills' ? agentSkillsHTML(a)
      : AGENT_TAB === 'logs' ? logToolbar + agentLogRowsHTML(a)
      : agentOverviewHTML(a);
    return '<div class="agent-detail-head">' +
      '<span class="agent-avatar-xl">' + a.code + '</span>' +
      '<div class="agent-title"><h2>' + a.name + ' ' + agentStatusPill(a.status) + '</h2>' +
        '<p>' + a.role + ' · ' + a.project + ' · 负责人 ' + a.supervisor + '</p></div>' +
      '<div class="agent-actions">' +
        '<button class="btn sm" data-agent-toggle>' + (a.status === '离线' ? '启用' : '停用') + '</button>' +
        '<button class="btn sm" data-agent-test>测试运行</button>' +
        '<button class="btn sm primary" data-agent-save>保存配置</button>' +
      '</div></div>' +
      '<div class="agent-tabs">' + tabs + '</div>' +
      '<div class="agent-detail-body">' + body + '</div>';
  }

  function renderAgentsPage(routeId) {
    if (routeId && agentFind(routeId)) AGENT_SELECTED = routeId;
    var root = document.getElementById('agent-page');
    if (!root) return;
    var activeEl = document.activeElement;
    var activeId = activeEl ? activeEl.id : '';
    var caret = activeId === 'agent-search' ? (activeEl.selectionStart || 0) : 0;

    var list = agentFiltered();
    var sel = null;
    list.forEach(function (a) { if (a.id === AGENT_SELECTED) sel = a; });
    if (!sel && list.length) {
      AGENT_SELECTED = list[0].id;
      sel = list[0];
    }

    var online = AGENTS.filter(function (a) { return a.status === '在线'; }).length;
    var busy = AGENTS.filter(function (a) { return a.status === '忙碌'; }).length;
    var offline = AGENTS.filter(function (a) { return a.status === '离线'; }).length;
    var todayTotal = AGENTS.reduce(function (sum, a) { return sum + a.metrics.today; }, 0);
    var avgSuccess = Math.round(AGENTS.reduce(function (sum, a) { return sum + a.metrics.success; }, 0) / AGENTS.length);

    var roles = [];
    AGENTS.forEach(function (a) {
      var exists = roles.some(function (r) { return r.key === a.roleKey; });
      if (!exists) roles.push({ key: a.roleKey, label: a.role });
    });
    var roleOpts = '<option value="">全部角色</option>' + roles.map(function (r) {
      return '<option value="' + r.key + '"' + (r.key === AGENT_ROLE_FILTER ? ' selected' : '') + '>' + r.label + '</option>';
    }).join('');
    var statusOpts = '<option value="">全部状态</option>' + ['在线', '忙碌', '离线'].map(function (s) {
      return '<option value="' + s + '"' + (s === AGENT_STATUS_FILTER ? ' selected' : '') + '>' + s + '</option>';
    }).join('');

    root.innerHTML =
      '<div class="page-head"><div>' +
        '<h1>智能体中心 <span class="pill ' + (online ? 'ok' : 'warn') + '"><i></i>' + online + ' 在线 · ' + busy + ' 忙碌 · ' + offline + ' 离线</span></h1>' +
        '<p class="sub">Agent 列表、角色与提示词、技能与工具授权、运行日志</p></div>' +
        '<div class="agent-head-actions"><button class="btn" data-agent-new>新建 Agent</button></div>' +
      '</div>' +
      '<div class="agent-summary">' +
        '<div><span>在线 Agent</span><b class="ok">' + online + '</b></div>' +
        '<div><span>忙碌</span><b class="warn">' + busy + '</b></div>' +
        '<div><span>今日任务</span><b class="info">' + todayTotal + '</b></div>' +
        '<div><span>平均成功率</span><b>' + avgSuccess + '%</b></div>' +
      '</div>' +
      '<div class="agent-layout">' +
        '<div class="card agent-list-card">' +
          '<div class="agent-list-toolbar">' +
            '<input id="agent-search" class="input" type="search" placeholder="搜索 Agent / 角色 / 项目" aria-label="搜索 Agent">' +
            '<select id="agent-status" class="select" aria-label="状态筛选">' + statusOpts + '</select>' +
            '<select id="agent-role" class="select" aria-label="角色筛选">' + roleOpts + '</select>' +
            '<button class="btn sm" data-agent-reset>重置</button>' +
            '<span class="hint">' + list.length + ' / ' + AGENTS.length + '</span>' +
          '</div>' +
          '<div class="agent-list">' + (list.length ? list.map(agentListItem).join('') : '<div class="agent-empty">没有符合条件的 Agent</div>') + '</div>' +
        '</div>' +
        '<div class="card agent-detail-card">' + agentDetailHTML(sel) + '</div>' +
      '</div>';

    if (activeId === 'agent-search') {
      var input = document.getElementById('agent-search');
      if (input) {
        input.focus();
        try { input.setSelectionRange(caret, caret); } catch (err) { /* ignore */ }
      }
    }
  }

  function agentSaveConfig() {
    var a = agentFind(AGENT_SELECTED);
    if (!a) return;
    var roleEl = document.getElementById('agent-field-role');
    var modelEl = document.getElementById('agent-field-model');
    var tempEl = document.getElementById('agent-field-temp');
    var promptEl = document.getElementById('agent-field-prompt');
    var concurrencyEl = document.getElementById('agent-field-concurrency');
    var retryEl = document.getElementById('agent-field-retry');
    if (roleEl) a.role = roleEl.value.trim() || a.role;
    if (modelEl) a.model = modelEl.value;
    if (tempEl) a.temp = tempEl.value;
    if (promptEl) a.prompt = promptEl.value.trim() || a.prompt;
    if (concurrencyEl) a.concurrency = Math.max(1, Math.min(8, parseInt(concurrencyEl.value, 10) || a.concurrency));
    if (retryEl) a.retry = retryEl.value;
    a.updated = '刚刚';
    renderAgentsPage();
    showToast(a.name + ' 配置已保存');
  }

  function openAgentTest(id) {
    var a = agentFind(id);
    var modal = document.getElementById('agent-test-modal');
    if (!a || !modal) return;
    AGENT_TEST_ID = id;
    var title = document.getElementById('agent-test-title');
    var sub = document.getElementById('agent-test-sub');
    var input = document.getElementById('agent-test-input');
    var project = document.getElementById('agent-test-project');
    if (title) title.textContent = '测试运行 · ' + a.name;
    if (sub) sub.textContent = a.role + ' · ' + a.model + ' · 结果会写入运行日志';
    if (input) input.value = '检查「' + a.project + '」当前最需要关注的质量与交付风险';
    if (project) project.value = a.project === '全部项目' ? '企业级 CRM 重构' : a.project;
    modal.hidden = false;
    syncBodyScroll();
    if (input) input.focus();
  }
  function closeAgentTest() {
    var modal = document.getElementById('agent-test-modal');
    if (modal) modal.hidden = true;
    AGENT_TEST_ID = null;
    syncBodyScroll();
  }
  function confirmAgentTest() {
    var a = agentFind(AGENT_TEST_ID);
    var input = document.getElementById('agent-test-input');
    var project = document.getElementById('agent-test-project');
    if (!a || !input) return;
    var task = input.value.trim() || '测试运行';
    a.runs.unshift({
      id: 'RUN-T' + Date.now(),
      task: task,
      project: project ? project.value : a.project,
      time: '刚刚',
      duration: '1m 12s',
      result: '成功',
      tokens: '1.4k',
      note: '测试运行'
    });
    a.metrics.tasks += 1;
    a.metrics.today += 1;
    a.lastActive = '刚刚';
    closeAgentTest();
    renderAgentsPage();
    showToast('测试运行完成 · 结果已写入运行日志');
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    if (e.target.closest('[data-agent-test-close]')) { closeAgentTest(); return; }
    if (e.target.closest('#agent-test-confirm')) { confirmAgentTest(); return; }
    var item = e.target.closest('[data-agent-id]');
    if (item) {
      AGENT_SELECTED = item.dataset.agentId;
      AGENT_TAB = 'overview';
      renderAgentsPage();
      return;
    }
    var tabBtn = e.target.closest('[data-agent-tab]');
    if (tabBtn) { AGENT_TAB = tabBtn.dataset.agentTab; renderAgentsPage(); return; }
    if (e.target.closest('[data-agent-recent-all]')) { AGENT_TAB = 'logs'; renderAgentsPage(); return; }
    if (e.target.closest('[data-agent-toggle]')) {
      var a = agentFind(AGENT_SELECTED);
      if (a) {
        a.status = a.status === '离线' ? '在线' : '离线';
        a.lastActive = '刚刚';
        renderAgentsPage();
        showToast(a.name + ' 已' + (a.status === '离线' ? '停用' : '启用'));
      }
      return;
    }
    if (e.target.closest('[data-agent-test]')) { openAgentTest(AGENT_SELECTED); return; }
    if (e.target.closest('[data-agent-save]')) { agentSaveConfig(); return; }
    if (e.target.closest('[data-agent-reset]')) {
      AGENT_QUERY = ''; AGENT_STATUS_FILTER = ''; AGENT_ROLE_FILTER = '';
      renderAgentsPage();
      return;
    }
    if (e.target.closest('[data-agent-new]')) {
      showToast('低保真原型：新建 Agent 将在后续展开');
      return;
    }
  });

  document.addEventListener('input', function (e) {
    if (!e.target || e.target.id !== 'agent-search' || e.isComposing) return;
    AGENT_QUERY = e.target.value;
    clearTimeout(agentSearchTimer);
    agentSearchTimer = setTimeout(renderAgentsPage, 180);
  });

  document.addEventListener('change', function (e) {
    if (!e.target) return;
    if (e.target.id === 'agent-status') { AGENT_STATUS_FILTER = e.target.value; renderAgentsPage(); }
    else if (e.target.id === 'agent-role') { AGENT_ROLE_FILTER = e.target.value; renderAgentsPage(); }
    else if (e.target.id === 'agent-log-filter') { AGENT_LOG_FILTER = e.target.value; renderAgentsPage(); }
    else if (e.target.hasAttribute('data-agent-skill')) {
      var a = agentFind(AGENT_SELECTED);
      if (a) { var si = parseInt(e.target.getAttribute('data-agent-skill'), 10); if (a.skills[si]) a.skills[si].enabled = e.target.checked; }
    } else if (e.target.hasAttribute('data-agent-tool')) {
      var at = agentFind(AGENT_SELECTED);
      if (at) {
        var key = e.target.getAttribute('data-agent-tool');
        at.tools.forEach(function (t) { if (t.key === key) t.enabled = e.target.checked; });
      }
    }
  });

  // ===== 平台沙盒与共享会话 =====
  var SBX_SELECTED = 'SBX-01';
  var SBX_TAB = 'overview';
  var SBX_QUERY = '';
  var SBX_STATUS_FILTER = '';
  var SBX_ENV_FILTER = '';
  var SBX_SESSION_ID = null;
  var SBX_CONFIRM_ID = null;
  var sbxSearchTimer = null;
  var SBX_CURRENT_USER = '张明';

  var SBX_ENV_META = {
    claude: { label: 'Claude Code', code: 'CC', cls: 'claude' },
    codex: { label: 'Codex', code: 'CX', cls: 'codex' },
    gemini: { label: 'Gemini CLI', code: 'GM', cls: 'gemini' },
    custom: { label: '自建容器', code: 'DK', cls: 'custom' }
  };
  var SBX_STATUS_META = {
    '运行中': { cls: 'ok' },
    '已暂停': { cls: 'warn' },
    '创建中': { cls: 'info' },
    '已停止': { cls: '' }
  };
  var SBX_PERMISSIONS = ['旁观', '可加入', '可执行', '管理'];
  var SBX_MEMBER_POOL = ['张明', '李娜', '陈涛', '周敏', '王磊', '赵磊'];

  function sbxSeedLogs(envLabel, title, ended) {
    var logs = [
      { type: 'system', who: '系统', time: '10:24', text: '会话已创建，项目成员自动可见' },
      { type: 'user', who: '张明', time: '10:25', text: '开始排查：' + title + '。' },
      { type: 'env', who: envLabel, time: '10:25', text: '已加载沙盒上下文与最近一次运行日志，正在定位问题。' },
      { type: 'user', who: '李娜', time: '10:27', text: '我补充一条复现样例，稍后一起看。' }
    ];
    if (ended) logs.push({ type: 'system', who: '系统', time: '11:02', text: '会话已结束，快照已保存' });
    return logs;
  }

  var SBX_SANDBOXES = [
    {
      id: 'SBX-01', name: 'CRM · Claude Code 沙盒', env: 'claude', project: '企业级 CRM 重构',
      status: '运行中', owner: '张明', image: 'claude-code:1.2',
      cpu: 38, mem: 54, uptime: '3h 12m', autoStop: '30 分钟', quota: 62, createdAt: '今天 08:40',
      members: [
        { name: '张明', permission: '管理', online: true, tokens: '12.4 万', active: '2 分钟前' },
        { name: '李娜', permission: '可执行', online: true, tokens: '8.2 万', active: '8 分钟前' },
        { name: '王磊', permission: '可加入', online: true, tokens: '5.6 万', active: '15 分钟前' },
        { name: '陈涛', permission: '可加入', online: false, tokens: '2.1 万', active: '昨天' }
      ]
    },
    {
      id: 'SBX-02', name: 'CRM · Codex 沙盒', env: 'codex', project: '企业级 CRM 重构',
      status: '运行中', owner: '王磊', image: 'codex:latest',
      cpu: 45, mem: 61, uptime: '1h 48m', autoStop: '60 分钟', quota: 47, createdAt: '今天 09:12',
      members: [
        { name: '王磊', permission: '管理', online: true, tokens: '9.8 万', active: '5 分钟前' },
        { name: '周敏', permission: '可执行', online: true, tokens: '4.2 万', active: '12 分钟前' },
        { name: '赵磊', permission: '可加入', online: true, tokens: '3.1 万', active: '1 小时前' }
      ]
    },
    {
      id: 'SBX-03', name: '客服 · Gemini CLI 沙盒', env: 'gemini', project: '智能客服工单系统',
      status: '已暂停', owner: '李娜', image: 'gemini-cli:latest',
      cpu: 0, mem: 0, uptime: '—', autoStop: '30 分钟', quota: 34, createdAt: '昨天 16:20',
      members: [
        { name: '李娜', permission: '管理', online: true, tokens: '6.4 万', active: '20 分钟前' },
        { name: '赵磊', permission: '可加入', online: true, tokens: '2.8 万', active: '2 小时前' }
      ]
    },
    {
      id: 'SBX-04', name: '电商 · 自建容器沙盒', env: 'custom', project: '移动端电商小程序',
      status: '运行中', owner: '陈涛', image: 'team/web-sandbox:2026.12',
      cpu: 52, mem: 67, uptime: '6h 04m', autoStop: '120 分钟', quota: 71, createdAt: '今天 06:30',
      members: [
        { name: '陈涛', permission: '管理', online: true, tokens: '14.2 万', active: '3 分钟前' },
        { name: '张明', permission: '可执行', online: true, tokens: '4.6 万', active: '1 小时前' },
        { name: '李娜', permission: '可加入', online: true, tokens: '3.9 万', active: '昨天' }
      ]
    },
    {
      id: 'SBX-05', name: '数据中台 · Claude Code 沙盒', env: 'claude', project: '数据中台报表',
      status: '创建中', owner: '赵磊', image: 'claude-code:1.2',
      cpu: 0, mem: 0, uptime: '启动中', autoStop: '60 分钟', quota: 0, createdAt: '刚刚',
      members: [
        { name: '赵磊', permission: '管理', online: true, tokens: '0', active: '刚刚' },
        { name: '周敏', permission: '可加入', online: false, tokens: '0', active: '—' }
      ]
    },
    {
      id: 'SBX-06', name: 'OA · Codex 沙盒', env: 'codex', project: '内部 OA 审批流',
      status: '已停止', owner: '周敏', image: 'codex:latest',
      cpu: 0, mem: 0, uptime: '—', autoStop: '30 分钟', quota: 18, createdAt: '12/07 14:10',
      members: [
        { name: '周敏', permission: '管理', online: true, tokens: '3.4 万', active: '昨天' },
        { name: '王磊', permission: '可执行', online: true, tokens: '1.8 万', active: '昨天' }
      ]
    }
  ];

  var SBX_SESSIONS = [
    {
      id: 'SES-101', sandboxId: 'SBX-01', title: '客户导入字段映射排查', owner: '张明',
      participants: ['张明', '李娜', '王磊'], status: '进行中', started: '今天 10:24', duration: '', unread: 3,
      logs: sbxSeedLogs('Claude Code', '客户导入字段映射排查', false)
    },
    {
      id: 'SES-102', sandboxId: 'SBX-01', title: '合同提醒回归测试', owner: '李娜',
      participants: ['李娜', '陈涛'], status: '进行中', started: '今天 09:58', duration: '', unread: 1,
      logs: sbxSeedLogs('Claude Code', '合同提醒回归测试', false)
    },
    {
      id: 'SES-103', sandboxId: 'SBX-02', title: '权限隔离联调', owner: '王磊',
      participants: ['王磊', '周敏'], status: '进行中', started: '今天 10:05', duration: '', unread: 0,
      logs: sbxSeedLogs('Codex', '权限隔离联调', false)
    },
    {
      id: 'SES-104', sandboxId: 'SBX-03', title: '客服 SLA 计时排查', owner: '李娜',
      participants: ['李娜', '赵磊'], status: '已结束', started: '昨天 16:40', duration: '42 min', unread: 0,
      logs: sbxSeedLogs('Gemini CLI', '客服 SLA 计时排查', true)
    },
    {
      id: 'SES-105', sandboxId: 'SBX-04', title: '购物车性能复现', owner: '陈涛',
      participants: ['陈涛', '张明'], status: '进行中', started: '今天 11:10', duration: '', unread: 2,
      logs: sbxSeedLogs('自建容器', '购物车性能复现', false)
    },
    {
      id: 'SES-106', sandboxId: 'SBX-06', title: '报表口径校验', owner: '周敏',
      participants: ['周敏', '王磊'], status: '已结束', started: '12/07 09:20', duration: '1h 20m', unread: 0,
      logs: sbxSeedLogs('Codex', '报表口径校验', true)
    }
  ];
  var SBX_USAGE_TREND = [['12/03', 42], ['12/04', 51], ['12/05', 47], ['12/06', 63], ['12/07', 58], ['12/08', 72], ['今天', 68]];

  var SBX_AGENTS = [
    { id: 'AGT-101', sandboxId: 'SBX-01', name: 'CRM 导入 Agent', platform: 'claude', status: '运行中', owner: '张明', image: 'claude-code:1.2' },
    { id: 'AGT-102', sandboxId: 'SBX-01', name: '合同回归 Agent', platform: 'codex', status: '运行中', owner: '李娜', image: 'codex:latest' },
    { id: 'AGT-103', sandboxId: 'SBX-02', name: '权限联调 Agent', platform: 'codex', status: '运行中', owner: '王磊', image: 'codex:latest' },
    { id: 'AGT-104', sandboxId: 'SBX-02', name: '接口契约 Agent', platform: 'claude', status: '已暂停', owner: '周敏', image: 'claude-code:1.2' },
    { id: 'AGT-105', sandboxId: 'SBX-03', name: 'SLA 排查 Agent', platform: 'gemini', status: '已暂停', owner: '李娜', image: 'gemini-cli:latest' },
    { id: 'AGT-106', sandboxId: 'SBX-04', name: '性能复现 Agent', platform: 'custom', status: '运行中', owner: '陈涛', image: 'team/web-sandbox:2026.12' },
    { id: 'AGT-107', sandboxId: 'SBX-04', name: '兼容性 Agent', platform: 'codex', status: '运行中', owner: '张明', image: 'codex:latest' },
    { id: 'AGT-108', sandboxId: 'SBX-05', name: '数据建模 Agent', platform: 'claude', status: '创建中', owner: '赵磊', image: 'claude-code:1.2' },
    { id: 'AGT-109', sandboxId: 'SBX-06', name: '报表口径 Agent', platform: 'codex', status: '已停止', owner: '周敏', image: 'codex:latest' }
  ];
  var SBX_SESSION_AGENT = {
    'SES-101': 'AGT-101', 'SES-102': 'AGT-102', 'SES-103': 'AGT-103',
    'SES-104': 'AGT-105', 'SES-105': 'AGT-106', 'SES-106': 'AGT-109'
  };
  SBX_SESSIONS.forEach(function (s) { if (!s.agentId) s.agentId = SBX_SESSION_AGENT[s.id] || ''; });

  var SBX_STORE_KEY = 'crm.sandbox.v1';
  function sbxPersist() {
    try {
      lsSet(SBX_STORE_KEY, { sandboxes: SBX_SANDBOXES, agents: SBX_AGENTS, sessions: SBX_SESSIONS });
    } catch (e) { /* ignore */ }
  }
  function sbxLoadState() {
    var saved = lsGet(SBX_STORE_KEY);
    if (!saved || !saved.sandboxes || !saved.sandboxes.length) return;
    SBX_SANDBOXES = saved.sandboxes;
    if (saved.agents) SBX_AGENTS = saved.agents;
    if (saved.sessions) SBX_SESSIONS = saved.sessions;
    SBX_SESSIONS.forEach(function (s) { if (!s.agentId) s.agentId = SBX_SESSION_AGENT[s.id] || ''; });
  }
  sbxLoadState();

  function sbxEnvMeta(env) { return SBX_ENV_META[env] || SBX_ENV_META.custom; }
  function sbxAgentFind(id) {
    for (var i = 0; i < SBX_AGENTS.length; i++) if (SBX_AGENTS[i].id === id) return SBX_AGENTS[i];
    return null;
  }
  function sbxAgentsFor(sandboxId) {
    return SBX_AGENTS.filter(function (a) { return a.sandboxId === sandboxId; });
  }
  function sbxAgentSessions(agentId) {
    return SBX_SESSIONS.filter(function (s) { return s.agentId === agentId; });
  }
  function sbxFind(id) {
    for (var i = 0; i < SBX_SANDBOXES.length; i++) if (SBX_SANDBOXES[i].id === id) return SBX_SANDBOXES[i];
    return null;
  }
  function sbxSessionFind(id) {
    for (var i = 0; i < SBX_SESSIONS.length; i++) if (SBX_SESSIONS[i].id === id) return SBX_SESSIONS[i];
    return null;
  }
  function sbxSandboxSessions(id) {
    return SBX_SESSIONS.filter(function (s) { return s.sandboxId === id; });
  }
  function sbxStatusPill(status) {
    var meta = SBX_STATUS_META[status] || { cls: '' };
    return '<span class="pill ' + meta.cls + '"><i></i>' + status + '</span>';
  }
  function sbxSessionPill(status) {
    return '<span class="pill ' + (status === '进行中' ? 'info' : '') + '"><i></i>' + status + '</span>';
  }
  function sbxAvatar(name) {
    return '<span class="sbx-avatar" title="' + name + '">' + name.charAt(0) + '</span>';
  }
  function sbxAvatars(names, limit) {
    var max = limit || 4;
    var shown = names.slice(0, max).map(sbxAvatar).join('');
    if (names.length > max) shown += '<span class="sbx-avatar more">+' + (names.length - max) + '</span>';
    return '<span class="sbx-avatar-group">' + shown + '</span>';
  }
  function sbxMemberNames(sandbox) {
    return sandbox.members.map(function (m) { return m.name; });
  }
  function sbxFiltered() {
    var q = SBX_QUERY.trim().toLowerCase();
    return SBX_SANDBOXES.filter(function (s) {
      if (SBX_STATUS_FILTER && s.status !== SBX_STATUS_FILTER) return false;
      if (SBX_ENV_FILTER && s.env !== SBX_ENV_FILTER) return false;
      if (!q) return true;
      return (s.name + ' ' + s.project + ' ' + s.owner + ' ' + sbxEnvMeta(s.env).label).toLowerCase().indexOf(q) > -1;
    });
  }

  function sbxItemHTML(s) {
    var env = sbxEnvMeta(s.env);
    var sessions = sbxSandboxSessions(s.id);
    var active = sessions.filter(function (x) { return x.status === '进行中'; }).length;
    return '<button class="sbx-item' + (s.id === SBX_SELECTED ? ' active' : '') + '" data-sbx-id="' + s.id + '">' +
      '<span class="sbx-env-badge ' + env.cls + '">' + env.code + '</span>' +
      '<span class="sbx-item-main"><b>' + s.name + '</b><em>' + s.project + ' · ' + s.owner + '</em></span>' +
      '<span class="sbx-item-side">' + sbxStatusPill(s.status) + '<em>' + active + ' 会话</em></span></button>';
  }
  function sbxGroupHTML(list) {
    var groups = [];
    list.forEach(function (s) {
      var g = null;
      for (var i = 0; i < groups.length; i++) if (groups[i].project === s.project) g = groups[i];
      if (!g) { g = { project: s.project, items: [] }; groups.push(g); }
      g.items.push(s);
    });
    return groups.map(function (g) {
      return '<div class="sbx-group"><div class="sbx-group-head"><b>' + g.project + '</b><span>' + g.items.length + ' 个沙盒 · 项目内共享</span></div>' +
        g.items.map(sbxItemHTML).join('') + '</div>';
    }).join('');
  }

  function sbxOverviewHTML(s) {
    var sessions = sbxSandboxSessions(s.id);
    var active = sessions.filter(function (x) { return x.status === '进行中'; });
    var cpuCls = s.cpu >= 70 ? 'warn' : '';
    var memCls = s.mem >= 70 ? 'warn' : '';
    return '<div class="sbx-auto-share">项目成员自动可见 · 当前 ' + s.members.length + ' 名成员 · 会话与用量按项目共享</div>' +
      '<div class="sbx-runtime-grid">' +
        '<div class="sbx-runtime"><span>CPU</span><b>' + (s.status === '运行中' ? s.cpu + '%' : '—') + '</b><div class="sbx-runtime-track"><i class="' + cpuCls + '" style="width:' + (s.status === '运行中' ? s.cpu : 0) + '%"></i></div></div>' +
        '<div class="sbx-runtime"><span>内存</span><b>' + (s.status === '运行中' ? s.mem + '%' : '—') + '</b><div class="sbx-runtime-track"><i class="' + memCls + '" style="width:' + (s.status === '运行中' ? s.mem : 0) + '%"></i></div></div>' +
        '<div class="sbx-runtime"><span>运行时长</span><b>' + s.uptime + '</b></div>' +
        '<div class="sbx-runtime"><span>自动停止</span><b>' + s.autoStop + '</b></div>' +
      '</div>' +
      '<div class="sbx-section-head"><b>Coding Agents</b><button class="link-btn" data-sbx-tab="agents">管理 →</button></div>' +
      (sbxAgentsFor(s.id).length ? '<div class="sbx-agent-mini-list">' + sbxAgentsFor(s.id).map(sbxAgentMini).join('') + '</div>'
        : '<div class="sbx-empty">该沙盒还没有 Coding Agent。</div>') +
      '<div class="sbx-section-head"><b>活跃会话</b><button class="link-btn" data-sbx-tab="sessions">查看全部 →</button></div>' +
      (active.length ? '<div class="sbx-mini-sessions">' + active.slice(0, 2).map(sbxSessionRowMini).join('') + '</div>'
        : '<div class="sbx-empty">当前没有进行中的会话' + (s.status === '运行中' ? '，可新建共享会话' : '，启动沙盒后创建') + '</div>') +
      '<div class="sbx-section-head"><b>共享成员</b><span class="hint">按权限加入与执行</span></div>' +
      '<div class="sbx-member-strip">' + sbxAvatars(sbxMemberNames(s), 6) +
        '<span class="hint">' + s.members.filter(function (m) { return m.online; }).length + ' 人在线</span></div>' +
      '<div class="sbx-section-head"><b>最近活动</b></div>' +
      '<ul class="sbx-activity">' +
        '<li><b>今天 10:24</b><span>' + (active[0] ? active[0].owner + ' 创建了会话「' + active[0].title + '」' : '系统检查沙盒健康状态') + '</span></li>' +
        '<li><b>今天 09:50</b><span>系统自动创建快照 SNAP-' + (1024 + parseInt(s.id.slice(-2), 10)) + '</span></li>' +
        '<li><b>今天 08:40</b><span>沙盒启动，镜像 ' + s.image + '</span></li>' +
      '</ul>';
  }
  function sbxSessionRowMini(s) {
    var agent = sbxAgentFind(s.agentId);
    return '<div class="sbx-mini-session" data-sbx-session="' + s.id + '">' +
      '<div class="sbx-mini-main"><b>' + s.title + '</b><em>' + (agent ? agent.name + ' · ' : '') + s.owner + ' · ' + s.started + '</em></div>' +
      sbxAvatars(s.participants, 4) +
      '<button class="btn sm primary" data-sbx-open-ai="' + s.id + '">在 AI 中打开</button></div>';
  }

  function sbxSessionsHTML(s) {
    var sessions = sbxSandboxSessions(s.id);
    var canCreate = s.status === '运行中';
    return '<div class="sbx-session-toolbar"><span class="hint">项目成员自动可见，无需邀请</span>' +
      '<button class="btn sm primary" data-sbx-new-session' + (canCreate ? '' : ' disabled') + '>+ 新建会话</button></div>' +
      (sessions.length ? '<div class="sbx-session-list">' + sessions.map(function (x) {
        var agent = sbxAgentFind(x.agentId);
        return '<div class="sbx-session-card">' +
          '<div class="sbx-session-card-head"><b>' + x.title + '</b>' + sbxSessionPill(x.status) + '</div>' +
          '<div class="sbx-session-card-meta">' + (agent ? agent.name + ' · ' : '') + x.owner + ' 发起 · ' + x.started + (x.duration ? ' · 持续 ' + x.duration : '') + '</div>' +
          '<div class="sbx-session-card-foot">' + sbxAvatars(x.participants, 5) +
            '<span class="hint">' + x.participants.length + ' 人共享' + (x.unread ? ' · ' + x.unread + ' 条未读' : '') + '</span>' +
            '<button class="btn sm primary" data-sbx-open-ai="' + x.id + '">在 AI 中打开</button>' +
            '<button class="btn sm" data-sbx-session="' + x.id + '">详情</button></div>' +
        '</div>';
      }).join('') + '</div>' : '<div class="sbx-empty">暂无共享会话，点击「新建会话」开始协作。</div>');
  }

  function sbxMembersHTML(s) {
    return '<div class="sbx-auto-share">项目成员自动可见。权限说明：旁观 = 只读；可加入 = 可进入会话；可执行 = 可在会话中执行；管理 = 可管理沙盒与成员。</div>' +
      '<div class="table-wrap"><table class="sbx-member-table"><thead><tr>' +
        '<th>成员</th><th>状态</th><th>权限</th><th>今日用量</th><th>最近活跃</th>' +
      '</tr></thead><tbody>' + s.members.map(function (m) {
        return '<tr><td><span class="sbx-member-name">' + sbxAvatar(m.name) + m.name + '</span></td>' +
          '<td><span class="pill ' + (m.online ? 'ok' : '') + '"><i></i>' + (m.online ? '在线' : '离线') + '</span></td>' +
          '<td><select class="sbx-perm-select" data-sbx-member="' + m.name + '" data-sbx-sandbox="' + s.id + '">' +
            SBX_PERMISSIONS.map(function (p) { return '<option' + (p === m.permission ? ' selected' : '') + '>' + p + '</option>'; }).join('') +
          '</select></td>' +
          '<td>' + m.tokens + '</td><td>' + m.active + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function sbxUsageHTML(s) {
    var sessions = sbxSandboxSessions(s.id);
    var total = s.members.reduce(function (sum, m) { return sum + (parseFloat(m.tokens) || 0); }, 0);
    return '<div class="sbx-usage-top">' +
      '<div class="sbx-quota-card"><span>本沙盒额度</span><b>' + s.quota + '%</b>' +
        '<div class="sbx-quota-track"><i style="width:' + s.quota + '%"></i></div>' +
        '<em>团队额度池共享 · 今日成员合计 ' + total.toFixed(1) + ' 万 tokens</em></div>' +
      '<div class="sbx-usage-stat"><span>活跃会话</span><b>' + sessions.filter(function (x) { return x.status === '进行中'; }).length + '</b></div>' +
      '<div class="sbx-usage-stat"><span>历史会话</span><b>' + sessions.length + '</b></div>' +
      '<div class="sbx-usage-stat"><span>快照</span><b>' + sessions.length + '</b></div>' +
      '</div>' +
      '<div class="sbx-section-head"><b>近 7 天用量</b><span class="hint">团队额度占比</span></div>' +
      '<div class="sbx-usage-bars">' + SBX_USAGE_TREND.map(function (d) {
        return '<div class="sbx-usage-col" title="' + d[0] + ' · ' + d[1] + '%"><i style="height:' + d[1] + 'px"></i><span>' + d[0] + '</span></div>';
      }).join('') + '</div>' +
      '<div class="sbx-section-head"><b>会话历史与快照</b><span class="hint">恢复快照会创建新的共享会话</span></div>' +
      '<div class="table-wrap"><table class="sbx-history-table"><thead><tr>' +
        '<th>会话</th><th>发起人</th><th>开始时间</th><th>时长</th><th>状态</th><th>快照</th><th>操作</th>' +
      '</tr></thead><tbody>' + sessions.map(function (x, i) {
        var agent = sbxAgentFind(x.agentId);
        return '<tr><td><b>' + x.title + '</b><em class="sbx-sub">' + (agent ? agent.name : '') + '</em></td><td>' + x.owner + '</td><td>' + x.started + '</td>' +
          '<td>' + (x.duration || '进行中') + '</td><td>' + sbxSessionPill(x.status) + '</td>' +
          '<td>SNAP-' + (1024 + i) + '</td>' +
          '<td><button class="btn sm" data-sbx-open-ai="' + x.id + '">在 AI 中打开</button>' +
          '<button class="btn sm" data-sbx-restore="' + (1024 + i) + '">恢复</button></td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="sbx-section-head"><b>操作审计</b><span class="hint">最近 5 条</span></div>' +
      '<ul class="sbx-audit">' +
        '<li><b>今天 10:27</b><span>李娜 加入共享会话「' + (sessions[0] ? sessions[0].title : '会话') + '」</span></li>' +
        '<li><b>今天 10:24</b><span>张明 创建共享会话并连接 Coding Agent</span></li>' +
        '<li><b>今天 09:50</b><span>系统 自动创建快照 SNAP-1024</span></li>' +
        '<li><b>今天 08:40</b><span>张明 启动沙盒 ' + s.name + '</span></li>' +
        '<li><b>今天 08:35</b><span>张明 创建沙盒并邀请项目成员</span></li>' +
      '</ul>';
  }

  function sbxAgentCard(a) {
    var env = sbxEnvMeta(a.platform);
    var sessions = sbxAgentSessions(a.id);
    return '<div class="sbx-agent-card">' +
      '<span class="sbx-env-badge ' + env.cls + '">' + env.code + '</span>' +
      '<div class="sbx-agent-main"><b>' + a.name + '</b><em>' + env.label + ' · ' + a.image + ' · 负责人 ' + a.owner + '</em></div>' +
      '<div class="sbx-agent-side">' + sbxStatusPill(a.status) + '<em>' + sessions.length + ' 个会话</em></div>' +
      '<div class="sbx-agent-actions">' +
        '<button class="btn sm primary" data-sbx-connect-agent="' + a.id + '">在 AI 中连接</button>' +
        '<button class="btn sm" data-sbx-agent-session="' + a.id + '">新建会话</button>' +
        '<button class="btn sm" data-sbx-agent-toggle="' + a.id + '">' + (a.status === '运行中' ? '暂停' : '启动') + '</button>' +
      '</div></div>';
  }
  function sbxAgentMini(a) {
    var env = sbxEnvMeta(a.platform);
    var sessions = sbxAgentSessions(a.id);
    return '<div class="sbx-agent-mini"><span class="sbx-env-badge ' + env.cls + '">' + env.code + '</span>' +
      '<b>' + a.name + '</b><em>' + env.label + ' · ' + sessions.length + ' 会话</em>' + sbxStatusPill(a.status) +
      '<button class="btn sm" data-sbx-connect-agent="' + a.id + '">连接</button></div>';
  }
  function sbxAgentsHTML(s) {
    var agents = sbxAgentsFor(s.id);
    return '<div class="sbx-session-toolbar"><span class="hint">一个沙盒可运行多个 Coding Agent，成员可分别连接</span>' +
      '<button class="btn sm primary" data-sbx-add-agent>+ 新建 Coding Agent</button></div>' +
      (agents.length ? '<div class="sbx-agent-list">' + agents.map(sbxAgentCard).join('') + '</div>'
        : '<div class="sbx-empty">该沙盒还没有 Coding Agent，先创建一个。</div>');
  }

  function sbxDetailHTML(s) {
    if (!s) return '<div class="sbx-empty">选择左侧沙盒查看详情</div>';
    var env = sbxEnvMeta(s.env);
    var tabs = [['overview', '概览'], ['agents', 'Coding Agents'], ['sessions', '共享会话'], ['members', '成员权限'], ['usage', '用量与历史']].map(function (t) {
      return '<button class="' + (SBX_TAB === t[0] ? 'active' : '') + '" data-sbx-tab="' + t[0] + '">' + t[1] + '</button>';
    }).join('');
    var body = SBX_TAB === 'agents' ? sbxAgentsHTML(s)
      : SBX_TAB === 'sessions' ? sbxSessionsHTML(s)
      : SBX_TAB === 'members' ? sbxMembersHTML(s)
      : SBX_TAB === 'usage' ? sbxUsageHTML(s)
      : sbxOverviewHTML(s);
    return '<div class="sbx-detail-head">' +
      '<span class="sbx-env-badge big ' + env.cls + '">' + env.code + '</span>' +
      '<div class="sbx-title"><h2>' + s.name + ' ' + sbxStatusPill(s.status) + '</h2>' +
        '<p>' + s.project + ' · ' + env.label + ' · 镜像 ' + s.image + ' · 负责人 ' + s.owner + '</p></div>' +
      '<div class="sbx-actions">' +
        '<button class="btn sm" data-sbx-toggle>' + (s.status === '运行中' ? '暂停' : '启动') + '</button>' +
        (s.status === '运行中' ? '<button class="btn sm primary" data-sbx-new-session>新建会话</button>' : '') +
        '<button class="btn sm" data-sbx-destroy>销毁</button>' +
      '</div></div>' +
      '<div class="sbx-tabs">' + tabs + '</div>' +
      '<div class="sbx-detail-body">' + body + '</div>';
  }

  function renderSandboxesPage(routeId) {
    if (routeId && sbxFind(routeId)) SBX_SELECTED = routeId;
    var root = document.getElementById('agent-page');
    if (!root) return;
    var activeEl = document.activeElement;
    var activeId = activeEl ? activeEl.id : '';
    var caret = activeId === 'sbx-search' ? (activeEl.selectionStart || 0) : 0;

    var list = sbxFiltered();
    var sel = null;
    list.forEach(function (s) { if (s.id === SBX_SELECTED) sel = s; });
    if (!sel && list.length) {
      SBX_SELECTED = list[0].id;
      sel = list[0];
    }

    var running = SBX_SANDBOXES.filter(function (s) { return s.status === '运行中'; }).length;
    var activeSessions = SBX_SESSIONS.filter(function (x) { return x.status === '进行中'; }).length;
    var onlineMembers = 0;
    var seen = {};
    SBX_SANDBOXES.forEach(function (s) {
      s.members.forEach(function (m) {
        if (m.online && !seen[m.name]) { seen[m.name] = true; onlineMembers++; }
      });
    });
    var teamUsage = 68;

    var statusOpts = '<option value="">全部状态</option>' + Object.keys(SBX_STATUS_META).map(function (s) {
      return '<option value="' + s + '"' + (s === SBX_STATUS_FILTER ? ' selected' : '') + '>' + s + '</option>';
    }).join('');
    var envOpts = '<option value="">全部环境</option>' + Object.keys(SBX_ENV_META).map(function (k) {
      return '<option value="' + k + '"' + (k === SBX_ENV_FILTER ? ' selected' : '') + '>' + SBX_ENV_META[k].label + '</option>';
    }).join('');

    root.innerHTML =
      '<div class="page-head"><div>' +
        '<h1>智能体中心 <span class="pill ok"><i></i>沙盒 · 项目内共享</span></h1>' +
        '<p class="sub">内置 Claude Code / Codex / Gemini CLI / 自建容器 · 成员共享会话、权限与用量</p></div>' +
        '<div class="sbx-head-actions"><button class="btn" data-sbx-refresh>刷新</button>' +
          '<button class="btn primary" data-sbx-create>+ 新建沙盒</button></div>' +
      '</div>' +
      '<div class="sbx-summary">' +
        '<div><span>运行中沙盒</span><b class="ok">' + running + '</b></div>' +
        '<div><span>活跃会话</span><b class="info">' + activeSessions + '</b></div>' +
        '<div><span>在线成员</span><b>' + onlineMembers + '</b></div>' +
        '<div><span>团队额度</span><b class="warn">' + teamUsage + '%</b></div>' +
      '</div>' +
      '<div class="sbx-layout">' +
        '<div class="card sbx-list-card">' +
          '<div class="sbx-list-toolbar">' +
            '<input id="sbx-search" class="input" type="search" placeholder="搜索沙盒 / 项目 / 负责人" aria-label="搜索沙盒">' +
            '<select id="sbx-status-filter" class="select" aria-label="状态筛选">' + statusOpts + '</select>' +
            '<select id="sbx-env-filter" class="select" aria-label="环境筛选">' + envOpts + '</select>' +
            '<button class="btn sm" data-sbx-reset>重置</button>' +
            '<span class="hint">' + list.length + ' / ' + SBX_SANDBOXES.length + '</span>' +
          '</div>' +
          '<div class="sbx-list">' + (list.length ? sbxGroupHTML(list) : '<div class="sbx-empty">没有符合条件的沙盒</div>') + '</div>' +
        '</div>' +
        '<div class="card sbx-detail-card">' + sbxDetailHTML(sel) + '</div>' +
      '</div>';

    sbxPersist();
    if (activeId === 'sbx-search') {
      var input = document.getElementById('sbx-search');
      if (input) {
        input.focus();
        try { input.setSelectionRange(caret, caret); } catch (err) { /* ignore */ }
      }
    }
  }

  function sbxOpenCreate() {
    var modal = document.getElementById('sbx-create-modal');
    if (!modal) return;
    var name = document.getElementById('sbx-create-name');
    var env = document.getElementById('sbx-create-env');
    var project = document.getElementById('sbx-create-project');
    var image = document.getElementById('sbx-create-image');
    var autoStop = document.getElementById('sbx-create-autostop');
    var members = document.getElementById('sbx-create-members');
    if (name) name.value = '团队共享沙盒';
    if (env) env.value = 'claude';
    if (project) project.value = '企业级 CRM 重构';
    if (image) image.value = 'claude-code:1.2';
    if (autoStop) autoStop.value = '30 分钟';
    if (members) {
      members.innerHTML = SBX_MEMBER_POOL.map(function (n) {
        return '<label class="sbx-check"><input type="checkbox" value="' + n + '" data-sbx-create-member' + (n === SBX_CURRENT_USER ? ' checked' : '') + '> ' + n + '</label>';
      }).join('');
    }
    modal.hidden = false;
    syncBodyScroll();
  }
  function closeSbxCreate() {
    var modal = document.getElementById('sbx-create-modal');
    if (modal) modal.hidden = true;
    syncBodyScroll();
  }
  function sbxOpenAgentModal() {
    var modal = document.getElementById('sbx-agent-modal');
    if (!modal) return;
    var name = document.getElementById('sbx-agent-name');
    var platform = document.getElementById('sbx-agent-platform');
    var image = document.getElementById('sbx-agent-image');
    var owner = document.getElementById('sbx-agent-owner');
    if (name) name.value = '接口联调 Agent';
    if (platform) platform.value = 'claude';
    if (image) image.value = 'claude-code:1.2';
    if (owner) owner.value = SBX_CURRENT_USER;
    modal.hidden = false;
    syncBodyScroll();
  }
  function closeSbxAgentModal() {
    var modal = document.getElementById('sbx-agent-modal');
    if (modal) modal.hidden = true;
    syncBodyScroll();
  }
  function sbxCreateAgent() {
    var s = sbxFind(SBX_SELECTED);
    if (!s) return;
    var nameEl = document.getElementById('sbx-agent-name');
    var platformEl = document.getElementById('sbx-agent-platform');
    var imageEl = document.getElementById('sbx-agent-image');
    var ownerEl = document.getElementById('sbx-agent-owner');
    var maxId = 100;
    SBX_AGENTS.forEach(function (a) { var n = parseInt(a.id.replace('AGT-', ''), 10) || 0; if (n > maxId) maxId = n; });
    var agent = {
      id: 'AGT-' + (maxId + 1),
      sandboxId: s.id,
      name: (nameEl && nameEl.value.trim()) || '新 Coding Agent',
      platform: platformEl ? platformEl.value : 'claude',
      status: '运行中',
      owner: ownerEl ? ownerEl.value : SBX_CURRENT_USER,
      image: (imageEl && imageEl.value.trim()) || 'claude-code:1.2'
    };
    SBX_AGENTS.push(agent);
    closeSbxAgentModal();
    SBX_TAB = 'agents';
    renderSandboxesPage();
    showToast(agent.name + ' 已创建，可连接共享会话');
  }
  function sbxConnectAgent(agentId) {
    var a = sbxAgentFind(agentId);
    if (!a) return;
    if (a.status !== '运行中') { showToast('该 Coding Agent 未运行，请先启动'); return; }
    var existing = null;
    SBX_SESSIONS.forEach(function (s) {
      if (s.agentId === agentId && s.owner === SBX_CURRENT_USER && s.status === '进行中') existing = s;
    });
    if (!existing) {
      var maxId = 200;
      SBX_SESSIONS.forEach(function (s) { var n = parseInt(s.id.replace('SES-', ''), 10) || 0; if (n > maxId) maxId = n; });
      existing = {
        id: 'SES-' + (maxId + 1),
        sandboxId: a.sandboxId,
        agentId: a.id,
        title: '与 ' + a.name + ' 的协作会话',
        owner: SBX_CURRENT_USER,
        participants: [SBX_CURRENT_USER],
        status: '进行中',
        started: '刚刚',
        duration: '',
        unread: 0,
        logs: [{ type: 'system', who: '系统', time: '刚刚', text: '已连接 ' + a.name + '，项目成员自动可见' }]
      };
      SBX_SESSIONS.unshift(existing);
    }
    sbxPersist();
    sbxOpenInAi(existing.id);
  }

  function sbxCreateSandbox() {
    var nameEl = document.getElementById('sbx-create-name');
    var envEl = document.getElementById('sbx-create-env');
    var projectEl = document.getElementById('sbx-create-project');
    var imageEl = document.getElementById('sbx-create-image');
    var autoStopEl = document.getElementById('sbx-create-autostop');
    var checked = [];
    document.querySelectorAll('[data-sbx-create-member]').forEach(function (cb) { if (cb.checked) checked.push(cb.value); });
    var env = envEl ? envEl.value : 'claude';
    var defaults = { claude: 'claude-code:1.2', codex: 'codex:latest', gemini: 'gemini-cli:latest', custom: 'team/web-sandbox:2026.12' };
    var maxId = 0;
    SBX_SANDBOXES.forEach(function (x) { var n = parseInt(x.id.replace('SBX-', ''), 10) || 0; if (n > maxId) maxId = n; });
    var id = 'SBX-' + (maxId + 1 < 10 ? '0' : '') + (maxId + 1);
    var members = (checked.length ? checked : [SBX_CURRENT_USER]).map(function (n) {
      return { name: n, permission: n === SBX_CURRENT_USER ? '管理' : '可加入', online: n === SBX_CURRENT_USER, tokens: '0', active: '刚刚' };
    });
    var sb = {
      id: id,
      name: (nameEl && nameEl.value.trim()) || '团队共享沙盒',
      env: env,
      project: projectEl ? projectEl.value : '企业级 CRM 重构',
      status: '创建中', owner: SBX_CURRENT_USER,
      image: (imageEl && imageEl.value.trim()) || defaults[env],
      cpu: 0, mem: 0, uptime: '启动中',
      autoStop: autoStopEl ? autoStopEl.value : '30 分钟',
      quota: 0, createdAt: '刚刚', members: members
    };
    SBX_SANDBOXES.unshift(sb);
    SBX_SELECTED = id;
    SBX_TAB = 'overview';
    closeSbxCreate();
    renderSandboxesPage();
    showToast('沙盒创建中，正在分配环境…');
    setTimeout(function () {
      var created = sbxFind(id);
      if (!created) return;
      created.status = '运行中';
      created.uptime = '0m';
      created.cpu = 12;
      created.mem = 18;
      if (SBX_SELECTED === id) renderSandboxesPage();
      showToast(created.name + ' 已启动');
    }, 1400);
  }

  function sbxOpenConfirm(id) {
    var s = sbxFind(id);
    var modal = document.getElementById('sbx-confirm-modal');
    if (!s || !modal) return;
    SBX_CONFIRM_ID = id;
    var title = document.getElementById('sbx-confirm-title');
    var body = document.getElementById('sbx-confirm-body');
    if (title) title.textContent = '销毁沙盒';
    if (body) body.innerHTML = '将销毁 <b>' + s.name + '</b>，并结束其下所有共享会话。该操作不可恢复，请确认。';
    modal.hidden = false;
    syncBodyScroll();
  }
  function closeSbxConfirm() {
    var modal = document.getElementById('sbx-confirm-modal');
    if (modal) modal.hidden = true;
    SBX_CONFIRM_ID = null;
    syncBodyScroll();
  }
  function confirmSbxDestroy() {
    var s = sbxFind(SBX_CONFIRM_ID);
    if (!s) return;
    SBX_SANDBOXES = SBX_SANDBOXES.filter(function (x) { return x.id !== s.id; });
    SBX_SESSIONS = SBX_SESSIONS.filter(function (x) { return x.sandboxId !== s.id; });
    SBX_AGENTS = SBX_AGENTS.filter(function (x) { return x.sandboxId !== s.id; });
    if (SBX_SELECTED === s.id) SBX_SELECTED = SBX_SANDBOXES.length ? SBX_SANDBOXES[0].id : '';
    closeSbxConfirm();
    renderSandboxesPage();
    showToast('沙盒已销毁');
  }

  function sbxOpenNewSession(agentId) {
    var s = sbxFind(SBX_SELECTED);
    var modal = document.getElementById('sbx-session-modal');
    if (!s || !modal) return;
    if (s.status !== '运行中') { showToast('请先启动沙盒'); return; }
    var agents = sbxAgentsFor(s.id).filter(function (a) { return a.status === '运行中'; });
    if (!agents.length) { showToast('沙盒内没有运行中的 Coding Agent'); return; }
    if (agentId) {
      var target = sbxAgentFind(agentId);
      if (!target || target.status !== '运行中') { showToast('该 Coding Agent 未运行'); return; }
    }
    var title = document.getElementById('sbx-session-name');
    var sub = document.getElementById('sbx-session-sub');
    var members = document.getElementById('sbx-session-members');
    var agentSel = document.getElementById('sbx-session-agent');
    if (title) title.value = '共享会话 · ' + s.project;
    if (sub) sub.textContent = s.name + ' · 项目成员自动可见';
    if (agentSel) {
      agentSel.innerHTML = agents.map(function (a) {
        var env = sbxEnvMeta(a.platform);
        return '<option value="' + a.id + '">' + a.name + ' · ' + env.label + '</option>';
      }).join('');
      if (agentId) agentSel.value = agentId;
    }
    if (members) {
      members.innerHTML = s.members.map(function (m) {
        return '<label class="sbx-check"><input type="checkbox" value="' + m.name + '" data-sbx-session-member' + (m.name === SBX_CURRENT_USER ? ' checked' : '') + '> ' + m.name + '</label>';
      }).join('');
    }
    modal.hidden = false;
    syncBodyScroll();
  }
  function closeSbxNewSession() {
    var modal = document.getElementById('sbx-session-modal');
    if (modal) modal.hidden = true;
    syncBodyScroll();
  }
  function sbxOpenInAi(id) {
    var hash = '#/ai/session/' + encodeURIComponent(id);
    if (currentSplitFile === 'ai.html') {
      if (location.hash === hash) renderAiPage(['ai', 'session', id]);
      else location.hash = hash;
    } else {
      location.href = 'ai.html' + hash;
    }
  }

  function sbxCreateSession() {
    var s = sbxFind(SBX_SELECTED);
    var titleEl = document.getElementById('sbx-session-name');
    var agentSel = document.getElementById('sbx-session-agent');
    var agent = agentSel ? sbxAgentFind(agentSel.value) : null;
    var checked = [];
    document.querySelectorAll('[data-sbx-session-member]').forEach(function (cb) { if (cb.checked) checked.push(cb.value); });
    if (!s) return;
    if (!agent) { showToast('请选择 Coding Agent'); return; }
    if (agent.status !== '运行中') { showToast('该 Coding Agent 未运行'); return; }
    var maxId = 200;
    SBX_SESSIONS.forEach(function (x) { var n = parseInt(x.id.replace('SES-', ''), 10) || 0; if (n > maxId) maxId = n; });
    var id = 'SES-' + (maxId + 1);
    var title = (titleEl && titleEl.value.trim()) || '未命名共享会话';
    var envLabel = sbxEnvMeta(agent.platform).label;
    var session = {
      id: id, sandboxId: s.id, agentId: agent.id, title: title, owner: SBX_CURRENT_USER,
      participants: checked.length ? checked : [SBX_CURRENT_USER],
      status: '进行中', started: '刚刚', duration: '', unread: 0,
      logs: [{ type: 'system', who: '系统', time: '刚刚', text: '会话已创建，项目成员自动可见' }]
    };
    SBX_SESSIONS.unshift(session);
    closeSbxNewSession();
    renderSandboxesPage();
    showToast('共享会话已创建，正在进入 AI 工作台');
    sbxOpenInAi(id);
  }

  function sbxDrawerHTML(s) {
    var sandbox = sbxFind(s.sandboxId);
    var envLabel = sandbox ? sbxEnvMeta(sandbox.env).label : '沙盒';
    var joined = s.participants.indexOf(SBX_CURRENT_USER) > -1;
    var ended = s.status === '已结束';
    var title = document.getElementById('sbx-session-title');
    var sub = document.getElementById('sbx-session-drawer-sub');
    var people = document.getElementById('sbx-session-people');
    var log = document.getElementById('sbx-session-log');
    var input = document.getElementById('sbx-session-input');
    var send = document.getElementById('sbx-session-send');
    var actions = document.getElementById('sbx-session-actions');
    if (title) title.textContent = s.title;
    if (sub) sub.textContent = (sandbox ? sandbox.name : '') + ' · ' + envLabel + ' · ' + s.started + (s.duration ? ' · ' + s.duration : '');
    if (people) {
      people.innerHTML = '<div class="sbx-people-label">共享成员</div>' + sbxAvatars(s.participants, 6) +
        '<span class="hint">' + s.participants.length + ' 人 · 项目内自动共享</span>';
    }
    if (log) {
      log.innerHTML = s.logs.map(function (l) {
        return '<div class="sbx-log-line ' + l.type + '"><span>' + l.who + ' · ' + l.time + '</span><p>' + l.text + '</p></div>';
      }).join('');
      log.scrollTop = log.scrollHeight;
    }
    if (input) {
      input.disabled = ended || !sandbox || sandbox.status !== '运行中';
      input.placeholder = ended ? '会话已结束' : (sandbox && sandbox.status !== '运行中' ? '沙盒未运行，启动后可继续' : '在共享会话中输入指令或消息…');
    }
    if (send) send.disabled = ended || !sandbox || sandbox.status !== '运行中';
    var me = sandbox ? sandbox.members.filter(function (m) { return m.name === SBX_CURRENT_USER; })[0] : null;
    var canManage = !!me && (me.permission === '管理' || s.owner === SBX_CURRENT_USER);
    var canJoin = !me || me.permission !== '旁观';
    if (actions) {
      actions.innerHTML =
        (joined ? '<span class="pill ok"><i></i>已加入会话</span>'
          : (canJoin ? '<button class="btn sm primary" data-sbx-join>加入会话</button>' : '<span class="pill">旁观权限</span>')) +
        '<button class="btn sm" data-sbx-copy-link>复制链接</button>' +
        (ended || !canManage ? '' : '<button class="btn sm" data-sbx-end>结束会话</button>') +
        '<button class="btn sm" data-sbx-session-close>关闭</button>';
    }
  }
  function openSbxSession(id) {
    var s = sbxSessionFind(id);
    var drawer = document.getElementById('sbx-session-drawer');
    if (!s || !drawer) return;
    SBX_SESSION_ID = id;
    drawer.hidden = false;
    sbxDrawerHTML(s);
    syncBodyScroll();
  }
  function closeSbxSession() {
    var drawer = document.getElementById('sbx-session-drawer');
    if (drawer) drawer.hidden = true;
    SBX_SESSION_ID = null;
    syncBodyScroll();
  }
  function sbxJoinSession() {
    var s = sbxSessionFind(SBX_SESSION_ID);
    var sandbox = s ? sbxFind(s.sandboxId) : null;
    if (!s) return;
    var me = sandbox ? sandbox.members.filter(function (m) { return m.name === SBX_CURRENT_USER; })[0] : null;
    if (me && me.permission === '旁观') { showToast('当前为旁观权限，无法加入会话'); return; }
    if (s.participants.indexOf(SBX_CURRENT_USER) === -1) {
      s.participants.push(SBX_CURRENT_USER);
      s.logs.push({ type: 'system', who: '系统', time: '刚刚', text: SBX_CURRENT_USER + ' 加入共享会话' });
    }
    sbxDrawerHTML(s);
    renderSandboxesPage();
    showToast('已加入共享会话');
  }
  function sbxSendSession() {
    var s = sbxSessionFind(SBX_SESSION_ID);
    var input = document.getElementById('sbx-session-input');
    var sandbox = s ? sbxFind(s.sandboxId) : null;
    if (!s || !input || !sandbox || sandbox.status !== '运行中') return;
    var me = sandbox.members.filter(function (m) { return m.name === SBX_CURRENT_USER; })[0];
    if (me && me.permission === '旁观') { showToast('当前为旁观权限，无法发送指令'); return; }
    var text = input.value.trim();
    if (!text) return;
    s.logs.push({ type: 'user', who: SBX_CURRENT_USER, time: '刚刚', text: text });
    input.value = '';
    sbxDrawerHTML(s);
    sbxPersist();
    var envLabel = sbxEnvMeta(sandbox.env).label;
    setTimeout(function () {
      var current = sbxSessionFind(s.id);
      if (!current) return;
      current.logs.push({ type: 'env', who: envLabel, time: '刚刚', text: '已接收指令并在沙盒内执行：' + text.slice(0, 28) + (text.length > 28 ? '…' : '') + '。结果已同步到共享会话。' });
      sbxPersist();
      if (SBX_SESSION_ID === s.id) sbxDrawerHTML(current);
    }, 600);
  }
  function sbxEndSession() {
    var s = sbxSessionFind(SBX_SESSION_ID);
    if (!s) return;
    s.status = '已结束';
    s.duration = s.duration || '刚刚';
    s.logs.push({ type: 'system', who: '系统', time: '刚刚', text: '会话已结束，快照已保存' });
    sbxDrawerHTML(s);
    renderSandboxesPage();
    showToast('共享会话已结束');
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    if (e.target.closest('[data-sbx-create-close]')) { closeSbxCreate(); return; }
    if (e.target.closest('[data-sbx-agent-modal-close]')) { closeSbxAgentModal(); return; }
    if (e.target.closest('[data-sbx-confirm-close]')) { closeSbxConfirm(); return; }
    if (e.target.closest('[data-sbx-session-modal-close]')) { closeSbxNewSession(); return; }
    if (e.target.closest('[data-sbx-session-close]')) { closeSbxSession(); return; }
    if (e.target.closest('#sbx-create-confirm')) { sbxCreateSandbox(); return; }
    if (e.target.closest('#sbx-agent-create')) { sbxCreateAgent(); return; }
    if (e.target.closest('#sbx-confirm-ok')) { confirmSbxDestroy(); return; }
    if (e.target.closest('#sbx-session-create')) { sbxCreateSession(); return; }
    if (e.target.closest('[data-sbx-refresh]')) { renderSandboxesPage(); showToast('沙盒状态已刷新'); return; }
    if (e.target.closest('[data-sbx-create]')) { sbxOpenCreate(); return; }
    if (e.target.closest('[data-sbx-reset]')) {
      SBX_QUERY = ''; SBX_STATUS_FILTER = ''; SBX_ENV_FILTER = '';
      renderSandboxesPage();
      return;
    }
    var item = e.target.closest('[data-sbx-id]');
    if (item) { SBX_SELECTED = item.dataset.sbxId; SBX_TAB = 'overview'; renderSandboxesPage(); return; }
    var tab = e.target.closest('[data-sbx-tab]');
    if (tab) { SBX_TAB = tab.dataset.sbxTab; renderSandboxesPage(); return; }
    if (e.target.closest('[data-sbx-toggle]')) {
      var s = sbxFind(SBX_SELECTED);
      if (s) {
        s.status = s.status === '运行中' ? '已暂停' : '运行中';
        s.uptime = s.status === '运行中' ? '0m' : s.uptime;
        if (s.status === '运行中') { s.cpu = 14; s.mem = 22; }
        sbxAgentsFor(s.id).forEach(function (a) { a.status = s.status === '运行中' ? '运行中' : '已暂停'; });
        renderSandboxesPage();
        showToast(s.name + ' 已' + (s.status === '运行中' ? '启动' : '暂停'));
      }
      return;
    }
    if (e.target.closest('[data-sbx-destroy]')) { sbxOpenConfirm(SBX_SELECTED); return; }
    if (e.target.closest('[data-sbx-new-session]')) { sbxOpenNewSession(); return; }
    if (e.target.closest('[data-sbx-add-agent]')) { sbxOpenAgentModal(); return; }
    var connectAgent = e.target.closest('[data-sbx-connect-agent]');
    if (connectAgent) { sbxConnectAgent(connectAgent.dataset.sbxConnectAgent); return; }
    var agentSession = e.target.closest('[data-sbx-agent-session]');
    if (agentSession) { sbxOpenNewSession(agentSession.dataset.sbxAgentSession); return; }
    var agentToggle = e.target.closest('[data-sbx-agent-toggle]');
    if (agentToggle) {
      var ag = sbxAgentFind(agentToggle.dataset.sbxAgentToggle);
      if (ag) {
        ag.status = ag.status === '运行中' ? '已暂停' : '运行中';
        renderSandboxesPage();
        showToast(ag.name + ' 已' + (ag.status === '运行中' ? '启动' : '暂停'));
      }
      return;
    }
    var openAi = e.target.closest('[data-sbx-open-ai]');
    if (openAi) { sbxOpenInAi(openAi.dataset.sbxOpenAi); return; }
    var sessionBtn = e.target.closest('[data-sbx-session]');
    if (sessionBtn) { openSbxSession(sessionBtn.dataset.sbxSession); return; }
    if (e.target.closest('[data-sbx-join]')) { sbxJoinSession(); return; }
    if (e.target.closest('#sbx-session-send')) { sbxSendSession(); return; }
    if (e.target.closest('[data-sbx-end]')) { sbxEndSession(); return; }
    if (e.target.closest('[data-sbx-copy-link]')) { showToast('会话链接已复制（mock）'); return; }
    var restore = e.target.closest('[data-sbx-restore]');
    if (restore) { showToast('快照 ' + restore.dataset.sbxRestore + ' 已恢复为新的共享会话（mock）'); return; }
  });

  document.addEventListener('input', function (e) {
    if (!e.target || e.target.id !== 'sbx-search' || e.isComposing) return;
    SBX_QUERY = e.target.value;
    clearTimeout(sbxSearchTimer);
    sbxSearchTimer = setTimeout(renderSandboxesPage, 180);
  });

  document.addEventListener('change', function (e) {
    if (!e.target) return;
    if (e.target.id === 'sbx-status-filter') { SBX_STATUS_FILTER = e.target.value; renderSandboxesPage(); }
    else if (e.target.id === 'sbx-env-filter') { SBX_ENV_FILTER = e.target.value; renderSandboxesPage(); }
    else if (e.target.id === 'sbx-create-env') {
      var defaults = { claude: 'claude-code:1.2', codex: 'codex:latest', gemini: 'gemini-cli:latest', custom: 'team/web-sandbox:2026.12' };
      var img = document.getElementById('sbx-create-image');
      if (img) img.value = defaults[e.target.value] || '';
    }
    else if (e.target.id === 'sbx-agent-platform') {
      var agentDefaults = { claude: 'claude-code:1.2', codex: 'codex:latest', gemini: 'gemini-cli:latest', custom: 'team/web-sandbox:2026.12' };
      var agentImg = document.getElementById('sbx-agent-image');
      if (agentImg) agentImg.value = agentDefaults[e.target.value] || '';
    }
    else if (e.target.hasAttribute && e.target.hasAttribute('data-sbx-member')) {
      var sb = sbxFind(e.target.getAttribute('data-sbx-sandbox'));
      if (sb) {
        sb.members.forEach(function (m) { if (m.name === e.target.getAttribute('data-sbx-member')) m.permission = e.target.value; });
        sbxPersist();
        showToast('权限已更新为「' + e.target.value + '」');
      }
    }
  });

  // ===== 我的（个人工作台，固定演示账号张明） =====
  var MY_USER = '张明';
  var MY_PANEL_DEFS = [
    { id: 'tasks', title: '我的任务', link: '#/project/1/tasks', linkLabel: '任务看板 →' },
    { id: 'bugs', title: '我的 Bug', link: '#/project/1/bugs', linkLabel: 'Bug 工单 →' },
    { id: 'reqs', title: '我的需求', link: 'requirements.html#/requirements', linkLabel: '需求池 →' },
    { id: 'releases', title: '我的发布与审批', link: 'release.html#/releases', linkLabel: '发布与环境 →' },
    { id: 'todos', title: '我的待办', link: '#/project/1/tasks', linkLabel: '全部待办 →' },
    { id: 'quick', title: '快捷操作', link: '', linkLabel: '' },
    { id: 'activity', title: '活动流', link: '', linkLabel: '' },
    { id: 'projects', title: '我的项目', link: 'projects.html#/projects', linkLabel: '项目列表 →' },
    { id: 'pipelines', title: '流水线动态', link: '#/pipelines', linkLabel: '流水线 →' },
    { id: 'agents', title: '我的 Agent', link: '#/agents', linkLabel: '智能体 →' },
    { id: 'workload', title: '工时与负载', link: '', linkLabel: '' },
    { id: 'metrics', title: '指标摘要', link: '', linkLabel: '' }
  ];
  var MY_PANEL_ORDER = MY_PANEL_DEFS.map(function (d) { return d.id; });
  var MY_PANEL_HIDDEN = [];
  var MY_PANEL_SIZES = {};
  var MY_LAYOUT_KEY = 'crm.myPanels.v1';

  (function loadMyLayout() {
    var saved = lsGet(MY_LAYOUT_KEY);
    if (!saved) return;
    if (saved.order && saved.order.length) {
      var order = saved.order.filter(function (id) {
        return MY_PANEL_DEFS.some(function (d) { return d.id === id; });
      });
      MY_PANEL_DEFS.forEach(function (d) { if (order.indexOf(d.id) === -1) order.push(d.id); });
      MY_PANEL_ORDER = order;
    }
    if (saved.hidden && saved.hidden.length) {
      MY_PANEL_HIDDEN = saved.hidden.filter(function (id) {
        return MY_PANEL_DEFS.some(function (d) { return d.id === id; });
      });
    }
    if (saved.sizes && typeof saved.sizes === 'object') {
      MY_PANEL_DEFS.forEach(function (d) {
        var s = saved.sizes[d.id];
        if (s && isFinite(s.w) && isFinite(s.h)) {
          MY_PANEL_SIZES[d.id] = { w: Math.max(280, Number(s.w)), h: Math.max(160, Number(s.h)) };
        }
      });
    }
  })();

  function saveMyLayout() {
    lsSet(MY_LAYOUT_KEY, { order: MY_PANEL_ORDER, hidden: MY_PANEL_HIDDEN, sizes: MY_PANEL_SIZES });
  }

  function myTaskList() {
    return DEV_TASKS.filter(function (t) {
      if (t.owner === MY_USER) return true;
      var req = getReq(t.req);
      return req && req.owner === MY_USER;
    });
  }
  function myBugList() {
    return BUGS.filter(function (b) {
      if (b.owner === MY_USER || b.reporter === MY_USER) return true;
      return (b.history || []).some(function (h) { return h[0] === MY_USER; });
    });
  }
  function myReqList() {
    return REQUIREMENTS.filter(function (r) { return r.owner === MY_USER; });
  }
  function myReleaseItems() {
    var out = [];
    Object.keys(PROJECTS).forEach(function (pid) {
      var data = RELEASE_STATES[pid] || releaseSeedForProject(pid);
      data.pending.forEach(function (p) {
        if (p.requester === MY_USER) {
          out.push({ kind: 'pending', id: p.id, projectId: pid, title: '待我审批 · ' + p.version + ' → ' + releaseEnvName(p.to), sub: PROJECTS[pid].name + ' · ' + p.time, status: '待审批', statusKey: 'warn' });
        }
      });
      data.records.forEach(function (r) {
        if (r.operator === MY_USER) {
          out.push({ kind: 'record', id: r.id, projectId: pid, title: r.type + ' ' + r.version, sub: PROJECTS[pid].name + ' · ' + r.time, status: r.result, statusKey: r.result === '成功' ? 'ok' : 'warn' });
        }
      });
    });
    return out;
  }
  function myReqStatusKey(status) {
    if (status === '已验收') return 'ok';
    if (status === '待澄清' || status === '待验收') return 'warn';
    return 'info';
  }
  function myTodoItems(tasks, bugs, reqs) {
    var out = [];
    tasks.forEach(function (t) {
      if (t.statusKey === 'todo' || t.statusKey === 'review') {
        out.push({ type: '任务', status: t.status, statusKey: t.statusKey === 'review' ? 'warn' : '', title: t.title, sub: t.id + ' · ' + t.owner, action: 'task', id: t.id });
      }
    });
    bugs.forEach(function (b) {
      if (b.status === '待修复' || b.status === '处理中' || b.status === '待确认') {
        out.push({ type: 'Bug', status: b.status, statusKey: b.pill || 'warn', title: b.title, sub: b.id + ' · ' + b.module, action: 'bug', id: b.id });
      }
    });
    reqs.forEach(function (r) {
      if (r.status === '待澄清' || r.status === '待验收') {
        out.push({ type: '需求', status: r.status, statusKey: myReqStatusKey(r.status), title: r.title, sub: r.id + ' · ' + r.project, action: 'req', href: 'requirements.html#/requirements/' + r.id });
      }
    });
    return out;
  }
  function myActivityItems(bugs, reqs, releases) {
    var out = [];
    releases.slice(0, 3).forEach(function (it) {
      out.push({ tag: '发布', text: it.title, meta: it.sub });
    });
    bugs.forEach(function (b) {
      (b.history || []).forEach(function (h) {
        if (h[0] === MY_USER) out.push({ tag: 'Bug', text: h[0] + ' ' + h[1], meta: b.id + ' · ' + h[2] });
      });
    });
    reqs.forEach(function (r) {
      out.push({ tag: '需求', text: '更新了需求「' + r.title + '」', meta: r.id + ' · ' + agoLabel(r.ago) });
    });
    return out.slice(0, 8);
  }
  function myProjectList() {
    var out = [];
    Object.keys(PROJECTS).forEach(function (id) {
      if (PROJECTS[id].owner !== MY_USER) return;
      out.push({ id: id, name: PROJECTS[id].name, stage: PROJECTS[id].stage, eta: PROJECTS[id].eta, progress: PROJECTS[id].progress, owner: PROJECTS[id].owner, risk: PROJECTS[id].risk, riskClass: PROJECTS[id].riskClass });
    });
    return out;
  }
  function myPipelineList() {
    return pipelineAllRuns().slice(0, 5);
  }
  function myWorkload(tasks) {
    var hours = 0, spent = 0, doing = 0, done = 0;
    tasks.forEach(function (t) {
      var ex = taskExtra(t.id);
      hours += ex.hours || 0;
      spent += ex.spent || 0;
      if (t.statusKey === 'doing') doing++;
      if (t.statusKey === 'done') done++;
    });
    return { tasks: tasks.length, hours: hours, spent: spent, doing: doing, done: done, pct: hours ? Math.round(spent / hours * 100) : 0 };
  }
  function myMetrics(tasks, bugs, reqs, releases) {
    return {
      tasks: tasks.length,
      doneTasks: tasks.filter(function (t) { return t.statusKey === 'done'; }).length,
      bugs: bugs.length,
      openBugs: bugs.filter(function (b) { return b.status === '待修复' || b.status === '处理中'; }).length,
      reqs: reqs.length,
      doneReqs: reqs.filter(function (r) { return r.status === '已验收'; }).length,
      releases: releases.length,
      okReleases: releases.filter(function (x) { return x.kind === 'record' && x.status === '成功'; }).length
    };
  }
  function myMetricTile(label, value, sub) {
    return '<div class="my-metric"><span>' + label + '</span><b>' + value + '</b><small>' + sub + '</small></div>';
  }

  function myPanelBody(id, data) {
    if (id === 'tasks') {
      var tasks = data.tasks;
      var html = tasks.slice(0, 6).map(function (t) {
        var cls = t.statusKey === 'doing' ? 'info' : t.statusKey === 'review' ? 'warn' : t.statusKey === 'done' ? 'ok' : '';
        var req = getReq(t.req);
        return '<div class="my-row-wrap"><button class="my-row" data-task-open="' + t.id + '">' +
          '<span class="pill ' + cls + '"><i></i>' + escHTML(t.status) + '</span>' +
          '<span class="my-row-main"><b>' + escHTML(t.title) + '</b>' +
            '<small>' + t.id + ' · ' + (req ? req.id : escHTML(t.req)) + ' · ' + t.priority + '</small></span>' +
          '<span class="my-row-meta">' + escHTML(t.recent) + '</span></button>' +
          '<a class="my-row-edit" data-edit-link href="edit.html#/edit/task/' + t.id + '" target="_blank" rel="noopener" title="编辑任务">编辑</a></div>';
      }).join('');
      return { count: tasks.length, html: html || '<div class="my-empty">暂无分配给我的任务</div>' };
    }
    if (id === 'bugs') {
      var bugs = data.bugs;
      var bhtml = bugs.slice(0, 6).map(function (b) {
        return '<div class="my-row-wrap"><button class="my-row" data-bug-open="' + b.id + '">' +
          '<span class="pill ' + (b.pill || '') + '"><i></i>' + escHTML(b.status) + '</span>' +
          '<span class="my-row-main"><b>' + escHTML(b.title) + '</b>' +
            '<small>' + b.id + ' · ' + escHTML(b.module) + ' · ' + b.p + '</small></span>' +
          '<span class="my-row-meta">' + escHTML(b.updated) + '</span></button>' +
          '<a class="my-row-edit" data-edit-link href="edit.html#/edit/bug/' + b.id + '" target="_blank" rel="noopener" title="编辑 Bug">编辑</a></div>';
      }).join('');
      return { count: bugs.length, html: bhtml || '<div class="my-empty">暂无与我相关的 Bug</div>' };
    }
    if (id === 'reqs') {
      var reqs = data.reqs;
      var rhtml = reqs.slice(0, 6).map(function (r) {
        return '<div class="my-row-wrap"><a class="my-row" href="requirements.html#/requirements/' + r.id + '">' +
          '<span class="pill ' + myReqStatusKey(r.status) + '"><i></i>' + escHTML(r.status) + '</span>' +
          '<span class="my-row-main"><b>' + escHTML(r.title) + '</b>' +
            '<small>' + r.id + ' · ' + escHTML(r.project) + ' · ' + r.priority + '</small></span>' +
          '<span class="my-row-meta">' + agoLabel(r.ago) + '</span></a>' +
          '<a class="my-row-edit" data-edit-link href="edit.html#/edit/req/' + r.id + '" target="_blank" rel="noopener" title="编辑需求">编辑</a></div>';
      }).join('');
      return { count: reqs.length, html: rhtml || '<div class="my-empty">暂无我负责的需求</div>' };
    }
    if (id === 'todos') {
      var todos = data.todos;
      var thtml = todos.slice(0, 8).map(function (it) {
        var inner = '<span class="pill ' + it.statusKey + '"><i></i>' + escHTML(it.status) + '</span>' +
          '<span class="my-row-main"><b>' + escHTML(it.title) + '</b><small>' + escHTML(it.type) + ' · ' + escHTML(it.sub) + '</small></span>';
        var row;
        var editHref = '';
        if (it.action === 'task') {
          row = '<button class="my-row" data-task-open="' + it.id + '">' + inner + '</button>';
          editHref = 'edit.html#/edit/task/' + it.id;
        } else if (it.action === 'bug') {
          row = '<button class="my-row" data-bug-open="' + it.id + '">' + inner + '</button>';
          editHref = 'edit.html#/edit/bug/' + it.id;
        } else {
          row = '<a class="my-row" href="' + it.href + '">' + inner + '</a>';
          editHref = 'edit.html#/edit/req/' + it.id;
        }
        return '<div class="my-row-wrap">' + row +
          (editHref ? '<a class="my-row-edit" data-edit-link href="' + editHref + '" target="_blank" rel="noopener" title="编辑">编辑</a>' : '') +
          '</div>';
      }).join('');
      return { count: todos.length, html: thtml || '<div class="my-empty">暂无需要我处理的待办</div>' };
    }
    if (id === 'quick') {
      var quick = [
        ['#/project/1/tasks', '任务看板', '查看并推进任务'],
        ['#/project/1/bugs', 'Bug 工单', '处理缺陷与回归'],
        ['requirements.html#/requirements', '需求池', '澄清与验收需求'],
        ['release.html#/releases/1', '发起发布', '环境与发布审批'],
        ['#/pipelines', '流水线', '查看运行与日志'],
        ['#/ai', 'AI 工作台', '继续澄清与拆解']
      ];
      return { count: quick.length, hint: '常用入口', html: '<div class="my-quick-grid">' + quick.map(function (q) {
        return '<a class="my-quick" href="' + q[0] + '"><b>' + q[1] + '</b><span>' + q[2] + '</span></a>';
      }).join('') + '</div>' };
    }
    if (id === 'activity') {
      var acts = data.activity;
      return { count: acts.length, html: acts.map(function (a) {
        return '<div class="my-activity"><span class="my-activity-tag">' + escHTML(a.tag) + '</span>' +
          '<div class="my-row-main"><b>' + escHTML(a.text) + '</b><small>' + escHTML(a.meta) + '</small></div></div>';
      }).join('') || '<div class="my-empty">暂无最新动态</div>' };
    }
    if (id === 'projects') {
      var projects = data.projects;
      return { count: projects.length, html: projects.map(function (p) {
        return '<a class="my-project" href="#/project/' + p.id + '">' +
          '<div class="my-project-top"><b>' + escHTML(p.name) + '</b>' +
            '<span class="pill ' + p.riskClass + '"><i></i>' + escHTML(p.risk) + '</span></div>' +
          '<div class="my-project-meta">' + escHTML(p.stage) + ' · 负责人 ' + escHTML(p.owner) + ' · ETA ' + escHTML(p.eta) + '</div>' +
          '<div class="progress"><div class="track"><i style="width:' + p.progress + '%"></i></div><span>' + p.progress + '%</span></div>' +
        '</a>';
      }).join('') || '<div class="my-empty">暂无我负责的项目</div>' };
    }
    if (id === 'pipelines') {
      var runs = data.pipelines;
      return { count: runs.length, html: runs.map(function (run) {
        return '<a class="my-row" href="#/pipelines/' + run.id + '">' +
          '<span class="pill ' + run.statusKey + '"><i></i>' + escHTML(run.status) + '</span>' +
          '<span class="my-row-main"><b>#' + run.id + ' ' + escHTML(run.branch) + '</b>' +
            '<small>' + escHTML(run.project) + ' · ' + escHTML(run.duration) + ' · ' + escHTML(run.trigger) + '</small></span>' +
          '<span class="my-row-meta">' + escHTML(run.age) + '</span></a>';
      }).join('') || '<div class="my-empty">暂无流水线运行</div>' };
    }
    if (id === 'agents') {
      var agents = data.agents;
      return { count: agents.length, html: agents.map(function (a) {
        var task = a.taskId ? getTaskById(a.taskId) : null;
        return '<div class="my-row my-row-static">' +
          '<span class="my-agent-code">' + escHTML(a.code) + '</span>' +
          '<span class="my-row-main"><b>' + escHTML(a.name) + '</b>' +
            '<small>' + (task ? escHTML(task.title) : '暂无进行中的任务') + '</small></span>' +
          '<span class="pill ' + (a.statusKey || '') + '"><i></i>' + escHTML(a.status) + '</span></div>';
      }).join('') || '<div class="my-empty">暂无已接入的 Agent</div>' };
    }
    if (id === 'workload') {
      var w = data.workload;
      return { count: w.tasks, hint: w.hours + ' 人时',
        html: '<div class="my-metrics">' +
          '<div class="my-metric"><span>我的任务</span><b>' + w.tasks + '</b><small>进行中 ' + w.doing + ' · 已完成 ' + w.done + '</small></div>' +
          '<div class="my-metric"><span>已用工时</span><b>' + w.spent + ' / ' + w.hours + '</b><small>人时 · ' + w.pct + '%</small></div>' +
        '</div>' +
        '<div class="progress" style="margin-top:10px"><div class="track"><i style="width:' + w.pct + '%"></i></div><span>' + w.pct + '%</span></div>' };
    }
    if (id === 'metrics') {
      var m = data.metrics;
      return { count: m.tasks + m.bugs + m.reqs, hint: '概览', html: '<div class="my-metrics">' +
        myMetricTile('我的任务', m.tasks, '完成 ' + m.doneTasks + ' 项') +
        myMetricTile('我的 Bug', m.bugs, '待处理 ' + m.openBugs + ' 个') +
        myMetricTile('我的需求', m.reqs, '已验收 ' + m.doneReqs + ' 个') +
        myMetricTile('发布记录', m.releases, '成功 ' + m.okReleases + ' 次') +
      '</div>' };
    }
    var items = data.releases;
    var ihtml = items.slice(0, 6).map(function (it) {
      return '<a class="my-row" href="release.html#/releases/' + it.projectId + '">' +
        '<span class="pill ' + it.statusKey + '"><i></i>' + escHTML(it.status) + '</span>' +
        '<span class="my-row-main"><b>' + escHTML(it.title) + '</b><small>' + escHTML(it.sub) + '</small></span>' +
        '<span class="my-row-meta">' + it.id + '</span></a>';
    }).join('');
    return { count: items.length, html: ihtml || '<div class="my-empty">暂无我的发布或待审批记录</div>' };
  }

  function renderMyPage() {
    var root = document.getElementById('my-page');
    if (!root) return;
    var myTasks = myTaskList();
    var myBugs = myBugList();
    var myReqs = myReqList();
    var myReleases = myReleaseItems();
    var data = {
      tasks: myTasks,
      bugs: myBugs,
      reqs: myReqs,
      releases: myReleases,
      todos: myTodoItems(myTasks, myBugs, myReqs),
      activity: myActivityItems(myBugs, myReqs, myReleases),
      projects: myProjectList(),
      pipelines: myPipelineList(),
      agents: AGENT_DATA,
      workload: myWorkload(myTasks),
      metrics: myMetrics(myTasks, myBugs, myReqs, myReleases)
    };
    var customizer = '<div class="my-customizer" id="my-customizer" hidden>' +
      '<div class="my-customizer-head"><b>自定义面板</b>' +
        '<span class="hint">拖拽卡片可排序，右下角可拉伸尺寸，勾选控制显示</span>' +
        '<span style="margin-left:auto;display:flex;gap:10px">' +
          '<button class="link-btn" id="my-resize-reset">重置尺寸</button>' +
          '<button class="link-btn" id="my-customize-close">收起</button></span></div>' +
      '<div class="my-customizer-list">' + MY_PANEL_DEFS.map(function (def) {
        var visible = MY_PANEL_HIDDEN.indexOf(def.id) === -1;
        return '<label class="my-toggle"><input type="checkbox" data-my-panel-toggle="' + def.id + '"' +
          (visible ? ' checked' : '') + '> ' + def.title + '</label>';
      }).join('') + '</div></div>';

    var panels = MY_PANEL_ORDER.map(function (id) {
      var def = null;
      MY_PANEL_DEFS.forEach(function (d) { if (d.id === id) def = d; });
      if (!def) return '';
      var hidden = MY_PANEL_HIDDEN.indexOf(id) > -1;
      var body = myPanelBody(id, data);
      var size = MY_PANEL_SIZES[id];
      var sizeStyle = size ? ' style="width:' + Math.round(size.w) + 'px;height:' + Math.round(size.h) + 'px"' : '';
      return '<section class="card my-panel' + (hidden ? ' my-panel-hidden' : '') + '" data-panel="' + id + '" draggable="true"' + sizeStyle + '>' +
        '<div class="card-head my-panel-head">' +
          '<span class="my-drag" title="拖拽排序">⋮⋮</span>' +
          '<h3>' + def.title + '</h3>' +
          '<span class="hint">' + (body.hint != null ? body.hint : body.count + ' 项') + '</span>' +
          (def.link ? '<a class="my-panel-link" href="' + def.link + '">' + def.linkLabel + '</a>' : '') +
        '</div>' +
        '<div class="my-panel-body">' + body.html + '</div>' +
        '<span class="my-resize" title="拖拽调整大小，双击恢复默认"></span></section>';
    }).join('');

    root.innerHTML =
      '<div class="page-head"><div>' +
        '<h1>我的 <span class="pill info"><i></i>' + MY_USER + ' · 负责人</span></h1>' +
        '<p class="sub">我的任务、Bug、需求与发布审批 · 面板支持自定义</p></div>' +
        '<div class="release-head-actions">' +
          '<button class="btn" id="my-customize-btn">自定义面板</button>' +
          '<a class="btn" href="#/dashboard">返回工作台</a></div></div>' +
      customizer +
      '<div class="my-grid" id="my-grid">' + panels + '</div>';

    bindMyDrag();
  }

  function bindMyDrag() {
    var grid = document.getElementById('my-grid');
    if (!grid) return;
    Array.prototype.forEach.call(grid.querySelectorAll('.my-panel'), function (panel) {
      panel.addEventListener('dragstart', function (e) {
        panel.classList.add('dragging');
        try {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', panel.dataset.panel);
        } catch (err) { /* ignore */ }
      });
      panel.addEventListener('dragend', function () {
        panel.classList.remove('dragging');
        var order = [];
        Array.prototype.forEach.call(grid.querySelectorAll('.my-panel'), function (p) { order.push(p.dataset.panel); });
        MY_PANEL_ORDER = order;
        saveMyLayout();
      });
    });
    Array.prototype.forEach.call(grid.querySelectorAll('.my-resize'), function (handle) {
      var panel = handle.closest('.my-panel');
      handle.addEventListener('dragstart', function (e) { e.preventDefault(); });
      handle.addEventListener('pointerdown', function (e) {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        e.preventDefault();
        e.stopPropagation();
        var startX = e.clientX, startY = e.clientY;
        var rect = panel.getBoundingClientRect();
        var startW = rect.width, startH = rect.height;
        var maxW = grid.clientWidth;
        panel.draggable = false;
        document.body.classList.add('my-resizing');
        try { handle.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        function onMove(ev) {
          var w = Math.max(280, Math.min(maxW, startW + ev.clientX - startX));
          var h = Math.max(160, startH + ev.clientY - startY);
          panel.style.width = Math.round(w) + 'px';
          panel.style.height = Math.round(h) + 'px';
        }
        function onUp() {
          document.removeEventListener('pointermove', onMove);
          document.removeEventListener('pointerup', onUp);
          document.removeEventListener('pointercancel', onUp);
          document.body.classList.remove('my-resizing');
          panel.draggable = true;
          var r = panel.getBoundingClientRect();
          MY_PANEL_SIZES[panel.dataset.panel] = { w: Math.round(r.width), h: Math.round(r.height) };
          saveMyLayout();
        }
        document.addEventListener('pointermove', onMove);
        document.addEventListener('pointerup', onUp);
        document.addEventListener('pointercancel', onUp);
      });
      handle.addEventListener('dblclick', function () {
        delete MY_PANEL_SIZES[panel.dataset.panel];
        panel.style.width = '';
        panel.style.height = '';
        saveMyLayout();
      });
    });
    grid.addEventListener('dragover', function (e) {
      e.preventDefault();
      var dragging = grid.querySelector('.my-panel.dragging');
      if (!dragging) return;
      var best = null, bestDist = Infinity, before = true;
      Array.prototype.forEach.call(grid.querySelectorAll('.my-panel:not(.dragging)'), function (p) {
        if (p.classList.contains('my-panel-hidden')) return;
        var r = p.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var dist = Math.abs(e.clientX - cx) + Math.abs(e.clientY - cy);
        if (dist < bestDist) {
          bestDist = dist;
          best = p;
          before = (e.clientY < cy - 4) || (Math.abs(e.clientY - cy) <= r.height / 3 && e.clientX < cx);
        }
      });
      if (best) grid.insertBefore(dragging, before ? best : best.nextSibling);
    });
    grid.addEventListener('drop', function (e) { e.preventDefault(); });
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    if (e.target.closest('#my-customize-btn')) {
      var box = document.getElementById('my-customizer');
      if (box) box.hidden = !box.hidden;
      return;
    }
    if (e.target.closest('#my-customize-close')) {
      var box2 = document.getElementById('my-customizer');
      if (box2) box2.hidden = true;
      return;
    }
    if (e.target.closest('#my-resize-reset')) {
      MY_PANEL_SIZES = {};
      saveMyLayout();
      renderMyPage();
    }
  });

  document.addEventListener('change', function (e) {
    var cb = e.target && e.target.closest ? e.target.closest('[data-my-panel-toggle]') : null;
    if (!cb) return;
    var id = cb.dataset.myPanelToggle;
    if (cb.checked) {
      MY_PANEL_HIDDEN = MY_PANEL_HIDDEN.filter(function (x) { return x !== id; });
    } else if (MY_PANEL_HIDDEN.indexOf(id) === -1) {
      MY_PANEL_HIDDEN.push(id);
    }
    var panel = document.querySelector('.my-panel[data-panel="' + id + '"]');
    if (panel) panel.classList.toggle('my-panel-hidden', !cb.checked);
    saveMyLayout();
  });

  // ===== 头像菜单 / 退出登录 =====
  var logoutModalReady = false;
  function ensureLogoutModal() {
    if (logoutModalReady) return document.getElementById('logout-modal');
    var modal = document.createElement('div');
    modal.id = 'logout-modal';
    modal.className = 'release-modal';
    modal.hidden = true;
    modal.innerHTML =
      '<div class="release-modal-backdrop" data-logout-close></div>' +
      '<div class="release-modal-panel" role="dialog" aria-modal="true" aria-labelledby="logout-title">' +
        '<div class="release-modal-head"><div><h2 id="logout-title">退出登录</h2>' +
          '<span class="hint">退出后将返回登录页，演示数据会保留</span></div>' +
          '<button class="icon-btn" data-logout-close aria-label="关闭">✕</button></div>' +
        '<div class="release-modal-body"><p class="release-modal-text">确认退出当前账号（张明）？</p></div>' +
        '<div class="release-modal-foot">' +
          '<button class="btn" data-logout-close>取消</button>' +
          '<button class="btn primary" data-logout-confirm>确认退出</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);
    logoutModalReady = true;
    return modal;
  }
  function openLogoutConfirm() {
    var modal = ensureLogoutModal();
    if (!modal) return;
    modal.hidden = false;
    syncBodyScroll();
  }
  function closeLogoutConfirm() {
    var modal = document.getElementById('logout-modal');
    if (modal) modal.hidden = true;
    syncBodyScroll();
  }
  function doLogout() {
    try { window.localStorage.removeItem('crm.auth.v1'); } catch (e) { /* ignore */ }
    window.location.href = 'login.html';
  }

  function initAvatarMenu() {
    if (!window.__logoutBound) {
      window.__logoutBound = true;
      document.addEventListener('click', function (e) {
        if (!e.target.closest) return;
        if (e.target.closest('[data-logout-close]')) { closeLogoutConfirm(); return; }
        if (e.target.closest('[data-logout-confirm]')) { doLogout(); }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        var modal = document.getElementById('logout-modal');
        if (modal && !modal.hidden) closeLogoutConfirm();
      });
    }
    document.querySelectorAll('.top-actions .avatar').forEach(function (avatar) {
      if (avatar.dataset.menuReady) return;
      avatar.dataset.menuReady = '1';
      avatar.setAttribute('role', 'button');
      avatar.setAttribute('tabindex', '0');
      avatar.setAttribute('aria-haspopup', 'menu');
      avatar.setAttribute('aria-expanded', 'false');
      var wrap = document.createElement('div');
      wrap.className = 'avatar-menu-wrap';
      avatar.parentNode.insertBefore(wrap, avatar);
      wrap.appendChild(avatar);
      var menu = document.createElement('div');
      menu.className = 'avatar-menu';
      menu.setAttribute('role', 'menu');
      menu.hidden = true;
      menu.innerHTML =
        '<div class="am-head"><span class="am-avatar">张</span><div><b>张明</b><span>研发负责人 · 企业级 CRM 重构</span></div></div>' +
        '<a class="am-item" role="menuitem" href="#/my"><span>我的</span><kbd>个人工作台</kbd></a>' +
        '<a class="am-item" role="menuitem" href="#/settings"><span>设置</span></a>' +
        '<div class="am-sep" role="separator"></div>' +
        '<button class="am-item am-logout" type="button" role="menuitem">退出登录</button>';
      wrap.appendChild(menu);
      function closeMenu() {
        menu.hidden = true;
        avatar.setAttribute('aria-expanded', 'false');
      }
      function openMenu() {
        menu.hidden = false;
        avatar.setAttribute('aria-expanded', 'true');
      }
      avatar.addEventListener('click', function (e) {
        e.stopPropagation();
        if (menu.hidden) openMenu(); else closeMenu();
      });
      avatar.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (menu.hidden) openMenu(); else closeMenu();
        }
      });
      menu.addEventListener('click', function (e) {
        var logout = e.target.closest('.am-logout');
        if (logout) {
          closeMenu();
          openLogoutConfirm();
          return;
        }
        if (e.target.closest('.am-item')) closeMenu();
      });
      document.addEventListener('click', function (e) {
        if (!wrap.contains(e.target)) closeMenu();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeMenu();
      });
      window.addEventListener('hashchange', closeMenu);
    });
  }

  // ===== 知识库 =====
  var KB_CATEGORIES = [
    { id: 'docs', name: '项目文档', desc: '需求、架构、接口与测试资料' },
    { id: 'spec', name: '编码规范', desc: '前后端与提交协作规范' },
    { id: 'code', name: '历史代码索引', desc: '核心模块与文件定位' },
    { id: 'ops', name: '工单沉淀', desc: '常见问题与复盘记录' },
    { id: 'adr', name: '架构决策', desc: 'ADR 与技术方案记录' }
  ];
  var KB_ARTICLES = [
    {
      id: 'K-101', cat: 'docs', title: '需求澄清与验收标准编写指南',
      summary: '从业务目标、边界条件到验收标准的完整澄清流程，附可直接套用的模板。',
      tags: ['需求', '验收', '模板'], author: '李娜', updated: '12/08', read: 6,
      related: ['K-102', 'K-501'],
      body: [
        { h: '适用范围', p: ['所有进入开发前的需求都应完成澄清，并沉淀可执行的验收标准。适用于企业级 CRM 重构中的功能需求、接口需求与数据需求。'] },
        { h: '澄清流程', list: ['明确目标用户与核心场景，避免描述实现方式。', '逐条确认边界条件：异常、超时、重复提交与无权限。', '与负责人、测试共同确认验收标准，确保可验证。'] },
        { h: '验收标准示例', code: '当用户导入超过 10MB 的 xlsx 时：\n- 页面提示文件过大并阻止上传\n- 不产生任何导入任务\n- 审计日志记录失败原因' }
      ]
    },
    {
      id: 'K-102', cat: 'docs', title: '项目架构与模块边界说明',
      summary: '前端页面、BFF、领域服务与数据层的职责划分，以及跨模块调用约束。',
      tags: ['架构', '模块边界'], author: '张明', updated: '12/06', read: 8,
      related: ['K-101', 'K-401'],
      body: [
        { h: '分层结构', list: ['前端：页面与组件只依赖 BFF 接口。', 'BFF：聚合领域服务，处理鉴权与降级。', '领域服务：客户、商机、合同、权限四个边界。', '数据层：按领域拆库，禁止跨领域直接查询。'] },
        { h: '约束', p: ['跨领域数据通过事件或 BFF 聚合获取；禁止在领域中直接访问其他领域的表。'] },
        { h: '新增模块检查项', list: ['是否属于已有领域边界？', '是否新增跨领域依赖？', '是否需要补充权限与审计？'] }
      ]
    },
    {
      id: 'K-103', cat: 'docs', title: '客户导入接口与字段映射说明',
      summary: '导入接口的请求结构、字段映射规则、校验错误码与失败行下载方式。',
      tags: ['接口', '导入', '字段映射'], author: '陈涛', updated: '12/09', read: 7,
      related: ['K-501', 'K-301'],
      body: [
        { h: '接口', code: 'POST /api/customer/import\nContent-Type: multipart/form-data\n\nfile: xlsx（≤ 10MB）\nmapping: JSON 字符串' },
        { h: '字段映射', p: ['标准字段支持自动匹配，自定义字段需手动映射；映射配置在导入流程中必须深拷贝，避免被后续步骤覆盖。'] },
        { h: '错误码', list: ['IMPORT_FILE_TOO_LARGE：文件超过 10MB。', 'IMPORT_MAPPING_INVALID：字段映射缺失或非法。', 'IMPORT_ROW_INVALID：行级校验失败，可下载失败行。'] }
      ]
    },
    {
      id: 'K-201', cat: 'spec', title: '前端编码规范（CRM）',
      summary: '组件拆分、命名、状态管理与样式约束，统一 CRM 前端实现习惯。',
      tags: ['前端', '规范'], author: '张明', updated: '12/05', read: 5,
      related: ['K-202', 'K-301'],
      body: [
        { h: '组件', list: ['页面组件负责取数与排版，展示组件保持无副作用。', '组件文件名使用 PascalCase，工具函数使用 camelCase。', '同一页面内的临时状态不放入全局 store。'] },
        { h: '样式', p: ['优先使用设计令牌（CSS 变量），禁止硬编码品牌色；新增全局样式需在评审中说明。'] },
        { h: '提交前检查', list: ['无 console.log 遗留', '关键交互补空状态与加载态', '大表格接入分页或虚拟滚动'] }
      ]
    },
    {
      id: 'K-202', cat: 'spec', title: '后端接口与错误码规范',
      summary: 'REST 接口设计、统一响应结构、错误码分段与审计字段要求。',
      tags: ['后端', '接口', '错误码'], author: '王磊', updated: '12/04', read: 6,
      related: ['K-201', 'K-103'],
      body: [
        { h: '响应结构', code: '{ "code": "OK", "data": {}, "traceId": "..." }' },
        { h: '错误码分段', list: ['0：成功', '4xxxx：客户端参数与权限错误', '5xxxx：服务端与依赖错误'] },
        { h: '审计', p: ['涉及导出、权限变更、发布操作必须写入审计日志，包含操作人、对象、结果与 traceId。'] }
      ]
    },
    {
      id: 'K-203', cat: 'spec', title: 'Git 分支、提交与评审流程',
      summary: '分支命名、提交信息格式、PR 评审与合并策略。',
      tags: ['Git', '评审'], author: '张明', updated: '12/03', read: 4,
      related: ['K-202', 'K-502'],
      body: [
        { h: '分支', p: ['功能分支从 main 拉出，命名 feature/<需求号>-<简述>；修复分支使用 fix/<Bug号>。'] },
        { h: '提交信息', code: 'feat(import): 支持失败行下载\nfix(permission): 修正部门过滤条件' },
        { h: '评审', list: ['至少 1 名代码审查员通过。', '涉及权限与导入的改动需补充回归用例。', 'PR 合并后自动触发流水线。'] }
      ]
    },
    {
      id: 'K-301', cat: 'code', title: '客户列表前端模块索引',
      summary: '客户列表现有组件、筛选、分页、自定义列与视图配置的代码位置。',
      tags: ['前端', '代码索引', '客户'], author: '张明', updated: '12/07', read: 5,
      related: ['K-201', 'K-302'],
      body: [
        { h: '模块定位', list: ['页面入口：src/pages/customer/list。', '筛选与分页：src/features/customer/filters。', '自定义列与视图：src/features/customer/views。'] },
        { h: '修改建议', p: ['新增列配置需同步更新视图保存结构与后端接口字段，避免刷新后丢失。'] }
      ]
    },
    {
      id: 'K-302', cat: 'code', title: '权限与数据隔离服务索引',
      summary: '部门隔离、字段级脱敏与跨部门审批相关的服务与调用链。',
      tags: ['权限', '代码索引', '后端'], author: '王磊', updated: '12/06', read: 6,
      related: ['K-401', 'K-501'],
      body: [
        { h: '核心文件', list: ['permission/service.ts：统一构建数据过滤条件。', 'permission/policy.ts：角色与字段级策略。', 'audit/logger.ts：权限变更与导出审计。'] },
        { h: '常见陷阱', p: ['部门层级条件只能构建一次；重复拼接会导致查询结果为空。'] }
      ]
    },
    {
      id: 'K-401', cat: 'ops', title: '常见问题：权限过滤返回空结果',
      summary: '非管理员查询本部门客户返回空的定位过程与修复方案。',
      tags: ['Bug', '权限', '复盘'], author: '测试工程师 Agent', updated: '12/08', read: 4,
      related: ['K-302', 'K-402'],
      body: [
        { h: '现象', p: ['权限隔离上线后，非管理员账号查询本部门客户返回 200，但 data 为空数组。'] },
        { h: '原因', p: ['权限过滤 SQL 中 department_id 条件被拼接两次，第二次使用了未初始化的上级部门 ID。'] },
        { h: '修复', list: ['在 service 层统一构建过滤条件，只拼接一次。', '补充部门层级回归用例与空结果断言。', '回滚后重新验证跨部门共享审批。'] }
      ]
    },
    {
      id: 'K-402', cat: 'ops', title: '生产回滚复盘：合同提醒任务',
      summary: '合同提醒任务堆积导致发送异常的复盘、回滚决策与后续改进。',
      tags: ['发布', '回滚', '复盘'], author: '王磊', updated: '12/08', read: 5,
      related: ['K-401', 'K-502'],
      body: [
        { h: '时间线', list: ['11:00 监控发现提醒任务积压。', '11:02 回滚到 v1.1.0 并恢复发送。', '11:20 确认队列消费恢复、无重复发送。'] },
        { h: '改进项', list: ['提醒任务增加积压告警阈值。', '发布前补充队列容量评估。', '将本次复盘沉淀到工单知识库。'] }
      ]
    },
    {
      id: 'K-501', cat: 'adr', title: 'ADR-001 采用字段级权限模型',
      summary: '为何选择字段级权限而非仅角色权限，以及实现与迁移策略。',
      tags: ['ADR', '权限', '架构'], author: '张明', updated: '12/02', read: 7,
      related: ['K-502', 'K-302'],
      body: [
        { h: '背景', p: ['客户数据包含手机号与合同金额等敏感字段，仅靠角色权限无法满足按部门与字段的差异化要求。'] },
        { h: '决策', p: ['采用角色 + 数据范围 + 字段级策略的组合模型，由权限服务统一计算可见字段。'] },
        { h: '影响', list: ['查询接口需返回字段级可见性。', '导出需复用同一策略判断。', '审计日志记录字段级脱敏行为。'] }
      ]
    },
    {
      id: 'K-502', cat: 'adr', title: 'ADR-002 发布审批与回滚策略',
      summary: '生产发布必须审批、发布记录可追溯，以及回滚目标版本的选择规则。',
      tags: ['ADR', '发布', '回滚'], author: '李娜', updated: '12/07', read: 5,
      related: ['K-402', 'K-203'],
      body: [
        { h: '决策', list: ['生产发布必须经过至少 1 名负责人审批。', '每次发布生成发布单并关联版本、环境与变更说明。', '回滚目标默认为该环境最近一次不同版本的成功发布。'] },
        { h: '约束', p: ['回滚前需完成影响评估；回滚操作写入发布记录与审计日志。'] }
      ]
    }
  ];
  var KB_EXTRA_ARTICLES = [
    {
      id: 'K-601', project: '2', cat: 'docs', title: '工单流转与 SLA 计时说明',
      summary: '多渠道建单、分配规则、SLA 计时暂停与超时升级的完整说明。',
      tags: ['工单', 'SLA', '流转'], author: '李娜', updated: '12/08', read: 5,
      related: ['K-602', 'K-603'],
      body: [
        { h: '主流程', list: ['多渠道建单 → 自动分配 → 处理中 → 待客户确认 → 关闭。', '分配规则按技能组与负载均衡，支持手动改派。', '关单后自动生成满意度评价任务。'] },
        { h: 'SLA 计时', p: ['首次响应与解决时限按优先级配置；等待客户回复时暂停计时，恢复后继续累计。'] },
        { h: '超时升级', list: ['超时 10 分钟通知组长。', '超时 30 分钟升级至负责人并触发告警。'] }
      ]
    },
    {
      id: 'K-602', project: '2', cat: 'spec', title: '客服工作台前端规范',
      summary: '工作台布局、快捷回复、会话与工单联动的前端实现约束。',
      tags: ['前端', '工作台', '规范'], author: '陈涛', updated: '12/06', read: 4,
      related: ['K-601', 'K-603'],
      body: [
        { h: '布局', p: ['左侧会话列表固定 320px，右侧为工单详情与快捷回复；窄屏下会话列表可折叠。'] },
        { h: '交互', list: ['切换会话时保留滚动位置。', '快捷回复插入前需二次确认。', '未保存草稿自动暂存到本地。'] },
        { h: '埋点', p: ['关键操作统一上报 workbench_action，参数包含会话 ID 与工单 ID。'] }
      ]
    },
    {
      id: 'K-603', project: '2', cat: 'ops', title: '工单超时升级复盘',
      summary: '一次 SLA 超时未升级的定位过程与改进措施。',
      tags: ['复盘', 'SLA', '告警'], author: '测试工程师 Agent', updated: '12/05', read: 3,
      related: ['K-601', 'K-602'],
      body: [
        { h: '现象', p: ['高优先级工单超过 30 分钟未升级，客户投诉后才发现。'] },
        { h: '原因', p: ['升级任务依赖定时扫描，扫描间隔 10 分钟且失败无重试。'] },
        { h: '改进', list: ['升级改为事件驱动。', '补充失败重试与告警。', '增加超时工单看板。'] }
      ]
    },
    {
      id: 'K-701', project: '3', cat: 'docs', title: '购物车与结算流程说明',
      summary: '加购、优惠计算、库存校验与支付回调的端到端流程。',
      tags: ['购物车', '结算', '支付'], author: '陈涛', updated: '12/09', read: 6,
      related: ['K-702', 'K-703'],
      body: [
        { h: '主流程', list: ['加购 → 选中商品 → 优惠计算 → 库存校验 → 创建订单 → 支付。', '结算页支持地址、配送方式与发票信息修改。'] },
        { h: '边界', p: ['库存不足需在下单前提示；优惠券失效需重新计算并明确告知用户。'] },
        { h: '幂等', p: ['创建订单与支付回调均需幂等键，避免重复下单与重复入账。'] }
      ]
    },
    {
      id: 'K-702', project: '3', cat: 'spec', title: '小程序组件与埋点规范',
      summary: '组件目录、样式隔离、分包策略与埋点命名约定。',
      tags: ['小程序', '组件', '埋点'], author: '张明', updated: '12/07', read: 5,
      related: ['K-701', 'K-703'],
      body: [
        { h: '组件', list: ['基础组件放 components/base。', '业务组件按域拆分。', '跨分包组件避免引用页面状态。'] },
        { h: '样式', p: ['使用 rpx 与设计令牌，禁止在页面内覆盖组件内部结构。'] },
        { h: '埋点', p: ['事件名使用「页面_动作」，参数包含商品 ID、来源与实验分组。'] }
      ]
    },
    {
      id: 'K-703', project: '3', cat: 'code', title: '支付回调模块索引',
      summary: '支付回调验签、订单状态机与对账任务的代码位置。',
      tags: ['支付', '代码索引', '后端'], author: '王磊', updated: '12/06', read: 4,
      related: ['K-701', 'K-702'],
      body: [
        { h: '核心文件', list: ['pay/callback.ts：验签与幂等处理。', 'order/state.ts：订单状态机。', 'job/reconcile.ts：对账任务。'] },
        { h: '注意', p: ['回调必须先验签再查单，状态流转只允许单向推进。'] }
      ]
    },
    {
      id: 'K-801', project: '4', cat: 'docs', title: '指标口径与数据集说明',
      summary: '核心指标的统计口径、维度与数据集依赖关系。',
      tags: ['指标', '数据集', '口径'], author: '周敏', updated: '12/08', read: 6,
      related: ['K-802', 'K-803'],
      body: [
        { h: '核心指标', list: ['GMV 按支付成功口径统计。', '活跃用户按自然日去重。', '退款率按订单维度统计。'] },
        { h: '维度', p: ['统一使用日期、渠道、品类三级维度，避免报表间口径漂移。'] },
        { h: '数据集', p: ['明细层保留原始事件，汇总层按天预聚合。'] }
      ]
    },
    {
      id: 'K-802', project: '4', cat: 'spec', title: '报表查询性能规范',
      summary: '大表查询、分页、缓存与导出任务的性能约束。',
      tags: ['报表', '性能', '规范'], author: '孙悦', updated: '12/05', read: 5,
      related: ['K-801', 'K-803'],
      body: [
        { h: '查询', list: ['单次查询时间范围不超过 90 天。', '大结果集必须分页。', '禁止 select *。'] },
        { h: '缓存', p: ['汇总指标缓存 5 分钟；导出任务异步执行并限制并发。'] },
        { h: '监控', p: ['慢查询超过 3 秒记录 traceId 并告警。'] }
      ]
    },
    {
      id: 'K-803', project: '4', cat: 'adr', title: 'ADR-003 指标层建模方案',
      summary: '选择宽表预聚合而非实时关联的决策与影响。',
      tags: ['ADR', '建模', '指标'], author: '周敏', updated: '12/02', read: 4,
      related: ['K-801', 'K-802'],
      body: [
        { h: '背景', p: ['报表查询依赖多表关联，响应时间波动大。'] },
        { h: '决策', p: ['采用指标宽表预聚合，按天增量更新，明细查询走明细层。'] },
        { h: '影响', list: ['指标口径需统一维护。', '新增维度需评估宽表膨胀。', '回溯任务需支持重跑。'] }
      ]
    }
  ];
  KB_EXTRA_ARTICLES.forEach(function (a) { KB_ARTICLES.push(a); });

  var KB_PROJECT_IDS = ['1', '2', '3', '4'];
  var kbActiveCat = 'all';
  var kbProject = '1';
  var KB_PAGE_SIZE = 6;
  var kbPage = 1;

  function kbFind(id) {
    for (var i = 0; i < KB_ARTICLES.length; i++) if (KB_ARTICLES[i].id === id) return KB_ARTICLES[i];
    return null;
  }
  function kbCat(id) {
    for (var i = 0; i < KB_CATEGORIES.length; i++) if (KB_CATEGORIES[i].id === id) return KB_CATEGORIES[i];
    return null;
  }
  function kbArticles(cat, project) {
    var pid = project || kbProject;
    return KB_ARTICLES.filter(function (a) {
      return (a.project || '1') === pid && (cat === 'all' || a.cat === cat);
    });
  }

  // 导入的文档持久化，保证新标签页打开详情时仍可读取
  var KB_IMPORT_KEY = 'crm.kbImports.v1';
  var kbImported = lsGet(KB_IMPORT_KEY);
  if (!Array.isArray(kbImported)) kbImported = [];
  kbImported = kbImported.filter(function (a) { return a && a.id && a.title; });
  kbImported.slice().reverse().forEach(function (a) {
    if (!KB_ARTICLES.some(function (x) { return x.id === a.id; })) KB_ARTICLES.unshift(a);
  });
  var kbImportSeq = 900 + kbImported.length;
  var kbImportMode = 'file';

  function kbFormatSize(n) {
    if (n >= 1024 * 1024) return (n / 1024 / 1024).toFixed(1) + ' MB';
    if (n >= 1024) return Math.round(n / 1024) + ' KB';
    return n + ' B';
  }

  function kbSetImportMode(mode) {
    kbImportMode = mode;
    document.querySelectorAll('[data-kb-import-tab]').forEach(function (b) {
      var on = b.dataset.kbImportTab === mode;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    document.querySelectorAll('[data-kb-import-pane]').forEach(function (p) {
      p.hidden = p.dataset.kbImportPane !== mode;
    });
  }

  function kbResetFile() {
    var chip = document.getElementById('kb-file-chip');
    if (chip) { chip.hidden = true; chip.innerHTML = ''; }
    var input = document.getElementById('kb-file-input');
    if (input) input.value = '';
    var prev = document.getElementById('kb-preview');
    if (prev) prev.hidden = true;
    var confirm = document.getElementById('kb-import-confirm');
    if (confirm) confirm.disabled = true;
    var note = document.getElementById('kb-import-note');
    if (note) note.textContent = '选择文件后自动解析';
  }

  function kbOpenImport() {
    var modal = document.getElementById('kb-import-modal');
    if (!modal) return;
    kbSetImportMode('file');
    kbResetFile();
    var link = document.getElementById('kb-link-url');
    if (link) link.value = '';
    var title = document.getElementById('kb-import-title-input');
    if (title) title.value = '';
    var summary = document.getElementById('kb-import-summary');
    if (summary) summary.value = '';
    var tags = document.getElementById('kb-import-tags');
    if (tags) tags.value = '';
    var cat = document.getElementById('kb-import-cat');
    if (cat) cat.innerHTML = KB_CATEGORIES.map(function (c) {
      return '<option value="' + c.id + '">' + c.name + '</option>';
    }).join('');
    var project = document.getElementById('kb-import-project');
    if (project) project.value = (PROJECTS[kbProject] || {}).name || '';
    modal.hidden = false;
    syncBodyScroll();
  }

  function kbCloseImport() {
    var modal = document.getElementById('kb-import-modal');
    if (modal) modal.hidden = true;
    syncBodyScroll();
  }

  function kbShowPreview(data) {
    var title = document.getElementById('kb-import-title-input');
    if (title) title.value = data.title || '';
    var summary = document.getElementById('kb-import-summary');
    if (summary) summary.value = data.summary || '';
    var tags = document.getElementById('kb-import-tags');
    if (tags) tags.value = data.tags || '导入';
    var project = document.getElementById('kb-import-project');
    if (project) project.value = (PROJECTS[kbProject] || {}).name || '';
    var prev = document.getElementById('kb-preview');
    if (prev) prev.hidden = false;
    var confirm = document.getElementById('kb-import-confirm');
    if (confirm) confirm.disabled = !(data.title || '').trim();
    var note = document.getElementById('kb-import-note');
    if (note) note.textContent = '解析完成，确认后写入当前项目知识库';
  }

  function kbHandleFile(file) {
    if (!file) return;
    if (!/\.(md|txt|pdf|docx)$/i.test(file.name)) {
      showToast('仅支持 .md / .txt / .pdf / .docx 文件');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      showToast('文件超过 20MB，无法导入');
      return;
    }
    var chip = document.getElementById('kb-file-chip');
    if (chip) {
      chip.hidden = false;
      chip.innerHTML = '<b>' + escHTML(file.name) + '</b><span>' + kbFormatSize(file.size) + '</span>' +
        '<button type="button" data-kb-file-remove aria-label="移除文件">✕</button>';
    }
    var baseTitle = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim() || '未命名文档';
    var fallback = '从文件「' + file.name + '」导入，已解析正文并提取标题与摘要。';
    if (/\.(md|txt)$/i.test(file.name) && window.FileReader) {
      var reader = new FileReader();
      reader.onload = function () {
        var text = String(reader.result || '');
        var h = text.match(/^\s*#\s+(.+)$/m);
        var plain = text.replace(/^#+\s+/gm, '').replace(/\s+/g, ' ').trim();
        kbShowPreview({
          title: h ? h[1].trim() : baseTitle,
          summary: plain.slice(0, 120) || fallback,
          tags: '导入'
        });
      };
      reader.readAsText(file);
    } else {
      kbShowPreview({ title: baseTitle, summary: fallback, tags: '导入' });
    }
  }

  function kbParseLink() {
    var input = document.getElementById('kb-link-url');
    var url = input ? input.value.trim() : '';
    if (!/^https?:\/\//i.test(url)) {
      showToast('请输入以 http(s):// 开头的文档链接');
      return;
    }
    var path = url.replace(/[?#].*$/, '').split('/').filter(Boolean).pop() || '外部文档';
    var title = '';
    try { title = decodeURIComponent(path); } catch (err) { title = path; }
    title = title.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim() || '外部文档';
    kbShowPreview({
      title: title,
      summary: '从链接 ' + url + ' 导入，已提取标题与正文摘要（原型模拟）。',
      tags: '链接导入'
    });
  }

  function kbConfirmImport() {
    var titleEl = document.getElementById('kb-import-title-input');
    var title = titleEl ? titleEl.value.trim() : '';
    if (!title) { showToast('请填写文档标题'); return; }
    var catEl = document.getElementById('kb-import-cat');
    var cat = catEl && catEl.value ? catEl.value : 'docs';
    var summaryEl = document.getElementById('kb-import-summary');
    var summary = summaryEl && summaryEl.value.trim() ? summaryEl.value.trim() : '导入文档，暂无摘要。';
    var tagsEl = document.getElementById('kb-import-tags');
    var tags = (tagsEl ? tagsEl.value : '').split(/[,，]/).map(function (t) { return t.trim(); }).filter(Boolean).slice(0, 5);
    if (!tags.length) tags = ['导入'];
    var id = 'K-' + (++kbImportSeq);
    while (kbFind(id)) id = 'K-' + (++kbImportSeq);
    var article = {
      id: id, project: kbProject, cat: cat, title: title, summary: summary,
      tags: tags, author: '张明', updated: '刚刚', read: 1, related: [],
      body: [
        { h: '导入内容', p: [summary] },
        { h: '来源', p: ['该文档通过知识库导入功能添加，可继续编辑补充正文与标签。'] }
      ]
    };
    KB_ARTICLES.unshift(article);
    kbImported.unshift(article);
    lsSet(KB_IMPORT_KEY, kbImported);
    kbCloseImport();
    kbActiveCat = 'all';
    kbPage = 1;
    renderKnowledgePage();
    showToast('已导入《' + title + '》');
  }

  function renderKnowledgePage() {
    var root = document.getElementById('knowledge-page');
    if (!root) return;
    var list = kbArticles(kbActiveCat);
    var total = kbArticles('all').length;
    var catCount = KB_CATEGORIES.filter(function (c) { return kbArticles(c.id).length > 0; }).length;
    var totalPages = Math.max(1, Math.ceil(list.length / KB_PAGE_SIZE));
    if (kbPage > totalPages) kbPage = totalPages;
    if (kbPage < 1) kbPage = 1;
    var catBtns = [{ id: 'all', name: '全部文章', desc: '按更新时间浏览全部知识' }].concat(KB_CATEGORIES).map(function (c) {
      var count = kbArticles(c.id).length;
      return '<button class="kb-cat' + (kbActiveCat === c.id ? ' active' : '') + '" data-kb-cat="' + c.id + '">' +
        '<span class="kb-cat-main"><b>' + c.name + '</b><small>' + c.desc + '</small></span>' +
        '<span class="kb-cat-count">' + count + '</span></button>';
    }).join('');
    var activeName = kbActiveCat === 'all' ? '全部文章' : (kbCat(kbActiveCat) || { name: '全部文章' }).name;
    var pageList = list.slice((kbPage - 1) * KB_PAGE_SIZE, kbPage * KB_PAGE_SIZE);
    var items = pageList.map(function (a) {
      var cat = kbCat(a.cat) || { name: a.cat };
      return '<a class="kb-item" href="knowledge.html#/knowledge/' + a.id + '" target="_blank" rel="noopener">' +
        '<span class="kb-item-code">' + a.id.replace('K-', 'K') + '</span>' +
        '<span class="kb-item-main"><span class="kb-item-title">' + escHTML(a.title) + '</span>' +
          '<span class="kb-item-summary">' + escHTML(a.summary) + '</span>' +
          '<span class="kb-item-meta">' + escHTML(cat.name) + ' · ' + escHTML(a.author) + ' · 更新于 ' + escHTML(a.updated) + ' · 阅读 ' + a.read + ' 分钟</span>' +
          '<span class="kb-tags">' + a.tags.map(function (t) { return '<span class="kb-tag">' + escHTML(t) + '</span>'; }).join('') + '</span>' +
        '</span>' +
        '<span class="kb-item-open">阅读 ↗</span></a>';
    }).join('');
    var projectOptions = KB_PROJECT_IDS.map(function (id) {
      return '<option value="' + id + '"' + (id === kbProject ? ' selected' : '') + '>' +
        escHTML((PROJECTS[id] || {}).name || id) + '</option>';
    }).join('');
    var pageBtns = '';
    for (var p = 1; p <= totalPages; p++) {
      pageBtns += '<button class="kb-page-btn' + (p === kbPage ? ' active' : '') + '" data-kb-page="' + p + '">' + p + '</button>';
    }
    var pager = '<div class="kb-pager">' +
      '<span class="kb-pager-info">共 ' + list.length + ' 篇 · 第 ' + kbPage + ' / ' + totalPages + ' 页</span>' +
      '<div class="kb-pager-actions">' +
        '<button class="kb-page-btn" data-kb-page="' + (kbPage - 1) + '"' + (kbPage <= 1 ? ' disabled' : '') + '>上一页</button>' +
        pageBtns +
        '<button class="kb-page-btn" data-kb-page="' + (kbPage + 1) + '"' + (kbPage >= totalPages ? ' disabled' : '') + '>下一页</button>' +
      '</div></div>';
    root.innerHTML =
      '<div class="page-head"><div>' +
        '<h1>知识库</h1>' +
        '<p class="sub">项目文档、编码规范、历史代码索引与工单沉淀 · 供团队与 Agent 检索使用</p></div>' +
        '<div class="release-head-actions">' +
          '<select class="select kb-project-select" id="kb-project-select" aria-label="切换项目">' + projectOptions + '</select>' +
          '<span class="hint">共 ' + total + ' 篇 · ' + catCount + ' 个分类</span>' +
          '<button class="btn primary" data-kb-import>＋ 导入文档</button></div>' +
      '</div>' +
      '<div class="kb-layout">' +
        '<aside class="card kb-side"><div class="card-head"><h3>目录</h3></div>' +
          '<div class="kb-cats">' + catBtns + '</div></aside>' +
        '<div class="card kb-list-card"><div class="card-head"><h3>' + escHTML(activeName) + '</h3>' +
          '<span class="hint">' + list.length + ' 篇</span></div>' +
          '<div class="kb-list">' + (items || '<div class="kb-empty">该分类下暂无文档</div>') + '</div>' +
          pager +
        '</div>' +
      '</div>';
  }

  function renderKnowledgeArticle(id) {
    var root = document.getElementById('knowledge-page');
    if (!root) return;
    var art = kbFind(id);
    if (!art) {
      root.innerHTML = '<div class="task-detail-wrap"><div class="task-detail-back"><a href="knowledge.html#/knowledge">← 返回知识库</a></div>' +
        '<div class="card"><div class="card-body"><div class="hint">未找到知识文档 ' + escHTML(id) + '</div></div></div></div>';
      return;
    }
    var cat = kbCat(art.cat) || { name: art.cat };
    var sections = [];
    var bodyHtml = art.body.map(function (block, i) {
      var h = '<h3 id="kb-sec-' + i + '">' + escHTML(block.h) + '</h3>';
      if (block.h) sections.push({ id: 'kb-sec-' + i, title: block.h });
      var content = '';
      if (block.p) content += block.p.map(function (p) { return '<p>' + escHTML(p) + '</p>'; }).join('');
      if (block.list) content += '<ul>' + block.list.map(function (li) { return '<li>' + escHTML(li) + '</li>'; }).join('') + '</ul>';
      if (block.code) content += '<pre class="log-code kb-code">' + escHTML(block.code) + '</pre>';
      return (block.h ? h : '') + content;
    }).join('');
    var related = (art.related || []).map(kbFind).filter(Boolean);
    var toc = sections.map(function (s) {
      return '<button class="kb-toc-link" data-kb-sec="' + s.id + '">' + escHTML(s.title) + '</button>';
    }).join('');
    var relatedHtml = related.map(function (r) {
      return '<a class="kb-related" href="knowledge.html#/knowledge/' + r.id + '" target="_blank" rel="noopener">' +
        '<b>' + escHTML(r.title) + '</b><span>' + escHTML((kbCat(r.cat) || {}).name || '') + ' · ' + r.read + ' 分钟</span></a>';
    }).join('');
    root.innerHTML = '<div class="kb-article-wrap">' +
      '<div class="task-detail-back"><a href="knowledge.html#/knowledge">← 返回知识库</a></div>' +
      '<div class="card kb-article-head"><div class="card-body">' +
        '<div class="kb-breadcrumb">' + escHTML(cat.name) + ' / ' + escHTML(art.id) + '</div>' +
        '<h1>' + escHTML(art.title) + '</h1>' +
        '<div class="kb-item-meta">' + escHTML(art.author) + ' · 更新于 ' + escHTML(art.updated) + ' · 阅读 ' + art.read + ' 分钟</div>' +
        '<div class="kb-tags">' + art.tags.map(function (t) { return '<span class="kb-tag">' + escHTML(t) + '</span>'; }).join('') + '</div>' +
      '</div></div>' +
      '<div class="kb-article-layout">' +
        '<article class="card kb-article"><div class="card-body kb-article-body">' + bodyHtml + '</div></article>' +
        '<aside class="kb-aside">' +
          '<div class="card"><div class="card-head"><h3>目录</h3></div><div class="card-body kb-toc">' + toc + '</div></div>' +
          '<div class="card"><div class="card-head"><h3>相关文章</h3></div><div class="card-body kb-related-list">' +
            (relatedHtml || '<div class="hint">暂无相关文章</div>') + '</div></div>' +
        '</aside>' +
      '</div></div>';
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    if (e.target.closest('[data-kb-import]')) { kbOpenImport(); return; }
    if (e.target.closest('[data-kb-import-close]')) { kbCloseImport(); return; }
    var importTab = e.target.closest('[data-kb-import-tab]');
    if (importTab) { kbSetImportMode(importTab.dataset.kbImportTab); return; }
    if (e.target.closest('#kb-link-parse')) { kbParseLink(); return; }
    if (e.target.closest('#kb-import-confirm')) { kbConfirmImport(); return; }
    if (e.target.closest('[data-kb-file-remove]')) { kbResetFile(); return; }
    var catBtn = e.target.closest('[data-kb-cat]');
    if (catBtn) { kbActiveCat = catBtn.dataset.kbCat; kbPage = 1; renderKnowledgePage(); return; }
    var pageBtn = e.target.closest('[data-kb-page]');
    if (pageBtn && !pageBtn.disabled) {
      var page = parseInt(pageBtn.dataset.kbPage, 10);
      if (page && page !== kbPage) { kbPage = page; renderKnowledgePage(); }
      return;
    }
    var secBtn = e.target.closest('[data-kb-sec]');
    if (secBtn) {
      var target = document.getElementById(secBtn.dataset.kbSec);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'kb-project-select') {
      kbProject = e.target.value;
      kbActiveCat = 'all';
      kbPage = 1;
      renderKnowledgePage();
    }
    if (e.target && e.target.id === 'kb-file-input') {
      kbHandleFile(e.target.files && e.target.files[0]);
    }
  });

  function initKbImportDrop() {
    var drop = document.getElementById('kb-drop');
    if (!drop) return;
    ['dragenter', 'dragover'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('dragover'); });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('dragover'); });
    });
    drop.addEventListener('drop', function (e) {
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) kbHandleFile(f);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var modal = document.getElementById('kb-import-modal');
      if (modal && !modal.hidden) kbCloseImport();
    });
  }

  // ===== 独立编辑页：需求 / 项目需求 / Bug / 任务 =====
  var EDIT_STORAGE_KEY = 'crm.edits.v1';
  var PROJECT_TASKS_KEY = 'crm.projectTasks.v1';
  var EDIT_TYPE_LABEL = { req: '需求', preq: '项目需求', bug: 'Bug', task: '任务', ptask: '项目任务' };
  var EDIT_TASK_STATUS = { todo: '待办', doing: 'AI 执行中', review: '待审核', done: '完成' };
  var EDIT_PREQ_STATUS = { clarify: '待澄清', todo: '待开发', dev: '开发中', review: '待验收', done: '已验收' };
  var EDIT_BUG_PILL = { '待修复': 'bad', '处理中': 'warn', '待确认': 'warn', '已修复': 'ok', '已关闭': '' };
  var EDIT_REQ_STATUS = ['待澄清', '已澄清', '进行中', '待验收', '已验收'];

  function editFindItem(type, id) {
    var i;
    if (type === 'req') return findReq(id);
    if (type === 'preq') return getReq(id);
    if (type === 'bug') {
      for (i = 0; i < BUGS.length; i++) if (BUGS[i].id === id) return BUGS[i];
      return null;
    }
    if (type === 'task') return getTaskById(id);
    if (type === 'ptask') {
      var snap = lsGet(PROJECT_TASKS_KEY) || [];
      for (i = 0; i < snap.length; i++) if (snap[i].id === id) return snap[i];
    }
    return null;
  }

  function applyEditOverrides() {
    var data = lsGet(EDIT_STORAGE_KEY);
    if (!data) return;
    ['req', 'preq', 'bug', 'task', 'ptask'].forEach(function (type) {
      var patches = data[type];
      if (!patches) return;
      if (type === 'ptask') {
        var snap = lsGet(PROJECT_TASKS_KEY);
        if (!snap) return;
        snap.forEach(function (item) {
          var patch = patches[item.id];
          if (!patch) return;
          Object.keys(patch).forEach(function (k) { item[k] = patch[k]; });
        });
        lsSet(PROJECT_TASKS_KEY, snap);
        return;
      }
      Object.keys(patches).forEach(function (id) {
        var item = editFindItem(type, id);
        if (!item) return;
        var patch = patches[id] || {};
        Object.keys(patch).forEach(function (k) { item[k] = patch[k]; });
      });
    });
  }

  function persistEditPatch(type, id, patch) {
    var data = lsGet(EDIT_STORAGE_KEY) || {};
    data[type] = data[type] || {};
    data[type][id] = data[type][id] || {};
    Object.keys(patch).forEach(function (k) { data[type][id][k] = patch[k]; });
    lsSet(EDIT_STORAGE_KEY, data);
  }

  function editProjectName(type, item) {
    if (type === 'req') return item.project || '';
    return '企业级 CRM 重构';
  }

  function editFieldsFor(type, item) {
    if (type === 'ptask') {
      return [
        { key: 'title', label: '任务标题', kind: 'text', value: item.title, full: true, required: true },
        { key: 'p', label: '优先级', kind: 'select', value: item.p, options: ['P0', 'P1', 'P2', 'P3'] },
        { key: 'owner', label: '负责人', kind: 'text', value: item.owner },
        { key: 'status', label: '状态', kind: 'select', value: item.status, options: [['todo', '待办'], ['doing', 'AI 执行中'], ['review', '待审核'], ['done', '完成']] },
        { key: 'reqId', label: '关联需求', kind: 'text', value: item.reqId }
      ];
    }
    if (type === 'task') {
      return [
        { key: 'title', label: '任务标题', kind: 'text', value: item.title, full: true, required: true },
        { key: 'p', label: '优先级', kind: 'select', value: item.priority, options: ['P0', 'P1', 'P2', 'P3'] },
        { key: 'owner', label: '负责人', kind: 'text', value: item.owner },
        { key: 'statusKey', label: '状态', kind: 'select', value: item.statusKey, options: [['todo', '待办'], ['doing', 'AI 执行中'], ['review', '待审核'], ['done', '完成']] },
        { key: 'desc', label: '任务说明', kind: 'textarea', value: item.desc, full: true }
      ];
    }
    if (type === 'bug') {
      return [
        { key: 'title', label: 'Bug 标题', kind: 'text', value: item.title, full: true, required: true },
        { key: 'p', label: '优先级', kind: 'select', value: item.p, options: ['P0', 'P1', 'P2', 'P3'] },
        { key: 'owner', label: '负责人', kind: 'text', value: item.owner },
        { key: 'status', label: '状态', kind: 'select', value: item.status, options: ['待修复', '处理中', '待确认', '已修复', '已关闭'] },
        { key: 'module', label: '模块', kind: 'text', value: item.module },
        { key: 'env', label: '环境', kind: 'text', value: item.env },
        { key: 'desc', label: '问题描述', kind: 'textarea', value: item.desc, full: true }
      ];
    }
    if (type === 'preq') {
      return [
        { key: 'title', label: '需求标题', kind: 'text', value: item.title, full: true, required: true },
        { key: 'p', label: '优先级', kind: 'select', value: item.p, options: ['P0', 'P1', 'P2', 'P3'] },
        { key: 'owner', label: '负责人', kind: 'text', value: item.owner },
        { key: 'statusKey', label: '状态', kind: 'select', value: item.statusKey, options: [['clarify', '待澄清'], ['todo', '待开发'], ['dev', '开发中'], ['review', '待验收'], ['done', '已验收']] },
        { key: 'accept', label: '验收时间', kind: 'text', value: item.accept }
      ];
    }
    return [
      { key: 'title', label: '需求标题', kind: 'text', value: item.title, full: true, required: true },
      { key: 'priority', label: '优先级', kind: 'select', value: item.priority, options: ['P0', 'P1', 'P2', 'P3'] },
      { key: 'owner', label: '负责人', kind: 'text', value: item.owner },
      { key: 'status', label: '状态', kind: 'select', value: item.status, options: EDIT_REQ_STATUS },
      { key: 'source', label: '来源', kind: 'text', value: item.source },
      { key: 'desc', label: '需求描述', kind: 'textarea', value: item.desc, full: true }
    ];
  }

  function editInputHTML(field) {
    var id = 'edit-f-' + field.key;
    var value = field.value == null ? '' : String(field.value);
    if (field.kind === 'select') {
      var options = field.options.map(function (opt) {
        var val = opt instanceof Array ? opt[0] : opt;
        var label = opt instanceof Array ? opt[1] : opt;
        return '<option value="' + escAttr(val) + '"' + (String(field.value) === String(val) ? ' selected' : '') + '>' + escHTML(label) + '</option>';
      }).join('');
      return '<select class="select" id="' + id + '">' + options + '</select>';
    }
    if (field.kind === 'textarea') {
      return '<textarea class="input" id="' + id + '" rows="4">' + escHTML(value) + '</textarea>';
    }
    return '<input class="input" id="' + id + '" type="text" value="' + escAttr(value) + '">';
  }

  function editGoBack() {
    if (history.length > 1) history.back();
    else window.location.href = 'my.html#/my';
  }

  function bindEditPageActions(root, type, item, fields) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-edit-back]'), function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); editGoBack(); });
    });
    var cancelBtn = document.getElementById('edit-cancel');
    if (cancelBtn) cancelBtn.addEventListener('click', editGoBack);
    var saveBtn = document.getElementById('edit-save');
    if (saveBtn) saveBtn.addEventListener('click', function () { saveEditForm(type, item.id, fields); });
  }

  function saveEditForm(type, id, fields) {
    var patch = {};
    var title = '';
    fields.forEach(function (field) {
      var el = document.getElementById('edit-f-' + field.key);
      var value = el ? el.value : '';
      if (field.required) value = String(value || '').trim();
      patch[field.key] = value;
      if (field.key === 'title') title = value;
    });
    if (!title) { showToast('请填写标题'); return; }
    if (type === 'task') {
      patch.status = EDIT_TASK_STATUS[patch.statusKey] || '待办';
    } else if (type === 'preq') {
      patch.status = EDIT_PREQ_STATUS[patch.statusKey] || '待澄清';
    } else if (type === 'bug') {
      patch.pill = EDIT_BUG_PILL.hasOwnProperty(patch.status) ? EDIT_BUG_PILL[patch.status] : '';
    }
    var item = editFindItem(type, id);
    if (!item) return;
    Object.keys(patch).forEach(function (k) { item[k] = patch[k]; });
    persistEditPatch(type, id, patch);
    if (type === 'ptask') {
      var snap = lsGet(PROJECT_TASKS_KEY) || [];
      snap.forEach(function (t) { if (t.id === id) Object.keys(patch).forEach(function (k) { t[k] = patch[k]; }); });
      lsSet(PROJECT_TASKS_KEY, snap);
    }
    showToast('已保存' + (EDIT_TYPE_LABEL[type] || '') + '修改');
    renderEditPage(type, id);
  }

  function renderEditPage(type, id) {
    var root = document.getElementById('edit-page');
    if (!root) return;
    var item = editFindItem(type, id);
    var label = EDIT_TYPE_LABEL[type] || '记录';
    if (!item) {
      root.innerHTML = '<div class="task-detail-wrap">' +
        '<div class="task-detail-back"><a href="#" data-edit-back>← 返回</a></div>' +
        '<div class="card"><div class="card-body"><div class="hint">未找到' + escHTML(label) + ' ' + escHTML(id) + '</div></div></div></div>';
      Array.prototype.forEach.call(root.querySelectorAll('[data-edit-back]'), function (a) {
        a.addEventListener('click', function (e) { e.preventDefault(); editGoBack(); });
      });
      return;
    }
    var fields = editFieldsFor(type, item);
    var fieldsHTML = fields.map(function (field) {
      return '<div class="form-row' + (field.full ? ' full' : '') + '">' +
        '<label>' + escHTML(field.label) + (field.required ? ' <span class="hint">必填</span>' : '') + '</label>' +
        editInputHTML(field) + '</div>';
    }).join('');
    root.innerHTML = '<div class="task-detail-wrap">' +
      '<div class="task-detail-back"><a href="#" data-edit-back>← 返回</a></div>' +
      '<div class="page-head"><div>' +
        '<h1>编辑' + escHTML(label) + ' <span class="pill info"><i></i>' + escHTML(item.id) + '</span></h1>' +
        '<p class="sub">' + escHTML(editProjectName(type, item)) + ' · 保存后写入本地 mock 数据</p></div></div>' +
      '<div class="card"><div class="card-body">' +
        '<div class="edit-form-grid">' + fieldsHTML + '</div>' +
        '<div class="edit-form-actions">' +
          '<button class="btn" id="edit-cancel">取消</button>' +
          '<button class="btn primary" id="edit-save">保存修改</button>' +
        '</div>' +
      '</div></div></div>';
    bindEditPageActions(root, type, item, fields);
  }

  window.addEventListener('storage', function (e) {
    if (e.key !== EDIT_STORAGE_KEY) return;
    applyEditOverrides();
    if (!document.body.classList.contains('modal-open')) render();
  });

  // ===== 设置（全局平台） =====
  var SETTINGS_KEY = 'crm.settings.v1';
  var SETTINGS_TAB = 'general';
  var SETTINGS_ROLES = ['管理员', '开发者', '产品', '只读'];
  var SETTINGS_CAPS = ['成员管理', '权限配置', '发布审批', '集成管理', '审计查看', '代码审查', '需求管理', '任务指派'];
  var settingsAuditRange = '7';
  var settingsAuditType = 'all';
  var settingsAuditQuery = '';
  var settingsAuditPage = 1;
  var SETTINGS_AUDIT_PAGE_SIZE = 8;
  var settingsMemberQuery = '';
  var settingsMemberRole = 'all';
  var settingsMemberStatus = 'all';
  var settingsModal = document.getElementById('settings-modal');
  var settingsModalOk = null;

  (function loadSettingsTab() {
    var saved = lsGet('crm.settings.tab');
    if (['general', 'members', 'integrations', 'audit'].indexOf(saved) > -1) SETTINGS_TAB = saved;
  })();

  function defaultSettingsState() {
    return {
      general: {
        org: 'AI 软件工厂', domain: 'softfactory.ai', defaultRole: '开发者',
        timezone: 'UTC+08:00', language: '简体中文', session: '8 小时',
        notifyEmail: true, notifyIM: true, weekly: true, twoFA: false
      },
      members: [
        { id: 'u1', name: '张明', email: 'zhangming@softfactory.ai', role: '管理员', dept: '研发', status: '在线', last: '今天 10:24' },
        { id: 'u2', name: '李娜', email: 'lina@softfactory.ai', role: '开发者', dept: '研发', status: '在线', last: '今天 09:58' },
        { id: 'u3', name: '陈涛', email: 'chentao@softfactory.ai', role: '产品', dept: '产品', status: '离开', last: '昨天 18:20' },
        { id: 'u4', name: '周敏', email: 'zhoumin@softfactory.ai', role: '开发者', dept: '研发', status: '离线', last: '12/06' },
        { id: 'u5', name: '王磊', email: 'wanglei@softfactory.ai', role: '管理员', dept: '研发', status: '在线', last: '今天 10:12' },
        { id: 'u6', name: '赵磊', email: 'zhaolei@softfactory.ai', role: '只读', dept: '运营', status: '离线', last: '12/05' },
        { id: 'u7', name: '测试工程师 Agent', email: 'qa-agent@softfactory.ai', role: '开发者', dept: '智能体', status: '在线', last: '今天 10:30' }
      ],
      roles: {
        '管理员': ['成员管理', '权限配置', '发布审批', '集成管理', '审计查看', '代码审查', '需求管理', '任务指派'],
        '开发者': ['代码审查', '需求管理', '任务指派'],
        '产品': ['发布审批', '需求管理', '任务指派'],
        '只读': ['审计查看']
      },
      integrations: [
        { id: 'github', name: 'GitHub', kind: '代码托管', status: '已连接', account: 'softfactory/crm', last: '5 分钟前', desc: '代码仓库与 PR 同步' },
        { id: 'actions', name: 'GitHub Actions', kind: 'CI / CD', status: '已连接', account: 'crm-web · 12 条流水线', last: '8 分钟前', desc: '构建、测试与自动部署' },
        { id: 'wecom', name: '企业微信', kind: 'IM 通知', status: '已连接', account: 'AI 软件工厂', last: '刚刚', desc: '发布与审批通知、机器人消息' },
        { id: 'feishu', name: '飞书', kind: 'IM 通知', status: '未连接', account: '—', last: '—', desc: '群消息与审批卡片' },
        { id: 'sentry', name: 'Sentry', kind: '监控告警', status: '异常', account: 'crm-prod', last: '2 小时前', desc: '错误监控与告警关联' },
        { id: 'sonar', name: 'SonarQube', kind: '代码质量', status: '未连接', account: '—', last: '—', desc: '静态扫描与质量门禁' }
      ],
      audits: [
        { id: 'AUD-1201', time: '今天 10:31', days: 0, operator: '张明', type: '成员', action: '修改成员角色', object: '李娜 → 开发者', ip: '10.20.31.7', result: '成功' },
        { id: 'AUD-1200', time: '今天 10:24', days: 0, operator: '李娜', type: '权限', action: '更新角色权限', object: '开发者 · 发布审批', ip: '10.20.31.12', result: '成功' },
        { id: 'AUD-1199', time: '今天 09:58', operator: '张明', days: 0, type: '集成', action: '重新连接集成', object: 'Sentry', ip: '10.20.31.7', result: '成功' },
        { id: 'AUD-1198', time: '今天 09:40', days: 0, operator: '李娜', type: '发布', action: '发起生产发布', object: 'REL-1026 · v1.2.0', ip: '10.20.31.12', result: '成功' },
        { id: 'AUD-1197', time: '昨天 18:20', days: 1, operator: '陈涛', type: '配置', action: '修改默认角色', object: '开发者 → 产品', ip: '10.20.32.4', result: '成功' },
        { id: 'AUD-1196', time: '昨天 17:12', days: 1, operator: '王磊', type: '成员', action: '邀请成员', object: '赵磊', ip: '10.20.33.9', result: '成功' },
        { id: 'AUD-1195', time: '昨天 16:05', days: 1, operator: '张明', type: '成员', action: '移除成员', object: '前实习生账号', ip: '10.20.31.7', result: '成功' },
        { id: 'AUD-1194', time: '12/07 11:20', days: 2, operator: '王磊', type: '集成', action: '连接集成', object: '企业微信', ip: '10.20.33.9', result: '成功' },
        { id: 'AUD-1193', time: '12/06 21:10', days: 3, operator: '王磊', type: '发布', action: '生产发布', object: 'v1.1.0 · 生产环境', ip: '10.20.33.9', result: '成功' },
        { id: 'AUD-1192', time: '12/05 15:42', days: 4, operator: '张明', type: '权限', action: '调整权限矩阵', object: '只读 · 审计查看', ip: '10.20.31.7', result: '成功' },
        { id: 'AUD-1191', time: '12/03 10:08', days: 6, operator: '李娜', type: '配置', action: '更新通知偏好', object: '邮件通知', ip: '10.20.31.12', result: '成功' },
        { id: 'AUD-1190', time: '11/28 09:30', days: 13, operator: '张明', type: '集成', action: '断开集成', object: '飞书', ip: '10.20.31.7', result: '成功' }
      ]
    };
  }

  var settingsState = (function loadSettingsState() {
    var saved = lsGet(SETTINGS_KEY);
    var base = defaultSettingsState();
    if (!saved) return base;
    if (saved.general) base.general = saved.general;
    if (saved.members) base.members = saved.members;
    if (saved.roles) base.roles = saved.roles;
    if (saved.integrations) base.integrations = saved.integrations;
    if (saved.audits) base.audits = saved.audits;
    return base;
  })();

  function saveSettingsState() {
    lsSet(SETTINGS_KEY, settingsState);
  }

  function settingsLog(type, action, object) {
    settingsState.audits.unshift({
      id: 'AUD-' + Date.now(), time: '刚刚', days: 0, operator: '张明',
      type: type, action: action, object: object, ip: '10.20.31.7', result: '成功'
    });
    if (settingsState.audits.length > 60) settingsState.audits.length = 60;
    saveSettingsState();
  }

  function settingsStatusPill(status) {
    var cls = status === '已连接' ? 'ok' : status === '异常' ? 'bad' : 'grey';
    return '<span class="pill ' + cls + '"><i></i>' + status + '</span>';
  }

  function settingsGeneralHTML() {
    var g = settingsState.general;
    var field = function (label, html) {
      return '<div class="settings-field"><label>' + label + '</label>' + html + '</div>';
    };
    var select = function (id, options) {
      return '<select class="select" id="' + id + '">' + options.map(function (o) {
        var val = o instanceof Array ? o[0] : o;
        var label = o instanceof Array ? o[1] : o;
        return '<option value="' + escAttr(val) + '"' + (String(g[id.replace('settings-', '')]) === String(val) ? ' selected' : '') + '>' + escHTML(label) + '</option>';
      }).join('') + '</select>';
    };
    var toggles = [
      ['settings-notify-email', 'notifyEmail', '邮件通知', '需求、发布与审批结果通过邮件通知'],
      ['settings-notify-im', 'notifyIM', 'IM 通知', '企业微信 / 飞书机器人推送'],
      ['settings-weekly', 'weekly', '每周摘要', '每周一发送团队效率与质量摘要'],
      ['settings-2fa', 'twoFA', '强制双因素认证', '所有成员登录时必须完成二次验证']
    ].map(function (t) {
      return '<label class="settings-toggle"><input type="checkbox" id="' + t[0] + '"' + (g[t[1]] ? ' checked' : '') + '>' +
        '<span><b>' + t[2] + '</b><small>' + t[3] + '</small></span></label>';
    }).join('');
    return '<div class="settings-grid">' +
      '<div class="card settings-card"><div class="card-head"><h3>组织信息</h3><span class="hint">平台级基础配置</span></div>' +
        '<div class="card-body"><div class="settings-form-grid">' +
          field('组织名称', '<input class="input" id="settings-org" value="' + escAttr(g.org) + '">') +
          field('工作区域名', '<input class="input" id="settings-domain" value="' + escAttr(g.domain) + '">') +
          field('默认角色', select('settings-defaultRole', SETTINGS_ROLES)) +
          field('时区', select('settings-timezone', ['UTC+08:00', 'UTC+00:00', 'UTC-08:00'])) +
          field('语言', select('settings-language', ['简体中文', 'English'])) +
          field('会话有效期', select('settings-session', ['1 小时', '8 小时', '7 天'])) +
        '</div></div></div>' +
      '<div class="card settings-card"><div class="card-head"><h3>通知与安全</h3><span class="hint">对全部成员生效</span></div>' +
        '<div class="card-body"><div class="settings-toggles">' + toggles + '</div></div></div>' +
    '</div>' +
    '<div class="settings-savebar"><span class="hint">修改后点击保存，写入本地 mock 配置</span>' +
      '<button class="btn" id="settings-reset-general">恢复默认</button>' +
      '<button class="btn primary" id="settings-save-general">保存设置</button></div>';
  }

  function settingsFilteredMembers() {
    var q = settingsMemberQuery.trim().toLowerCase();
    return settingsState.members.filter(function (m) {
      if (settingsMemberRole !== 'all' && m.role !== settingsMemberRole) return false;
      if (settingsMemberStatus !== 'all' && m.status !== settingsMemberStatus) return false;
      if (!q) return true;
      return (m.name + ' ' + m.email + ' ' + m.dept + ' ' + m.role).toLowerCase().indexOf(q) > -1;
    });
  }

  function settingsMembersHTML() {
    var members = settingsFilteredMembers();
    var total = settingsState.members.length;
    var rows = members.map(function (m) {
      var roleOpts = SETTINGS_ROLES.map(function (r) {
        return '<option value="' + r + '"' + (m.role === r ? ' selected' : '') + '>' + r + '</option>';
      }).join('');
      var stCls = m.status === '在线' ? 'ok' : m.status === '离开' ? 'warn' : 'grey';
      return '<tr>' +
        '<td><div class="settings-person"><span class="avatar sm">' + escHTML(m.name.charAt(0)) + '</span><b>' + escHTML(m.name) + '</b></div></td>' +
        '<td class="muted">' + escHTML(m.email) + '</td>' +
        '<td><select class="select settings-role-select" data-member-role="' + escAttr(m.id) + '">' + roleOpts + '</select></td>' +
        '<td>' + escHTML(m.dept) + '</td>' +
        '<td><span class="pill ' + stCls + '"><i></i>' + escHTML(m.status) + '</span></td>' +
        '<td class="muted">' + escHTML(m.last) + '</td>' +
        '<td><button class="btn sm" data-member-remove="' + escAttr(m.id) + '"' + (m.id === 'u1' ? ' disabled title="不能移除当前登录成员"' : '') + '>移除</button></td>' +
      '</tr>';
    }).join('');
    var permRows = SETTINGS_CAPS.map(function (cap) {
      var cells = SETTINGS_ROLES.map(function (role) {
        var on = (settingsState.roles[role] || []).indexOf(cap) > -1;
        return '<td class="settings-perm-cell"><input type="checkbox" data-role-cap="' + escAttr(role) + '" data-cap="' + escAttr(cap) + '"' + (on ? ' checked' : '') + '></td>';
      }).join('');
      return '<tr><td class="settings-cap">' + cap + '</td>' + cells + '</tr>';
    }).join('');
    return '<div class="card settings-card"><div class="card-head"><h3>成员</h3>' +
      '<span class="hint">' + members.length + ' / ' + total + ' 人</span></div>' +
      '<div class="card-body">' +
        '<div class="settings-invite">' +
          '<input class="input" id="settings-invite-name" placeholder="成员姓名">' +
          '<input class="input" id="settings-invite-email" placeholder="name@softfactory.ai">' +
          '<select class="select" id="settings-invite-role">' + SETTINGS_ROLES.map(function (r) { return '<option>' + r + '</option>'; }).join('') + '</select>' +
          '<button class="btn primary" id="settings-invite">邀请成员</button>' +
        '</div>' +
        '<div class="settings-member-bar">' +
          '<input class="input" id="settings-member-search" type="search" placeholder="搜索成员 / 邮箱 / 部门" value="' + escAttr(settingsMemberQuery) + '">' +
          '<select class="select" id="settings-member-role">' +
            '<option value="all">全部角色</option>' +
            SETTINGS_ROLES.map(function (r) { return '<option value="' + r + '"' + (settingsMemberRole === r ? ' selected' : '') + '>' + r + '</option>'; }).join('') +
          '</select>' +
          '<select class="select" id="settings-member-status">' +
            ['all', '在线', '离开', '离线', '待激活'].map(function (s) {
              return '<option value="' + s + '"' + (settingsMemberStatus === s ? ' selected' : '') + '>' + (s === 'all' ? '全部状态' : s) + '</option>';
            }).join('') +
          '</select>' +
          '<button class="btn sm" id="settings-member-reset">重置</button>' +
        '</div>' +
        '<div class="table-wrap"><table class="settings-table"><thead><tr>' +
          '<th>成员</th><th>邮箱</th><th>角色</th><th>部门</th><th>状态</th><th>最近活跃</th><th>操作</th>' +
        '</tr></thead><tbody>' +
          (rows || '<tr><td colspan="7"><div class="settings-empty">没有符合条件的成员</div></td></tr>') +
        '</tbody></table></div>' +
      '</div></div>' +
      '<div class="card settings-card"><div class="card-head"><h3>角色权限</h3>' +
        '<span class="hint">勾选即生效（mock）</span>' +
        '<button class="link-btn" id="settings-reset-roles" style="margin-left:auto">恢复默认权限</button></div>' +
        '<div class="card-body"><div class="table-wrap"><table class="settings-table settings-perm-table"><thead><tr>' +
          '<th>能力</th>' + SETTINGS_ROLES.map(function (r) { return '<th>' + r + '</th>'; }).join('') +
        '</tr></thead><tbody>' + permRows + '</tbody></table></div></div></div>';
  }

  function settingsIntegrationsHTML() {
    var list = settingsState.integrations;
    var connected = list.filter(function (i) { return i.status === '已连接'; }).length;
    var cards = list.map(function (it) {
      var toggleLabel = it.status === '已连接' ? '断开' : it.status === '异常' ? '重新连接' : '连接';
      return '<div class="settings-integration">' +
        '<div class="settings-integration-head"><div><b>' + escHTML(it.name) + '</b><span class="hint">' + escHTML(it.kind) + '</span></div>' +
          settingsStatusPill(it.status) + '</div>' +
        '<p>' + escHTML(it.desc) + '</p>' +
        '<div class="settings-integration-meta"><span>账号：' + escHTML(it.account) + '</span><span>最近同步：' + escHTML(it.last) + '</span></div>' +
        '<div class="settings-integration-actions">' +
          '<button class="btn sm' + (it.status === '已连接' ? '' : ' primary') + '" data-integration-toggle="' + escAttr(it.id) + '">' + toggleLabel + '</button>' +
          '<button class="btn sm" data-integration-config="' + escAttr(it.id) + '">配置</button>' +
        '</div></div>';
    }).join('');
    return '<div class="card settings-card"><div class="card-head"><h3>集成中心</h3>' +
      '<span class="hint">' + connected + ' / ' + list.length + ' 已连接</span></div>' +
      '<div class="card-body"><div class="settings-integration-grid">' + cards + '</div></div></div>';
  }

  function settingsFilteredAudits() {
    var range = settingsAuditRange === 'all' ? 0 : Number(settingsAuditRange);
    var q = settingsAuditQuery.trim().toLowerCase();
    return settingsState.audits.filter(function (a) {
      if (range && a.days > range) return false;
      if (settingsAuditType !== 'all' && a.type !== settingsAuditType) return false;
      if (!q) return true;
      return (a.operator + ' ' + a.action + ' ' + a.object + ' ' + a.type).toLowerCase().indexOf(q) > -1;
    });
  }

  function settingsAuditsHTML() {
    var list = settingsFilteredAudits();
    var pages = Math.max(1, Math.ceil(list.length / SETTINGS_AUDIT_PAGE_SIZE));
    if (settingsAuditPage > pages) settingsAuditPage = pages;
    if (settingsAuditPage < 1) settingsAuditPage = 1;
    var start = (settingsAuditPage - 1) * SETTINGS_AUDIT_PAGE_SIZE;
    var pageList = list.slice(start, start + SETTINGS_AUDIT_PAGE_SIZE);
    var rows = pageList.map(function (a) {
      return '<tr class="settings-audit-row" data-audit-detail="' + escAttr(a.id) + '" title="查看审计详情">' +
        '<td class="muted">' + escHTML(a.time) + '</td>' +
        '<td>' + escHTML(a.operator) + '</td>' +
        '<td><span class="settings-audit-type">' + escHTML(a.type) + '</span></td>' +
        '<td>' + escHTML(a.action) + '</td>' +
        '<td>' + escHTML(a.object) + '</td>' +
        '<td class="muted">' + escHTML(a.ip) + '</td>' +
        '<td><span class="pill ' + (a.result === '成功' ? 'ok' : 'bad') + '"><i></i>' + escHTML(a.result) + '</span></td>' +
      '</tr>';
    }).join('');
    var pager = '<div class="settings-audit-pager"><span class="hint">第 ' + settingsAuditPage + ' / ' + pages + ' 页</span>' +
      '<div class="settings-audit-pagebtns">' +
        '<button class="btn sm" data-audit-page="prev"' + (settingsAuditPage <= 1 ? ' disabled' : '') + '>上一页</button>' +
        '<button class="btn sm" data-audit-page="next"' + (settingsAuditPage >= pages ? ' disabled' : '') + '>下一页</button>' +
      '</div></div>';
    return '<div class="card settings-card"><div class="card-head"><h3>审计日志</h3>' +
      '<span class="hint">' + list.length + ' 条记录 · 点击行查看详情</span></div><div class="card-body">' +
      '<div class="settings-audit-bar">' +
        '<select class="select" id="settings-audit-range">' +
          '<option value="7"' + (settingsAuditRange === '7' ? ' selected' : '') + '>近 7 天</option>' +
          '<option value="30"' + (settingsAuditRange === '30' ? ' selected' : '') + '>近 30 天</option>' +
          '<option value="all"' + (settingsAuditRange === 'all' ? ' selected' : '') + '>全部时间</option>' +
        '</select>' +
        '<select class="select" id="settings-audit-type">' +
          ['all', '成员', '权限', '集成', '配置', '发布'].map(function (t) {
            return '<option value="' + t + '"' + (settingsAuditType === t ? ' selected' : '') + '>' + (t === 'all' ? '全部类型' : t) + '</option>';
          }).join('') +
        '</select>' +
        '<input class="input" id="settings-audit-search" type="search" placeholder="搜索操作人 / 动作 / 对象" value="' + escAttr(settingsAuditQuery) + '">' +
        '<button class="btn sm" id="settings-audit-reset" title="清空筛选">清空筛选</button>' +
        '<button class="btn" id="settings-audit-export">导出记录</button>' +
      '</div>' +
      '<div class="table-wrap"><table class="settings-table"><thead><tr>' +
        '<th>时间</th><th>操作人</th><th>类型</th><th>动作</th><th>对象</th><th>IP</th><th>结果</th>' +
      '</tr></thead><tbody>' +
        (rows || '<tr><td colspan="7"><div class="settings-empty">没有符合条件的审计记录</div></td></tr>') +
      '</tbody></table></div>' + pager +
      '</div></div>';
  }

  function openSettingsModal(opts) {
    if (!settingsModal) return;
    document.getElementById('settings-modal-title').textContent = opts.title || '确认操作';
    document.getElementById('settings-modal-sub').textContent = opts.sub || '';
    document.getElementById('settings-modal-body').innerHTML = opts.body || '';
    document.getElementById('settings-modal-ok').textContent = opts.ok || '确认';
    var cancelBtn = document.querySelector('#settings-modal .settings-modal-foot [data-settings-modal-close]');
    if (cancelBtn) cancelBtn.hidden = !!opts.single;
    settingsModalOk = opts.onOk || null;
    settingsModal.hidden = false;
    syncBodyScroll();
  }

  function closeSettingsModal() {
    if (settingsModal) settingsModal.hidden = true;
    settingsModalOk = null;
    syncBodyScroll();
  }

  function settingsAuditDetail(id) {
    var item = null;
    settingsState.audits.forEach(function (a) { if (a.id === id) item = a; });
    if (!item) return;
    openSettingsModal({
      title: '审计详情 · ' + item.id,
      sub: item.time + ' · ' + item.operator,
      body: '<div class="release-meta-grid">' +
        '<div><div class="k">操作人</div><div class="v">' + escHTML(item.operator) + '</div></div>' +
        '<div><div class="k">类型</div><div class="v">' + escHTML(item.type) + '</div></div>' +
        '<div><div class="k">动作</div><div class="v">' + escHTML(item.action) + '</div></div>' +
        '<div><div class="k">对象</div><div class="v">' + escHTML(item.object) + '</div></div>' +
        '<div><div class="k">来源 IP</div><div class="v">' + escHTML(item.ip) + '</div></div>' +
        '<div><div class="k">结果</div><div class="v">' + escHTML(item.result) + '</div></div>' +
      '</div>' +
      '<p class="settings-audit-note">该操作已写入平台审计日志，默认保留 180 天，可在导出记录中查看完整轨迹。</p>',
      ok: '关闭',
      single: true,
      onOk: closeSettingsModal
    });
  }

  function settingsIntegrationConfig(id) {
    var item = null;
    settingsState.integrations.forEach(function (i) { if (i.id === id) item = i; });
    if (!item) return;
    openSettingsModal({
      title: '配置 ' + item.name,
      sub: item.kind + ' · ' + item.status,
      body: '<div class="settings-config-form">' +
        '<div class="form-row"><label>工作区 / 仓库</label>' +
          '<input class="input" id="settings-config-account" value="' + escAttr(item.account === '—' ? '' : item.account) + '" placeholder="workspace/repo"></div>' +
        '<div class="form-row"><label>访问令牌</label>' +
          '<input class="input" id="settings-config-token" type="password" value="mock-token-****" placeholder="Access Token"></div>' +
        '<div class="form-row"><label>同步频率</label>' +
          '<select class="select" id="settings-config-freq"><option>实时</option><option>每小时</option><option>每天</option></select></div>' +
        '<label class="settings-toggle"><input type="checkbox" id="settings-config-notify" checked>' +
          '<span><b>失败时通知</b><small>同步失败时推送 IM 与邮件通知</small></span></label>' +
      '</div>',
      ok: '保存配置',
      onOk: function () {
        var accountEl = document.getElementById('settings-config-account');
        var account = accountEl ? accountEl.value.trim() : '';
        if (!account) { showToast('请填写工作区 / 仓库'); return; }
        item.account = account;
        item.last = '刚刚';
        if (item.status !== '已连接') item.status = '已连接';
        saveSettingsState();
        settingsLog('集成', '更新集成配置', item.name + ' · ' + account);
        closeSettingsModal();
        renderSettingsPage();
        showToast(item.name + ' 配置已保存');
      }
    });
  }

  function renderSettingsPage() {
    var root = document.getElementById('settings-page');
    if (!root) return;
    var tabs = [
      ['general', '通用设置', '组织、通知与安全'],
      ['members', '成员与权限', settingsState.members.length + ' 名成员'],
      ['integrations', '集成中心', settingsState.integrations.filter(function (i) { return i.status === '已连接'; }).length + ' 个已连接'],
      ['audit', '审计日志', settingsState.audits.length + ' 条记录']
    ];
    var tabBar = '<div class="settings-tabs" role="tablist">' + tabs.map(function (t) {
      return '<button class="' + (SETTINGS_TAB === t[0] ? 'active' : '') + '" data-settings-tab="' + t[0] + '" role="tab" aria-selected="' + (SETTINGS_TAB === t[0]) + '">' +
        '<b>' + t[1] + '</b><span>' + t[2] + '</span></button>';
    }).join('') + '</div>';
    var content = SETTINGS_TAB === 'members' ? settingsMembersHTML()
      : SETTINGS_TAB === 'integrations' ? settingsIntegrationsHTML()
        : SETTINGS_TAB === 'audit' ? settingsAuditsHTML()
          : settingsGeneralHTML();
    root.innerHTML =
      '<div class="page-head"><div>' +
        '<h1>设置 <span class="pill info"><i></i>全局平台</span></h1>' +
        '<p class="sub">AI 软件工厂平台级配置 · 成员、集成与审计</p></div></div>' +
      tabBar + content;
    var search = document.getElementById('settings-audit-search');
    if (search && settingsAuditQuery) {
      search.focus();
      try { search.setSelectionRange(settingsAuditQuery.length, settingsAuditQuery.length); } catch (e) { /* ignore */ }
    }
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    if (e.target.closest('[data-settings-modal-close]')) { closeSettingsModal(); return; }
    if (e.target.closest('#settings-modal-ok')) {
      if (settingsModalOk) { var modalFn = settingsModalOk; settingsModalOk = null; modalFn(); }
      return;
    }
    var tab = e.target.closest('[data-settings-tab]');
    if (tab) {
      SETTINGS_TAB = tab.dataset.settingsTab;
      lsSet('crm.settings.tab', SETTINGS_TAB);
      renderSettingsPage();
      return;
    }
    if (e.target.closest('#settings-save-general')) {
      var g = settingsState.general;
      var val = function (id) { var el = document.getElementById(id); return el ? el.value : ''; };
      var chk = function (id) { var el = document.getElementById(id); return !!(el && el.checked); };
      var org = val('settings-org').trim();
      var domain = val('settings-domain').trim();
      if (!org) { showToast('请填写组织名称'); var orgEl = document.getElementById('settings-org'); if (orgEl) orgEl.focus(); return; }
      if (!domain || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)) { showToast('请填写有效的工作区域名'); var dEl = document.getElementById('settings-domain'); if (dEl) dEl.focus(); return; }
      g.org = org;
      g.domain = domain;
      g.defaultRole = val('settings-defaultRole');
      g.timezone = val('settings-timezone');
      g.language = val('settings-language');
      g.session = val('settings-session');
      g.notifyEmail = chk('settings-notify-email');
      g.notifyIM = chk('settings-notify-im');
      g.weekly = chk('settings-weekly');
      g.twoFA = chk('settings-2fa');
      saveSettingsState();
      settingsLog('配置', '保存通用设置', g.org + ' · 默认角色 ' + g.defaultRole);
      showToast('设置已保存');
      return;
    }
    if (e.target.closest('#settings-reset-general')) {
      if (!window.confirm('确定将通用设置恢复为默认值？')) return;
      settingsState.general = defaultSettingsState().general;
      saveSettingsState();
      settingsLog('配置', '恢复默认通用设置', '组织、通知与安全');
      renderSettingsPage();
      showToast('已恢复默认设置');
      return;
    }
    if (e.target.closest('#settings-reset-roles')) {
      if (!window.confirm('确定将角色权限恢复为默认配置？')) return;
      settingsState.roles = defaultSettingsState().roles;
      saveSettingsState();
      settingsLog('权限', '恢复默认权限矩阵', '全部角色');
      renderSettingsPage();
      showToast('角色权限已恢复默认');
      return;
    }
    if (e.target.closest('#settings-member-reset')) {
      settingsMemberQuery = '';
      settingsMemberRole = 'all';
      settingsMemberStatus = 'all';
      renderSettingsPage();
      return;
    }
    if (e.target.closest('#settings-audit-reset')) {
      settingsAuditRange = 'all';
      settingsAuditType = 'all';
      settingsAuditQuery = '';
      settingsAuditPage = 1;
      renderSettingsPage();
      return;
    }
    var auditPageBtn = e.target.closest('[data-audit-page]');
    if (auditPageBtn) {
      settingsAuditPage += auditPageBtn.dataset.auditPage === 'next' ? 1 : -1;
      renderSettingsPage();
      return;
    }
    var auditRow = e.target.closest('[data-audit-detail]');
    if (auditRow) { settingsAuditDetail(auditRow.dataset.auditDetail); return; }
    if (e.target.closest('#settings-invite')) {
      var nameEl = document.getElementById('settings-invite-name');
      var emailEl = document.getElementById('settings-invite-email');
      var roleEl = document.getElementById('settings-invite-role');
      var name = nameEl ? nameEl.value.trim() : '';
      var email = emailEl ? emailEl.value.trim() : '';
      var role = roleEl ? roleEl.value : '开发者';
      if (!name) { showToast('请填写成员姓名'); return; }
      if (!email || email.indexOf('@') === -1) { showToast('请填写有效邮箱'); return; }
      if (settingsState.members.some(function (m) { return m.email.toLowerCase() === email.toLowerCase(); })) {
        showToast('该邮箱已存在'); return;
      }
      settingsState.members.push({
        id: 'u' + Date.now(), name: name, email: email, role: role, dept: '研发', status: '待激活', last: '—'
      });
      saveSettingsState();
      settingsLog('成员', '邀请成员', name + ' · ' + role);
      renderSettingsPage();
      showToast('已邀请 ' + name);
      return;
    }
    var removeBtn = e.target.closest('[data-member-remove]');
    if (removeBtn) {
      if (removeBtn.dataset.memberRemove === 'u1') { showToast('不能移除当前登录成员'); return; }
      var target = null;
      settingsState.members.forEach(function (m) { if (m.id === removeBtn.dataset.memberRemove) target = m; });
      if (!target) return;
      if (!window.confirm('确定将「' + target.name + '」移出平台？')) return;
      settingsState.members = settingsState.members.filter(function (m) { return m.id !== target.id; });
      saveSettingsState();
      settingsLog('成员', '移除成员', target.name);
      renderSettingsPage();
      showToast('已移除 ' + target.name);
      return;
    }
    var integrateBtn = e.target.closest('[data-integration-toggle]');
    if (integrateBtn) {
      var item = null;
      settingsState.integrations.forEach(function (i) { if (i.id === integrateBtn.dataset.integrationToggle) item = i; });
      if (!item) return;
      if (item.status === '已连接') {
        if (!window.confirm('确定断开 ' + item.name + ' 集成？断开后相关通知与同步将停止。')) return;
        item.status = '未连接';
        item.account = '—';
        item.last = '—';
        settingsLog('集成', '断开集成', item.name);
        showToast('已断开 ' + item.name);
      } else {
        item.status = '已连接';
        item.account = 'softfactory/' + item.id;
        item.last = '刚刚';
        settingsLog('集成', '连接集成', item.name);
        showToast('已连接 ' + item.name);
      }
      saveSettingsState();
      renderSettingsPage();
      return;
    }
    var configBtn = e.target.closest('[data-integration-config]');
    if (configBtn) { settingsIntegrationConfig(configBtn.dataset.integrationConfig); return; }
    if (e.target.closest('#settings-audit-export')) {
      showToast('已导出 ' + settingsFilteredAudits().length + ' 条审计记录（mock）');
    }
  });

  document.addEventListener('change', function (e) {
    if (!e.target || !e.target.closest) return;
    var roleSel = e.target.closest('[data-member-role]');
    if (roleSel) {
      var member = null;
      settingsState.members.forEach(function (m) { if (m.id === roleSel.dataset.memberRole) member = m; });
      if (!member) return;
      var oldRole = member.role;
      member.role = roleSel.value;
      saveSettingsState();
      settingsLog('成员', '修改成员角色', member.name + '：' + oldRole + ' → ' + member.role);
      showToast('已将 ' + member.name + ' 设为 ' + member.role);
      return;
    }
    var capCb = e.target.closest('[data-role-cap]');
    if (capCb) {
      var role = capCb.dataset.roleCap;
      var cap = capCb.dataset.cap;
      settingsState.roles[role] = settingsState.roles[role] || [];
      if (capCb.checked) {
        if (settingsState.roles[role].indexOf(cap) === -1) settingsState.roles[role].push(cap);
        settingsLog('权限', '授予角色权限', role + ' · ' + cap);
        showToast('已为「' + role + '」授予「' + cap + '」');
      } else {
        settingsState.roles[role] = settingsState.roles[role].filter(function (c) { return c !== cap; });
        settingsLog('权限', '移除角色权限', role + ' · ' + cap);
        showToast('已移除「' + role + '」的「' + cap + '」');
      }
      saveSettingsState();
      return;
    }
    if (e.target.id === 'settings-member-role') { settingsMemberRole = e.target.value; renderSettingsPage(); return; }
    if (e.target.id === 'settings-member-status') { settingsMemberStatus = e.target.value; renderSettingsPage(); return; }
    if (e.target.id === 'settings-audit-range') { settingsAuditRange = e.target.value; settingsAuditPage = 1; renderSettingsPage(); return; }
    if (e.target.id === 'settings-audit-type') { settingsAuditType = e.target.value; settingsAuditPage = 1; renderSettingsPage(); }
  });

  document.addEventListener('input', function (e) {
    if (!e.target) return;
    if (e.target.id === 'settings-audit-search') {
      settingsAuditQuery = e.target.value;
      settingsAuditPage = 1;
      renderSettingsPage();
      var search = document.getElementById('settings-audit-search');
      if (search) {
        search.focus();
        try { search.setSelectionRange(search.value.length, search.value.length); } catch (err) { /* ignore */ }
      }
      return;
    }
    if (e.target.id === 'settings-member-search') {
      settingsMemberQuery = e.target.value;
      renderSettingsPage();
      var mSearch = document.getElementById('settings-member-search');
      if (mSearch) {
        mSearch.focus();
        try { mSearch.setSelectionRange(mSearch.value.length, mSearch.value.length); } catch (err) { /* ignore */ }
      }
    }
  });

  // ===== 度量分析页 =====
  var mtTab = 'efficiency';
  var mtDays = 30;
  var mtProject = 'all';
  var mtStrategy = 'balanced';
  var MT_RANGE_FACTOR = { 7: 0.24, 30: 1, 90: 2.9 };
  var MT_STRATEGY_LABEL = { cheap: '成本优先', balanced: '均衡', quality: '质量优先' };
  var MT_SAVE = { cheap: 38, balanced: 26, quality: 14 };
  var MT_PROJECTS = [
    { name: '企业级 CRM 重构', tasks: 128, reqs: 18, cycle: 4.2, adopt: 71, onTime: 86, escape: 4.2, pass: 88, fix: 6.5, cover: 82, costShare: 0.34 },
    { name: '移动端电商小程序', tasks: 96, reqs: 14, cycle: 3.6, adopt: 76, onTime: 82, escape: 5.6, pass: 84, fix: 8.2, cover: 78, costShare: 0.28 },
    { name: '智能客服工单系统', tasks: 74, reqs: 11, cycle: 5.1, adopt: 64, onTime: 74, escape: 3.1, pass: 90, fix: 5.4, cover: 86, costShare: 0.22 },
    { name: '数据中台报表', tasks: 58, reqs: 9, cycle: 6.0, adopt: 62, onTime: 71, escape: 2.4, pass: 92, fix: 7.8, cover: 88, costShare: 0.16 }
  ];
  var MT_ROUTES = [
    { task: '需求澄清', cheap: 'Claude Haiku 4.5', balanced: 'Claude Haiku 4.5', quality: 'Claude Sonnet 4.5', calls: 4200, tokens: 9000, latency: 2.1 },
    { task: '方案设计', cheap: 'Claude Sonnet 4.5', balanced: 'Claude Opus 4.1', quality: 'Claude Opus 4.1', calls: 1100, tokens: 24000, latency: 8.4 },
    { task: 'AI 编码', cheap: 'Claude Sonnet 4.5', balanced: 'Claude Sonnet 4.5', quality: 'Claude Opus 4.1', calls: 3800, tokens: 38000, latency: 12.6 },
    { task: '代码审查', cheap: 'Claude Sonnet 4.5', balanced: 'Claude Opus 4.1', quality: 'Claude Opus 4.1', calls: 2100, tokens: 16000, latency: 6.2 },
    { task: '自动化测试', cheap: 'Claude Haiku 4.5', balanced: 'Claude Haiku 4.5', quality: 'Claude Sonnet 4.5', calls: 2600, tokens: 8000, latency: 3.4 },
    { task: '文档生成', cheap: 'Claude Haiku 4.5', balanced: 'Claude Sonnet 4.5', quality: 'Claude Sonnet 4.5', calls: 1400, tokens: 12000, latency: 4.1 }
  ];
  var MT_RATE = { 'Claude Haiku 4.5': 4, 'Claude Sonnet 4.5': 18, 'Claude Opus 4.1': 62 };

  function mtFactor() { return MT_RANGE_FACTOR[mtDays] || 1; }

  function mtRangeLabel() {
    return mtDays === 7 ? '近 7 天' : mtDays === 90 ? '近 90 天' : '近 30 天';
  }

  function mtLabels() {
    if (mtDays === 7) return ['12/03', '12/04', '12/05', '12/06', '12/07', '12/08', '12/09'];
    if (mtDays === 90) return ['9/15', '9/22', '9/29', '10/06', '10/13', '10/20', '10/27', '11/03', '11/10', '11/17', '11/24', '12/01'];
    return ['11/10', '11/13', '11/16', '11/19', '11/22', '11/25', '11/28', '12/01', '12/04', '12/07'];
  }

  function mtProjectRows() {
    if (mtProject === 'all') return MT_PROJECTS.slice();
    return MT_PROJECTS.filter(function (p) { return p.name === mtProject; });
  }

  function mtAgg() {
    var rows = mtProjectRows();
    var sums = { tasks: 0, reqs: 0, cycle: 0, adopt: 0, onTime: 0, escape: 0, pass: 0, fix: 0, cover: 0 };
    rows.forEach(function (p) {
      sums.tasks += p.tasks;
      sums.reqs += p.reqs;
      sums.cycle += p.cycle * p.tasks;
      sums.adopt += p.adopt * p.tasks;
      sums.onTime += p.onTime * p.tasks;
      sums.escape += p.escape * p.tasks;
      sums.pass += p.pass * p.tasks;
      sums.fix += p.fix * p.tasks;
      sums.cover += p.cover * p.tasks;
    });
    var w = Math.max(1, sums.tasks);
    return {
      tasks: sums.tasks,
      reqs: sums.reqs,
      cycle: sums.cycle / w,
      adopt: Math.round(sums.adopt / w),
      onTime: Math.round(sums.onTime / w),
      escape: sums.escape / w,
      pass: Math.round(sums.pass / w),
      fix: sums.fix / w,
      cover: Math.round(sums.cover / w),
      share: mtProject === 'all' ? 1 : (rows[0] ? rows[0].costShare : 1)
    };
  }

  function mtWobble(seed) {
    var x = Math.sin(seed * 12.9898 + mtDays * 0.37 + (mtProject === 'all' ? 0 : mtProject.length)) * 43758.5453;
    return x - Math.floor(x);
  }

  function mtSeries(base, count, seed, spread) {
    var out = [];
    for (var i = 0; i < count; i++) {
      out.push(Math.max(1, Math.round(base * (1 - spread / 2 + spread * mtWobble(seed + i * 1.7)))));
    }
    return out;
  }

  function mtBarsHTML(values, labels, extraCls) {
    var max = Math.max.apply(null, values.concat([1]));
    return '<div class="chart-bars mt-bars ' + (extraCls || '') + '">' + values.map(function (v, i) {
      var h = Math.max(4, Math.round(v / max * 100));
      return '<div class="col"><div class="bar" style="height:' + h + '%" title="' + labels[i] + ' · ' + v + '"></div>' +
        '<span class="day">' + labels[i] + '</span></div>';
    }).join('') + '</div>';
  }

  function mtPairBarsHTML(a, b, labels) {
    var all = a.concat(b, [1]);
    var max = Math.max.apply(null, all);
    return '<div class="chart-bars mt-bars mt-pair">' + labels.map(function (l, i) {
      var ha = Math.max(4, Math.round(a[i] / max * 100));
      var hb = Math.max(4, Math.round(b[i] / max * 100));
      return '<div class="col"><div class="bar-pair">' +
        '<div class="bar" style="height:' + ha + '%" title="发现 · ' + a[i] + '"></div>' +
        '<div class="bar actual" style="height:' + hb + '%" title="修复 · ' + b[i] + '"></div>' +
        '</div><span class="day">' + l + '</span></div>';
    }).join('') + '</div>';
  }

  function mtTableHTML(headers, rows) {
    return '<div class="table-wrap"><table><thead><tr>' +
      headers.map(function (h) { return '<th>' + h + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows.map(function (r) {
        return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
  }

  function mtCard(title, hint, body, cls) {
    return '<div class="card ' + (cls || '') + '"><div class="card-head"><h3>' + title + '</h3>' +
      '<span class="hint">' + hint + '</span></div><div class="card-body">' + body + '</div></div>';
  }

  function mtModelChip(model) {
    var cls = model.indexOf('Opus') > -1 ? 'opus' : model.indexOf('Sonnet') > -1 ? 'sonnet' : 'haiku';
    return '<span class="mt-model ' + cls + '">' + model.replace('Claude ', '') + '</span>';
  }

  function mtRouteRows() {
    var agg = mtAgg();
    var factor = mtFactor() * (mtProject === 'all' ? 1 : agg.share);
    return MT_ROUTES.map(function (r) {
      var model = r[mtStrategy] || r.balanced;
      var calls = Math.max(1, Math.round(r.calls * factor));
      return {
        task: r.task,
        model: model,
        calls: calls,
        tokens: calls * r.tokens,
        avgTokens: r.tokens,
        latency: r.latency,
        cost: Math.round(calls / 100 * MT_RATE[model])
      };
    });
  }

  function mtTokensText(n) {
    if (n >= 1e8) return (n / 1e8).toFixed(1) + ' 亿';
    if (n >= 1e4) return Math.round(n / 1e4) + ' 万';
    return Math.round(n) + '';
  }

  function mtKpis() {
    var agg = mtAgg();
    var f = mtFactor();
    var delivered = Math.max(1, Math.round(agg.tasks * f));
    if (mtTab === 'efficiency') {
      return [
        { label: '交付任务', value: delivered + ' 个', delta: '较上期 +8.4%', cls: 'up' },
        { label: '需求交付周期', value: agg.cycle.toFixed(1) + ' 天', delta: '较上期 -0.6 天', cls: 'up' },
        { label: 'AI 代码采纳率', value: agg.adopt + '%', delta: '较上期 +5%', cls: 'up' },
        { label: '准时交付率', value: agg.onTime + '%', delta: agg.onTime >= 80 ? '高于目标 5%' : '低于目标 3%', cls: agg.onTime >= 80 ? 'up' : 'warn' }
      ];
    }
    if (mtTab === 'quality') {
      return [
        { label: '缺陷逃逸率', value: agg.escape.toFixed(1) + '%', delta: '较上期 -0.4%', cls: 'up' },
        { label: '一次通过率', value: agg.pass + '%', delta: '较上期 +3%', cls: 'up' },
        { label: '平均修复时长', value: agg.fix.toFixed(1) + ' h', delta: '较上期 -0.8 h', cls: 'up' },
        { label: '测试覆盖率', value: agg.cover + '%', delta: '较上期 +2%', cls: 'up' }
      ];
    }
    var routes = mtRouteRows();
    var total = routes.reduce(function (s, r) { return s + r.cost; }, 0);
    var tokens = routes.reduce(function (s, r) { return s + r.tokens; }, 0);
    return [
      { label: '本期 AI 成本', value: '¥' + total.toLocaleString(), delta: MT_STRATEGY_LABEL[mtStrategy] + '路由', cls: mtStrategy === 'cheap' ? 'up' : mtStrategy === 'quality' ? 'warn' : '' },
      { label: '单任务平均成本', value: '¥' + (total / delivered).toFixed(1), delta: '按任务数分摊', cls: '' },
      { label: 'Token 用量', value: mtTokensText(tokens), delta: '较上期 +12%', cls: 'warn' },
      { label: '成本节省率', value: MT_SAVE[mtStrategy] + '%', delta: mtStrategy === 'quality' ? '质量优先基准' : '相比质量优先', cls: 'up' }
    ];
  }

  function mtSuggestHTML(items) {
    return items.map(function (s) {
      return '<div class="mt-suggest"><span class="dot ' + (s.cls || '') + '"></span>' +
        '<div><b>' + s.title + '</b><p>' + s.text + '</p></div></div>';
    }).join('');
  }

  function mtEfficiencyHTML() {
    var agg = mtAgg();
    var f = mtFactor();
    var labels = mtLabels();
    var delivered = Math.max(1, Math.round(agg.tasks * f));
    var series = mtSeries(Math.max(1, Math.round(delivered / labels.length)), labels.length, 3, 0.8);
    var max = Math.max.apply(null, series);
    var stage = [['需求澄清', 22], ['AI 编码', 42], ['代码审查', 21], ['测试验收', 15]];
    var distHTML = '<div class="dist mt-stage">' + stage.map(function (s) {
      return '<div class="dist-row"><span>' + s[0] + '</span><div class="dist-track"><i style="width:' + s[1] + '%"></i></div><span class="pct">' + s[1] + '%</span></div>';
    }).join('') + '</div>';
    var rows = mtProjectRows().map(function (p) {
      return ['<div class="proj-name">' + p.name + '</div>', Math.round(p.tasks * f) + ' 个', p.cycle.toFixed(1) + ' 天', p.adopt + '%', p.onTime + '%'];
    });
    var tips = [
      { cls: 'warn', title: '代码审查排队偏长', text: '平均等待 1.8 天，建议增加代码审查 Agent 并发或提前介入。' },
      { cls: 'warn', title: '需求澄清返工', text: '返工率 12%，澄清完成后再进入编码可减少约 9% 的无效任务。' },
      { cls: '', title: '测试环境容量', text: '峰值时段排队 3.2 小时，可配置测试环境自动扩缩容。' }
    ];
    return '<div class="mt-grid">' +
      mtCard('交付吞吐趋势', mtRangeLabel() + ' · 任务数', mtBarsHTML(series, labels) +
        '<div class="chart-note"><span>共 ' + delivered + ' 个任务</span><span>峰值 ' + max + ' / 期</span></div>') +
      mtCard('阶段耗时分布', '占总交付周期比例', distHTML) +
      '</div><div class="mt-grid">' +
      '<div class="card"><div class="card-head"><h3>项目效率对比</h3><span class="hint">' + mtProjectRows().length + ' 个项目</span></div>' +
        mtTableHTML(['项目', '交付任务', '平均周期', 'AI 采纳率', '准时率'], rows) + '</div>' +
      mtCard('瓶颈与建议', '按影响力排序', mtSuggestHTML(tips)) +
      '</div>';
  }

  function mtQualityHTML() {
    var agg = mtAgg();
    var f = mtFactor();
    var labels = mtLabels();
    var found = mtSeries(Math.max(1, Math.round(agg.tasks * f * 0.05 / labels.length)), labels.length, 7, 0.9);
    var fixed = found.map(function (v, i) { return Math.max(1, Math.round(v * (0.72 + 0.26 * mtWobble(i + 21)))); });
    var stage = [['逻辑缺陷', 38], ['接口 / 联调', 27], ['边界条件', 20], ['性能问题', 15]];
    var distHTML = '<div class="dist mt-stage">' + stage.map(function (s) {
      return '<div class="dist-row"><span>' + s[0] + '</span><div class="dist-track"><i style="width:' + s[1] + '%"></i></div><span class="pct">' + s[1] + '%</span></div>';
    }).join('') + '</div>';
    var rows = mtProjectRows().map(function (p) {
      var defects = Math.max(1, Math.round(p.tasks * f * 0.05));
      return ['<div class="proj-name">' + p.name + '</div>', defects + ' 个', p.escape.toFixed(1) + '%', p.pass + '%', p.cover + '%'];
    });
    var risks = [
      { cls: 'bad', title: '权限模块存在缺陷逃逸', text: '2 个部门隔离用例未在提测前发现，建议补齐越权回归用例。' },
      { cls: 'warn', title: '支付回调边界覆盖不足', text: '幂等、超时与重复回调缺少自动化断言，建议纳入 CI 阻塞项。' },
      { cls: 'warn', title: '移动端适配回归待补充', text: '375 宽度截图与手势操作尚未纳入回归范围。' }
    ];
    return '<div class="mt-grid">' +
      mtCard('缺陷发现与修复趋势', mtRangeLabel() + ' · 个', '<div class="chart-legend"><span><i></i>发现</span><span><i class="actual"></i>修复</span></div>' +
        mtPairBarsHTML(found, fixed, labels) +
        '<div class="chart-note"><span>累计发现 ' + found.reduce(function (s, v) { return s + v; }, 0) + ' 个</span><span>修复率 ' + Math.round(fixed.reduce(function (s, v) { return s + v; }, 0) / Math.max(1, found.reduce(function (s, v) { return s + v; }, 0)) * 100) + '%</span></div>') +
      mtCard('缺陷来源分布', '按模块归类', distHTML) +
      '</div><div class="mt-grid">' +
      '<div class="card"><div class="card-head"><h3>项目质量对比</h3><span class="hint">' + mtProjectRows().length + ' 个项目</span></div>' +
        mtTableHTML(['项目', '缺陷数', '逃逸率', '一次通过率', '覆盖率'], rows) + '</div>' +
      mtCard('质量风险', '需优先处理', mtSuggestHTML(risks)) +
      '</div>';
  }

  function mtCostHTML() {
    var labels = mtLabels();
    var routes = mtRouteRows();
    var total = routes.reduce(function (s, r) { return s + r.cost; }, 0);
    var series = mtSeries(Math.max(1, Math.round(total / labels.length)), labels.length, 11, 0.9);
    var strategyButtons = ['cheap', 'balanced', 'quality'].map(function (k) {
      return '<button class="' + (k === mtStrategy ? 'active' : '') + '" data-mt-strategy="' + k + '">' + MT_STRATEGY_LABEL[k] + '</button>';
    }).join('');
    var strategyBar = '<div class="card mt-span2"><div class="card-body mt-strategy-bar">' +
      '<div><b>模型路由策略</b><span>' + MT_STRATEGY_LABEL[mtStrategy] + ' · 按任务类型自动选择模型，切换后成本实时变化</span></div>' +
      '<div class="mt-strategy-tabs">' + strategyButtons + '</div></div></div>';

    var shareRows = mtProject === 'all' ? MT_PROJECTS : mtSelectedShareRow();
    var maxShare = Math.max.apply(null, shareRows.map(function (p) { return p.costShare; }).concat([0.01]));
    var allocHTML = shareRows.map(function (p) {
      var share = mtProject === 'all' ? p.costShare : 1;
      var amount = Math.round(total * share);
      return '<div class="mt-alloc-row"><span class="mt-alloc-name">' + p.name + '</span>' +
        '<div class="mt-alloc-track"><i style="width:' + Math.round(share / maxShare * 100) + '%"></i></div>' +
        '<b>¥' + amount.toLocaleString() + '</b><span class="hint">' + Math.round(share * 100) + '%</span></div>';
    }).join('');

    var routeRows = routes.map(function (r) {
      var pct = total ? Math.round(r.cost / total * 100) : 0;
      return ['<b>' + r.task + '</b>', mtModelChip(r.model), r.calls.toLocaleString(), Math.round(r.avgTokens / 1000) + 'k', r.latency + 's', '¥' + r.cost.toLocaleString(), pct + '%'];
    });

    var tips = mtStrategy === 'cheap'
      ? [
          { cls: 'up', title: '保持成本优先路由', text: '澄清与测试固定使用 Haiku，可维持当前 ¥' + total.toLocaleString() + ' 的成本水平。' },
          { cls: 'warn', title: '方案设计可再下探', text: '非核心项目方案设计回落到 Sonnet，预计再节省 18%。' },
          { cls: '', title: '合并重复请求', text: '批量文档生成合并请求，预计减少 12% 调用量。' }
        ]
      : mtStrategy === 'quality'
        ? [
            { cls: 'warn', title: '质量优先成本较高', text: '核心链路使用 Opus 带来更高成本，建议仅对 P0 / P1 任务启用。' },
            { cls: '', title: '非关键路径回落', text: '文档、测试等任务可回落到 Sonnet，质量损失可控。' },
            { cls: 'up', title: '一次通过率提升', text: '当前策略下一次通过率预计提升 6%，可抵消部分返工成本。' }
          ]
        : [
            { cls: 'up', title: '均衡路由运行中', text: '编码保持 Sonnet、审查使用 Opus，在成本与质量之间取得平衡。' },
            { cls: 'warn', title: '审查成本占比偏高', text: '代码审查占 AI 成本约 ' + (total ? Math.round(routes[3].cost / total * 100) : 0) + '%，可尝试抽样审查。' },
            { cls: '', title: '缓存命中可优化', text: '对高频澄清问题增加缓存，预计减少 8% 的 token 消耗。' }
          ];

    return strategyBar +
      '<div class="mt-grid">' +
      mtCard('AI 成本趋势', mtRangeLabel() + ' · ¥', mtBarsHTML(series, labels) +
        '<div class="chart-note"><span>本期合计 ¥' + total.toLocaleString() + '</span><span>峰值 ¥' + Math.max.apply(null, series) + ' / 期</span></div>') +
      mtCard('成本分摊', '按项目归集', '<div class="mt-alloc">' + allocHTML + '</div>') +
      '</div>' +
      '<div class="card mt-span2"><div class="card-head"><h3>模型路由与成本</h3><span class="hint">自动路由 · ' + MT_STRATEGY_LABEL[mtStrategy] + '</span></div>' +
        mtTableHTML(['任务类型', '路由模型', '调用次数', '平均 Token', '平均耗时', '本期成本', '成本占比'], routeRows) + '</div>' +
      '<div class="mt-grid"><div class="card mt-span2"><div class="card-head"><h3>成本优化建议</h3><span class="hint">基于当前路由策略</span></div>' +
        '<div class="card-body">' + mtSuggestHTML(tips) + '</div></div></div>';
  }

  function mtSelectedShareRow() {
    var hit = MT_PROJECTS.filter(function (p) { return p.name === mtProject; })[0];
    return hit ? [{ name: hit.name, costShare: 1 }] : [];
  }

  function renderMetricsPage() {
    if (!metricsView) return;
    document.querySelectorAll('#mt-tabs [data-mt-tab]').forEach(function (b) {
      b.classList.toggle('active', b.dataset.mtTab === mtTab);
    });
    document.querySelectorAll('#mt-range [data-mt-range]').forEach(function (b) {
      b.classList.toggle('active', String(mtDays) === b.dataset.mtRange);
    });
    var sel = document.getElementById('mt-project');
    if (sel) sel.value = mtProject;
    var kpis = document.getElementById('mt-kpis');
    if (kpis) {
      kpis.innerHTML = mtKpis().map(function (k) {
        return '<div class="kpi"><div class="label">' + k.label + '</div><div class="value">' + k.value + '</div>' +
          '<div class="delta ' + k.cls + '">' + k.delta + '</div></div>';
      }).join('');
    }
    var content = document.getElementById('mt-content');
    if (content) {
      content.innerHTML = mtTab === 'efficiency' ? mtEfficiencyHTML()
        : mtTab === 'quality' ? mtQualityHTML() : mtCostHTML();
    }
  }

  (function bindMetricsFilters() {
    var projEl = document.getElementById('mt-project');
    if (projEl) {
      projEl.innerHTML = '<option value="all">全部项目</option>' + MT_PROJECTS.map(function (p) {
        return '<option value="' + p.name + '">' + p.name + '</option>';
      }).join('');
      projEl.addEventListener('change', function () {
        mtProject = projEl.value;
        renderMetricsPage();
      });
    }
    var tabsEl = document.getElementById('mt-tabs');
    if (tabsEl) {
      tabsEl.addEventListener('click', function (e) {
        var b = e.target.closest('[data-mt-tab]');
        if (!b) return;
        mtTab = b.dataset.mtTab;
        renderMetricsPage();
      });
    }
    var rangeEl = document.getElementById('mt-range');
    if (rangeEl) {
      rangeEl.addEventListener('click', function (e) {
        var b = e.target.closest('[data-mt-range]');
        if (!b) return;
        mtDays = parseInt(b.dataset.mtRange, 10) || 30;
        renderMetricsPage();
      });
    }
    document.addEventListener('click', function (e) {
      if (!metricsView) return;
      var b = e.target.closest('[data-mt-strategy]');
      if (!b) return;
      mtStrategy = b.dataset.mtStrategy;
      renderMetricsPage();
    });
  })();

  // ===== 全局搜索 / 命令面板 =====
  var gcpEl = null;
  var gcpItems = [];
  var gcpFiltered = [];
  var gcpIndex = 0;

  function gcpBuildItems() {
    var items = [
      { type: '页面', title: '工作台', meta: '总览与待办', hash: '#/dashboard' },
      { type: '页面', title: '我的', meta: '个人任务 / Bug / 需求面板', hash: '#/my' },
      { type: '页面', title: '需求池', meta: '跨项目需求', hash: '#/requirements' },
      { type: '页面', title: '项目列表', meta: '全部项目', hash: '#/projects' },
      { type: '页面', title: '项目详情', meta: '企业级 CRM 重构', hash: '#/project/1' },
      { type: '页面', title: '流水线', meta: 'AI 阶段与 CI 运行', hash: '#/pipelines' },
      { type: '页面', title: '发布与环境', meta: '环境、发布审批与回滚', hash: '#/releases' },
      { type: '页面', title: '原型图', meta: 'CRM HTML 原型', hash: '#/prototype/1' },
      { type: '页面', title: '知识库', meta: '目录与文章', hash: '#/knowledge' },
      { type: '页面', title: '智能体中心', meta: 'Agent 列表与配置', hash: '#/agents' },
      { type: '页面', title: '设置', meta: '成员 / 集成 / 审计', hash: '#/settings' }
    ];
    Object.keys(PROJECTS).forEach(function (id) {
      items.push({ type: '项目', title: PROJECTS[id].name, meta: PROJECTS[id].type + ' · ' + PROJECTS[id].stage, hash: '#/project/' + id });
    });
    REQUIREMENTS.forEach(function (r) {
      items.push({ type: '需求', title: r.id + ' ' + r.title, meta: r.project + ' · ' + r.status, hash: '#/requirements/' + r.id });
    });
    DEV_TASKS.forEach(function (t) {
      items.push({ type: '任务', title: t.id + ' ' + t.title, meta: t.owner + ' · ' + t.status, hash: '#/task/' + t.id });
    });
    BUGS.forEach(function (b) {
      items.push({ type: 'Bug', title: b.id + ' ' + b.title, meta: b.module + ' · ' + b.status, hash: '#/bug/' + b.id });
    });
    KB_ARTICLES.forEach(function (a) {
      items.push({ type: '知识', title: a.id + ' ' + a.title, meta: (kbCat(a.cat) || {}).name + ' · 更新于 ' + a.updated, hash: '#/knowledge/' + a.id });
    });
    return items;
  }

  function ensurePalette() {
    if (gcpEl) return gcpEl;
    var div = document.createElement('div');
    div.className = 'gcp';
    div.id = 'global-palette';
    div.hidden = true;
    div.innerHTML = '<div class="gcp-backdrop" data-gcp-close></div>' +
      '<div class="gcp-panel" role="dialog" aria-modal="true" aria-label="全局搜索">' +
        '<div class="gcp-search"><span class="gcp-icon">⌕</span>' +
          '<input id="gcp-input" type="search" placeholder="搜索页面、项目、需求、任务、Bug、知识库…" autocomplete="off">' +
          '<kbd>Esc</kbd></div>' +
        '<div class="gcp-results" id="gcp-results"></div>' +
        '<div class="gcp-foot"><span>↑↓ 选择 · Enter 打开 · Esc 关闭</span><span>Ctrl K</span></div>' +
      '</div>';
    document.body.appendChild(div);
    gcpEl = div;
    div.querySelector('[data-gcp-close]').addEventListener('click', closeGlobalPalette);
    var input = div.querySelector('#gcp-input');
    input.addEventListener('input', function () {
      gcpIndex = 0;
      renderPaletteResults(input.value);
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (gcpFiltered.length) gcpIndex = Math.min(gcpFiltered.length - 1, gcpIndex + 1);
        renderPaletteResults(input.value, true);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (gcpFiltered.length) gcpIndex = Math.max(0, gcpIndex - 1);
        renderPaletteResults(input.value, true);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (gcpFiltered[gcpIndex]) gcpGo(gcpFiltered[gcpIndex].hash);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeGlobalPalette();
      }
    });
    div.querySelector('#gcp-results').addEventListener('click', function (e) {
      var item = e.target.closest('[data-gcp-index]');
      if (!item) return;
      var hit = gcpFiltered[parseInt(item.dataset.gcpIndex, 10)];
      if (hit) gcpGo(hit.hash);
    });
    return div;
  }

  function renderPaletteResults(query, keepInput) {
    var q = String(query || '').trim().toLowerCase();
    gcpFiltered = q ? gcpItems.filter(function (it) {
      return (it.type + ' ' + it.title + ' ' + it.meta).toLowerCase().indexOf(q) > -1;
    }) : gcpItems.slice();
    gcpFiltered = gcpFiltered.slice(0, 24);
    if (gcpIndex >= gcpFiltered.length) gcpIndex = Math.max(0, gcpFiltered.length - 1);
    var html = gcpFiltered.map(function (it, i) {
      return '<button class="gcp-item' + (i === gcpIndex ? ' active' : '') + '" data-gcp-index="' + i + '">' +
        '<span class="gcp-type">' + it.type + '</span>' +
        '<span class="gcp-main"><b>' + escHTML(it.title) + '</b><small>' + escHTML(it.meta) + '</small></span>' +
        '<span class="gcp-enter">↵</span></button>';
    }).join('');
    var box = document.getElementById('gcp-results');
    if (box) box.innerHTML = html || '<div class="gcp-empty">没有找到匹配结果</div>';
    if (keepInput) {
      var input = document.getElementById('gcp-input');
      if (input) input.focus();
    }
  }

  function openGlobalPalette() {
    ensurePalette();
    gcpItems = gcpBuildItems();
    gcpIndex = 0;
    var input = document.getElementById('gcp-input');
    if (input) input.value = '';
    gcpEl.hidden = false;
    renderPaletteResults('');
    syncBodyScroll();
    setTimeout(function () { if (input) input.focus(); }, 30);
  }

  function closeGlobalPalette() {
    if (gcpEl) gcpEl.hidden = true;
    syncBodyScroll();
  }

  function gcpGo(hash) {
    closeGlobalPalette();
    if (!hash) return;
    if (window.PROTOTYPE_SPLIT && splitIsCrossPage(hash)) location.href = splitFileForHash(hash) + hash;
    else location.hash = hash;
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    if (e.target.closest('.topbar .search')) { openGlobalPalette(); return; }
  });

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      if (gcpEl && !gcpEl.hidden) closeGlobalPalette();
      else openGlobalPalette();
    } else if (e.key === 'Escape' && gcpEl && !gcpEl.hidden) {
      closeGlobalPalette();
    }
  });

  // ===== 通知中心 =====
  var NTF_KEY = 'crm.notifications.v1';
  var ntfEl = null;
  var ntfState = (function loadNotifications() {
    var saved = lsGet(NTF_KEY);
    if (saved && saved.length) return saved;
    return [
      { id: 'N-101', type: '审批', title: '生产发布待审批', desc: 'REL-1026 · v1.2.0 → 生产环境', time: '10 分钟前', hash: '#/releases/1', read: false },
      { id: 'N-102', type: '任务', title: 'T-202 等待字段映射配置', desc: '前端工程师 Agent 更新了任务', time: '18 分钟前', hash: '#/task/T-202', read: false },
      { id: 'N-103', type: 'Bug', title: 'BUG-221 待修复', desc: '权限隔离查询返回空结果', time: '今天 10:24', hash: '#/bug/BUG-221', read: false },
      { id: 'N-104', type: '知识', title: 'ADR-002 发布审批与回滚策略已更新', desc: '知识库 · 架构决策', time: '昨天', hash: '#/knowledge/K-502', read: true },
      { id: 'N-105', type: '系统', title: 'Sentry 集成异常', desc: '最近 2 小时错误率上升，请检查监控', time: '昨天', hash: '#/settings', read: true }
    ];
  })();

  function saveNotifications() { lsSet(NTF_KEY, ntfState); }

  function updateNtfDot() {
    var unread = ntfState.filter(function (n) { return !n.read; }).length;
    Array.prototype.forEach.call(document.querySelectorAll('.top-actions .icon-btn[title="通知"] .dot'), function (d) {
      d.style.display = unread ? '' : 'none';
    });
    var badge = document.getElementById('ntf-unread');
    if (badge) badge.textContent = unread ? unread + ' 条未读' : '全部已读';
  }

  function ensureNtfPanel() {
    if (ntfEl) return ntfEl;
    var div = document.createElement('div');
    div.className = 'ntf-panel';
    div.id = 'ntf-panel';
    div.hidden = true;
    div.innerHTML = '<div class="ntf-head"><b>通知</b><span class="hint" id="ntf-unread"></span>' +
      '<button class="link-btn" id="ntf-readall">全部已读</button></div>' +
      '<div class="ntf-list" id="ntf-list"></div>' +
      '<div class="ntf-foot"><a href="#/todos">查看全部待办 →</a></div>';
    document.body.appendChild(div);
    ntfEl = div;
    div.querySelector('#ntf-readall').addEventListener('click', function (e) {
      e.stopPropagation();
      ntfState.forEach(function (n) { n.read = true; });
      saveNotifications();
      renderNtfList();
      updateNtfDot();
    });
    div.querySelector('#ntf-list').addEventListener('click', function (e) {
      var item = e.target.closest('[data-ntf-id]');
      if (!item) return;
      var n = null;
      ntfState.forEach(function (x) { if (x.id === item.dataset.ntfId) n = x; });
      if (n) n.read = true;
      saveNotifications();
      updateNtfDot();
      closeNtfPanel();
      if (n && n.hash) gcpGo(n.hash);
    });
    return div;
  }

  function renderNtfList() {
    var list = document.getElementById('ntf-list');
    if (!list) return;
    list.innerHTML = ntfState.map(function (n) {
      return '<button class="ntf-item' + (n.read ? '' : ' unread') + '" data-ntf-id="' + escAttr(n.id) + '" data-ntf-hash="' + escAttr(n.hash || '') + '">' +
        '<span class="ntf-type">' + escHTML(n.type) + '</span>' +
        '<span class="ntf-main"><b>' + escHTML(n.title) + '</b><small>' + escHTML(n.desc) + '</small></span>' +
        '<span class="ntf-time">' + escHTML(n.time) + '</span>' +
        (n.read ? '' : '<span class="ntf-dot"></span>') + '</button>';
    }).join('') || '<div class="ntf-empty">暂无通知</div>';
    updateNtfDot();
  }

  function openNtfPanel() {
    ensureNtfPanel();
    renderNtfList();
    var bell = document.querySelector('.top-actions .icon-btn[title="通知"]') || document.querySelector('.top-actions .icon-btn[aria-label="通知"]');
    if (bell) {
      var r = bell.getBoundingClientRect();
      ntfEl.style.top = Math.round(r.bottom + 8) + 'px';
      ntfEl.style.right = Math.max(12, Math.round(window.innerWidth - r.right)) + 'px';
    }
    ntfEl.hidden = false;
  }

  function closeNtfPanel() {
    if (ntfEl) ntfEl.hidden = true;
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var bell = e.target.closest('.top-actions .icon-btn[title="通知"]');
    if (bell) {
      e.preventDefault();
      if (ntfEl && !ntfEl.hidden) closeNtfPanel();
      else openNtfPanel();
      return;
    }
    if (ntfEl && !ntfEl.hidden && !e.target.closest('#ntf-panel')) closeNtfPanel();
  });

  window.addEventListener('resize', function () { closeNtfPanel(); });

  initNtfDotSoon();
  function initNtfDotSoon() { setTimeout(updateNtfDot, 0); }

  // 启动
  initAvatarMenu();
  initKbImportDrop();
  initCustomTasks();
  initTaskLinks();
  initTaskState();
  initCustomProjectData();
  applyEditOverrides();
  splitRedirect();
  splitRewriteLinks();
  render();
})();
