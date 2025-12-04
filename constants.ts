import { ProjectInfo, ReportData, SystemDefinition } from './types';

export const SYSTEMS: SystemDefinition[] = [
  { id: 'sys_1', name: '建筑类别与耐火等级', categoryName: '（一）建筑类别与耐火等级', tableNum: 1, items: ['建筑类别', '耐火等级', '其他'] },
  { id: 'sys_2', name: '总平面布局', categoryName: '（二）总平面布局', tableNum: 2, items: ['防火间距', '消防车道', '消防车登高面', '消防车登高操作场地', '其他'] },
  { id: 'sys_3', name: '平面布置', categoryName: '（三）平面布置', tableNum: 3, items: ['消防控制室', '消防水泵房', '国家工程建设消防技术标准中有位置要求的场所', '重要机房', '其他'] },
  { id: 'sys_4', name: '建筑外墙、屋面保温和建筑外墙装饰', categoryName: '（四）建筑外墙、屋面保温和建筑外墙装饰', tableNum: 4, items: ['建筑外墙保温', '屋面保温', '建筑外墙装饰', '其他'] },
  { id: 'sys_5', name: '建筑内部和外部装修防火', categoryName: '（五）建筑内部和外部装修防火', tableNum: 5, items: ['装修情况', '纺织织物、木质材料、高分子合成材料、复合材料、阻燃处理材料及其他材料', '用电装置发热情况和周围材料的燃烧性能', '防火隔热、散热措施', '对消防设施的影响', '对疏散设施的影响', '对防火分隔、防烟分隔的影响', '外部装修', '其他'] },
  { id: 'sys_6', name: '防火分隔', categoryName: '（六）防火分隔', tableNum: 6, items: ['防火分区', '防火墙、防火隔墙', '防火卷帘、防火门、窗、防火玻璃墙', '其他有防火分隔要求的部位', '同一建筑内不同使用功能区域之间的防火分隔', '其他'] },
  { id: 'sys_7', name: '防爆', categoryName: '（七）防爆', tableNum: 7, items: ['场所(部位)', '泄压设施', '防静电、防积聚、防流散等措施', '其他'] },
  { id: 'sys_8', name: '安全疏散', categoryName: '（八）安全疏散', tableNum: 8, items: ['安全出口', '疏散门', '疏散走道、疏散楼梯间', '避难层（间）', '避难走道、防火隔间', '消防应急照明', '疏散指示标志', '辅助人员疏散的电梯', '其他'] },
  { id: 'sys_9', name: '消防电梯', categoryName: '（九）消防电梯', tableNum: 9, items: ['设置要求', '功能测试', '其他'] },
  { id: 'sys_10', name: '消火栓系统', categoryName: '（十）消火栓系统', tableNum: 10, items: ['供水水源', '消防水池（消防水罐）', '消防水箱', '消防给水设备', '消防水泵', '管网', '室外消火栓', '室内消火栓', '水泵接合器', '系统功能', '其他'] },
  { id: 'sys_11', name: '自动喷水灭火系统', categoryName: '（十一）自动喷水灭火系统', tableNum: 11, items: ['供水水源', '消防水池', '消防水箱', '消防给水设备', '消防水泵', '报警阀组', '管网', '水泵接合器', '喷头及末端试水装置、试水阀等', '系统功能', '其他'] },
  { id: 'sys_12', name: '火灾自动报警系统', categoryName: '（十二）火灾自动报警系统', tableNum: 12, items: ['系统形式', '火灾探测器及报警功能', '布线', '应急广播及警报装置', '火灾报警控制器', '联动设备', '消防控制室图形显示装置', '系统功能', '电气火灾监控系统', '防火门监控系统', '消防设备电源监控系统', '其他'] },
  { id: 'sys_13', name: '防烟排烟系统及通风、空调系统防火', categoryName: '（十三）防烟排烟系统及通风、空调系统防火', tableNum: 13, items: ['系统设置', '防烟分隔', '排烟风机', '加压送风机', '补风机', '管道、风口、防火阀及排烟防火阀等消防类风阀', '固定窗、应急排烟窗、可熔性采光带（窗），余压装置、管道穿墙防火封堵', '系统功能', '供暖、通风、空调系统防火', '其他'] },
  { id: 'sys_14', name: '消防电气', categoryName: '（十四）消防电气', tableNum: 14, items: ['消防电源', '柴油发电机房及备用发电机', '变配电房', '消防配电', '用电设施', '其他'] },
  { id: 'sys_15', name: '建筑灭火器', categoryName: '（十五）建筑灭火器', tableNum: 15, items: ['类型', '数量', '配置', '位置', '效能', '其他'] },
  { id: 'sys_16', name: '泡沫灭火系统', categoryName: '（十六）泡沫灭火系统', tableNum: 16, items: ['泡沫灭火系统防护区', '泡沫储罐', '泡沫比例混合器（装置）', '泡沫产生装置', '泡沫液泵', '泡沫消防水泵', '泡沫消火栓', '控制阀门和管道', '闭式泡沫-水喷淋系统', '系统功能', '泡沫消防泵站与泡沫站', '其他'] },
  { id: 'sys_17', name: '气体灭火系统', categoryName: '（十七）气体灭火系统', tableNum: 17, items: ['系统设置形式及保护区域', '系统功能', '其他'] },
  { id: 'sys_18', name: '其他项目', categoryName: '（十八）其他项目', tableNum: 18, items: ['国家工程建设消防技术标准强制性条文规定的项目', '带有“严禁”“必须”“应”“不应”“不得”要求的非强制性条文规定的项目'] },
];

// Automatic standard version selection based on date
function getStandardsForDate(dateStr: string): string[] {
  // Parse date (format: "2023年10月15日" or "2023-10-15")
  let year = 2023;
  
  // Try different date formats
  const yearMatch = dateStr.match(/(\d{4})/);
  if (yearMatch) {
    year = parseInt(yearMatch[1], 10);
  }
  
  // Return appropriate standards based on year
  if (year >= 2024) {
    // New standards (2024+)
    return [
      '1.《建筑防火通用规范》GB 55037-2022',
      '2.《建筑设计防火规范》GB 50016-2014（2018年版）',
      '3.《火灾自动报警系统设计规范》GB 50116-2013',
      '4.《火灾自动报警系统施工及验收标准》GB 50166-2019',
      '5.《消防给水及消火栓系统技术规范》GB 50974-2014',
      '6.《自动喷水灭火系统设计规范》GB 50084-2017',
      '7.《自动喷水灭火系统施工及验收规范》GB 50261-2017',
      '8.《水喷雾灭火系统技术规范》GB 50219-2014',
      '9.《细水雾灭火系统技术规范》GB 50898-2013',
      '10.《固定消防炮灭火系统设计规范》GB 50338-2003',
      '11.《固定消防炮灭火系统施工与验收规范》GB 50498-2009',
      '12.《自动跟踪定位射流灭火系统技术标准》GB 51427-2021',
      '13.《干粉灭火系统设计规范》GB 50347-2004',
      '14.《干粉灭火系统及部件通用技术条件》GB 16668-2010',
      '15.《泡沫灭火系统技术标准》GB 50151-2021',
      '16.《泡沫灭火系统及部件通用技术条件》GB 20031-2005',
      '17.《气体灭火系统设计规范》GB 50370-2005',
      '18.《气体灭火系统施工及验收规范》GB 50263-2007',
      '19.《建筑防烟排烟系统技术标准》GB 51251-2017',
      '20.《防火卷帘、防火门、防火窗施工及验收规范》GB 50877-2014',
      '21.《火灾报警控制器》GB 4717-2005',
      '22.《民用建筑电气设计标准》GB 51348-2019',
      '23.《消防控制室通用技术要求》GB 25506-2010',
      '24.《消防应急照明和疏散指示系统技术标准》GB 51309-2018',
      '25.《建筑灭火器配置设计规范》GB 50140-2005',
      '26.《建筑灭火器配置验收及检查规范》GB 50444-2008',
      '27.《消防设施通用规范》GB 55036-2022'
    ];
  } else if (year >= 2021) {
    // Standards for 2021-2023
    return [
      '1.《建筑设计防火规范》GB 50016-2014（2018年版）',
      '2.《火灾自动报警系统设计规范》GB 50116-2013',
      '3.《火灾自动报警系统施工及验收标准》GB 50166-2019',
      '4.《消防给水及消火栓系统技术规范》GB 50974-2014',
      '5.《自动喷水灭火系统设计规范》GB 50084-2017',
      '6.《自动喷水灭火系统施工及验收规范》GB 50261-2017',
      '7.《水喷雾灭火系统技术规范》GB 50219-2014',
      '8.《细水雾灭火系统技术规范》GB 50898-2013',
      '9.《固定消防炮灭火系统设计规范》GB 50338-2003',
      '10.《固定消防炮灭火系统施工与验收规范》GB 50498-2009',
      '11.《自动跟踪定位射流灭火系统技术标准》GB 51427-2021',
      '12.《干粉灭火系统设计规范》GB 50347-2004',
      '13.《泡沫灭火系统技术标准》GB 50151-2021',
      '14.《气体灭火系统设计规范》GB 50370-2005',
      '15.《气体灭火系统施工及验收规范》GB 50263-2007',
      '16.《建筑防烟排烟系统技术标准》GB 51251-2017',
      '17.《防火卷帘、防火门、防火窗施工及验收规范》GB 50877-2014',
      '18.《民用建筑电气设计标准》GB 51348-2019',
      '19.《消防应急照明和疏散指示系统技术标准》GB 51309-2018',
      '20.《建筑灭火器配置设计规范》GB 50140-2005',
      '21.《建筑灭火器配置验收及检查规范》GB 50444-2008'
    ];
  } else {
    // Older standards (before 2021)
    return [
      '1.《建筑设计防火规范》GB 50016-2014',
      '2.《火灾自动报警系统设计规范》GB 50116-2013',
      '3.《火灾自动报警系统施工及验收规范》GB 50166-2007',
      '4.《消防给水及消火栓系统技术规范》GB 50974-2014',
      '5.《自动喷水灭火系统设计规范》GB 50084-2001（2005年版）',
      '6.《自动喷水灭火系统施工及验收规范》GB 50261-2005',
      '7.《水喷雾灭火系统技术规范》GB 50219-2014',
      '8.《细水雾灭火系统技术规范》GB 50898-2013',
      '9.《固定消防炮灭火系统设计规范》GB 50338-2003',
      '10.《固定消防炮灭火系统施工与验收规范》GB 50498-2009',
      '11.《干粉灭火系统设计规范》GB 50347-2004',
      '12.《泡沫灭火系统设计规范》GB 50151-2010',
      '13.《气体灭火系统设计规范》GB 50370-2005',
      '14.《气体灭火系统施工及验收规范》GB 50263-2007',
      '15.《建筑防烟排烟系统技术标准》GB 51251-2017',
      '16.《防火卷帘、防火门、防火窗施工及验收规范》GB 50877-2014',
      '17.《民用建筑电气设计规范》JGJ 16-2008',
      '18.《建筑灭火器配置设计规范》GB 50140-2005',
      '19.《建筑灭火器配置验收及检查规范》GB 50444-2008'
    ];
  }
};

export const STANDARDS = [
  '1.《建筑防火通用规范》（GB 55037）',
  '2.《建筑设计防火规范》（GB 50016）（2018年版）',
  '3.《火灾自动报警系统施工及验收标准》 （GB50166）',
  '4.《消防给水及消火栓系统技术规范》（GB50974）',
  '5.《自动喷水灭火系统设计规范》（GB50084）',
  '6.《自动喷水灭火系统施工及验收规范》（GB50261）',
  '7.《水喷雾灭火系统技术规范》（GB50219）',
  '8.《细水雾灭火系统技术规范》（GB50898）',
  '9.《固定消防炮灭火系统施工与验收规范》（GB50498）',
  '10.《自动跟踪定位射流灭火系统技术标准》（GB51427）',
  '11.《干粉灭火系统设计规范》（GB50347）',
  '12.《干粉灭火系统及部件通用技术条件》（GB16668）',
  '13.《泡沫灭火系统技术标准》（GB50151）',
  '14.《泡沫灭火系统及部件通用技术条件》（GB20031）',
  '15.《气体灭火系统设计规范》（GB50370）',
  '16.《气体灭火系统施工及验收规范》（GB50263）',
  '17.《固定消防炮灭火系统设计规范》（GB50338）',
  '18.《固定消防炮灭火系统施工及验收规范》（GB50498）',
  '19.《建筑防烟排烟系统技术标准》（GB51251）',
  '20.《防火卷帘、防火门、防火窗施工及验收规范》（GB50877）',
  '21.《火灾报警控制器 》（GB4717）',
  '22.《民用建筑电气设计标准》（GB51348）',
  '23.《消防控制室通用技术要求》（GB25506）',
  '24.《消防应急照明和疏散指示系统技术标准》（GB51309）',
  '25.《建筑灭火器配置设计规范》（GB50140）',
  '26.《建筑灭火器配置验收及检查规范》（GB50444）',
  '27.《消防设施通用规范》（GB 55036）'
];

// Get standards based on commission date (for backward compatibility)
export const getApplicableStandards = (commissionDate: string): string[] => {
  return getStandardsForDate(commissionDate);
};

// Generate MJPD + Date + Auto-increment Sequence
export const generateReportCode = () => {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  const dateStr = `${yyyy}${mm}${dd}`;
  
  // Use localStorage to simulate an auto-increment sequence for the day
  // Key format: report_seq_YYYYMMDD
  const key = `report_seq_${dateStr}`;
  const currentSeq = localStorage.getItem(key);
  let nextSeq = 1;
  
  if (currentSeq) {
    nextSeq = parseInt(currentSeq, 10) + 1;
  }
  
  // Store the new sequence, but we only increment when 'generating' effectively.
  // For the initial state, we just peek at what the next one SHOULD be.
  // The user can manually change it, but this gives a good default.
  // To avoid incrementing on every reload, we just check. We will increment in App.tsx if needed or just use current+1
  
  const seqStr = String(nextSeq).padStart(3, '0');
  return `MJPD${dateStr}${seqStr}`;
};

// We don't call generateReportCode() here immediately to avoid side effects during module load,
// but we provide a placeholder. The App component will set the correct one.
export const INITIAL_INFO: ProjectInfo = {
  reportCode: '', // Will be set on mount
  projectName: '示例商业中心项目',
  clientName: '河南某某置业有限公司',
  agencyName: '河南某某消防技术服务公司',
  reportDate: new Date().toLocaleDateString('zh-CN'),
  projectAddress: '郑州市郑东新区某某路88号',
  constructionUnit: '河南某某置业有限公司',
  designUnit: '某某建筑设计院',
  supervisorUnit: '某某工程监理有限公司',
  reviewUnit: '某某施工图审查中心',
  contractorUnit: '某某建设集团有限公司',
  subContractorUnit: '某某消防工程有限公司',
  contactPerson: '张三',
  contactPhone: '13800000000',
  commissionDate: '2023年10月01日',
  assessDate: '2023年10月15日',
  projectType: '新建',
  riskCategory: '一类高层公共建筑',
  remarks: '本工程各项消防设施运行正常。',
  introOverview: '本项目为商业综合体，地上20层，地下2层，总建筑面积30000平方米。',
  introClass: '一类高层，耐火等级一级。',
  introLayout: '总平面布局符合规范要求，消防车道环形布置，宽度4米。',
  introRoad: '设有环形消防车道，宽度大于4米，转弯半径满足消防车通行。',
  introPlan: '平面布置合理，消防控制室位于首层，直通室外。',
  introWall: '外墙采用A级保温材料，装饰层为不燃材料。',
  introDecor: '内部装修符合GB50222要求，疏散走道采用A级材料。',
  introSmoke: '防火分区面积符合规范，防火卷帘联动正常，防火门安装合格。',
  introEscape: '疏散楼梯宽度满足人员疏散要求，安全出口数量充足。',
  introFacility: '室内外消火栓系统、喷淋系统配置齐全，火灾自动报警系统运行正常。',
  assessors: '李四、王五',
  projectManager: '赵六',
  techDirector: '孙七',
};

export const INITIAL_DATA: ReportData = {
  info: INITIAL_INFO,
  buildings: [
    {
      id: 'b1',
      name: '1#楼',
      structure: '框剪',
      usage: '商业/办公',
      fireRating: '一级',
      floorsUp: '20',
      floorsDown: '2',
      height: '78.5',
      length: '60',
      areaCover: '1200',
      areaUp: '24000',
      areaDown: '4800',
    }
  ],
  selectedScopes: [
    'sys_1', 'sys_2', 'sys_3', 'sys_4', 'sys_5', 'sys_6', 
    'sys_7', 'sys_8', 'sys_9', 'sys_10', 'sys_11', 'sys_12', 
    'sys_13', 'sys_14', 'sys_15', 'sys_16', 'sys_17', 'sys_18'
  ],
  checklists: {},
};