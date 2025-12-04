import {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  WidthType, AlignmentType, VerticalAlign, BorderStyle, HeadingLevel,
  PageBreak, CheckBox as DocxCheckBox, HeightRule, PageOrientation, UnderlineType
} from "docx";
import FileSaver from "file-saver";
import { ReportData } from "./types";
import { SYSTEMS, STANDARDS, getApplicableStandards } from "./constants";

// Helper to create a standard text paragraph with FangSong font
const createPara = (text: string, options: { bold?: boolean; size?: number; alignment?: typeof AlignmentType[keyof typeof AlignmentType]; indent?: number } = {}) => {
  return new Paragraph({
    alignment: options.alignment || AlignmentType.LEFT,
    indent: options.indent ? { left: options.indent } : undefined,
    children: [
      new TextRun({
        text: text,
        bold: options.bold,
        size: options.size || 24, // 24 half-points = 12pt
        font: "FangSong", // 仿宋
      }),
    ],
    spacing: { after: 120, line: 360 }, // Spacing
  });
};

// Helper for table cells with FangSong font
const createCell = (text: string, options: { colSpan?: number; rowSpan?: number; bold?: boolean; width?: string; fontSize?: number } = {}) => {
  return new TableCell({
    columnSpan: options.colSpan || 1,
    rowSpan: options.rowSpan || 1,
    verticalAlign: VerticalAlign.CENTER,
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text, bold: options.bold, size: options.fontSize || 22, font: "FangSong" })],
      }),
    ],
    width: options.width ? { size: parseInt(options.width), type: WidthType.DXA } : undefined,
  });
};

export const generateWordReport = async (data: ReportData) => {
  // --- Page 1: Cover ---
  const coverSection = {
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 2000, after: 1000, line: 540 },
        children: [new TextRun({ text: "河南省建设工程消防现场评定报告", bold: true, size: 48, font: "FangSong" })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 6600, line: 540 }, // 减少间距，往上移约3行
        children: [new TextRun({ text: `报告编号:${data.info.reportCode}`, size: 28, font: "FangSong" })],
      }),
      // Info box at bottom - no table, just paragraphs
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { line: 465 }, // 1.5倍行距 (31*15=465)
        children: [
          new TextRun({ text: "工程名称:", size: 31, font: "FangSong" }),
          new TextRun({ text: data.info.projectName, size: 31, font: "FangSong", underline: { type: UnderlineType.SINGLE } })
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { line: 465 },
        children: [
          new TextRun({ text: "委托单位:", size: 31, font: "FangSong" }),
          new TextRun({ text: data.info.clientName, size: 31, font: "FangSong", underline: { type: UnderlineType.SINGLE } })
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { line: 465 },
        children: [
          new TextRun({ text: "技术服务机构(印章):", size: 31, font: "FangSong" }),
          new TextRun({ text: data.info.agencyName, size: 31, font: "FangSong", underline: { type: UnderlineType.SINGLE } })
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { line: 465 },
        children: [
          new TextRun({ text: "日 期:", size: 31, font: "FangSong" }),
          new TextRun({ text: data.info.reportDate, size: 31, font: "FangSong", underline: { type: UnderlineType.SINGLE } })
        ],
      }),
      new Paragraph({ children: [new PageBreak()] }), // Page Break
    ],
  };

  // --- Page 2: Instructions ---
  const instructionsSection = {
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: "编制说明", bold: true, size: 36, font: "FangSong" })],
        spacing: { before: 800, after: 400 },
      }),
      createPara("1.本报告适用于河南省建设工程消防设计审查验收历史遗留问题专项治理、河南省历史遗留问题导致不动产“登记难”清理化解等工作中第三方消防技术服务机构开展建设工程消防现场评定等业务工作；"),
      createPara("2.报告具体内容应根据工程现场实际情况进行编制；"),
      createPara("3.报告编制依据《中华人民共和国建筑法》《中华人民共和国消防法》《建设工程质量管理条例》《建设工程消防设计审查验收管理暂行规定》（住房和城乡建设部令第 58 号）《建设工程消防设计审查验收工作细则》等有关规定；"),
      createPara("4.现场评定：现场应全面检查。建设工程消防审验资料完善的，可依据经审查合格的消防设计文件和涉及消防的建设工程竣工图纸、消防设计审查意见开展评定；不完善的，依据国家工程建设消防技术标准开展评定；"),
      createPara("5.报告编写："),
      createPara("（ 1 ）评定报告主体分为现场评定记录表+证明材料两部分；", { indent: 400 }),
      createPara("（2）记录表现场评定情况一栏应填写评定的内容、方法、数据、结论，评定数据、结论应有证明材料；", { indent: 400 }),
      createPara("（3 ）记录表设定的内容，应逐项填写，不涉及的项目，在“现场评定情况”栏划 “ \ ”；", { indent: 400 }),
      createPara("（4）评定报告应进行编号，编号由技术服务机构按年度统一编排，应当保持连续，不得涂改；", { indent: 400 }),
      createPara("（5 ）报告中注明“印章”处加盖单位印章，编制完成的技术文件应加盖骑缝章。参与人员应签字或加盖执业印章。复制报告应重新加盖印章，无效。", { indent: 400 }),
      new Paragraph({ children: [new PageBreak()] }),
    ],
  };

  // --- Page 3: Overview Table ---
  // Helper for Project Type Checkboxes
  const checkMark = (condition: boolean) => condition ? "☑" : "□";
  
  // Unified overview and building table - ensure consistent 4 columns for info rows
  const buildingHeaderCells = [
    createCell("单体名称", { rowSpan: 2, width: "1600", fontSize: 20 }), 
    createCell("结构类型", { rowSpan: 2, width: "1000", fontSize: 20 }),
    createCell("使用性质", { rowSpan: 2, width: "1200", fontSize: 20 }), 
    createCell("耐火\n等级", { rowSpan: 2, width: "700", fontSize: 20 }),
    createCell("层数", { colSpan: 2, fontSize: 20 }), 
    createCell("高度\n(m)", { rowSpan: 2, width: "600", fontSize: 20 }),
    createCell("占地面积\n(㎡)", { rowSpan: 2, width: "1000", fontSize: 20 }), 
    createCell("建筑面积(㎡)", { colSpan: 2, fontSize: 20 })
  ];
  
  const buildingSubHeaderCells = [
    createCell("地上", { width: "500", fontSize: 20 }), 
    createCell("地下", { width: "500", fontSize: 20 }), 
    createCell("地上", { width: "950", fontSize: 20 }), 
    createCell("地下", { width: "950", fontSize: 20 })
  ];
  
  const buildingRows = data.buildings.map(b => new TableRow({
    children: [
      createCell(b.name, { width: "1600", fontSize: 20 }), 
      createCell(b.structure, { width: "1000", fontSize: 20 }), 
      createCell(b.usage, { width: "1200", fontSize: 20 }), 
      createCell(b.fireRating, { width: "700", fontSize: 20 }),
      createCell(b.floorsUp, { width: "500", fontSize: 20 }), 
      createCell(b.floorsDown, { width: "500", fontSize: 20 }), 
      createCell(b.height, { width: "600", fontSize: 20 }),
      createCell(b.areaCover, { width: "1000", fontSize: 20 }), 
      createCell(b.areaUp, { width: "950", fontSize: 20 }), 
      createCell(b.areaDown, { width: "950", fontSize: 20 })
    ]
  }));
  
  // Single unified table with 11 columns (matching building info structure)
  const projectTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      // Row 1: 工程名称
      new TableRow({ children: [
        createCell("工程名称", { bold: true }),
        createCell(data.info.projectName, { colSpan: 10 })
      ]}),
      // Row 2: 工程地址
      new TableRow({ children: [
        createCell("工程地址", { bold: true }),
        createCell(data.info.projectAddress, { colSpan: 10 })
      ]}),
      // Row 3: 建设单位 | 设计单位
      new TableRow({ children: [
        createCell("建设单位", { bold: true }),
        createCell(data.info.constructionUnit, { colSpan: 4 }),
        createCell("设计单位", { bold: true }),
        createCell(data.info.designUnit, { colSpan: 5 })
      ]}),
      // Row 4: 监理单位 | 施工图审查单位
      new TableRow({ children: [
        createCell("监理单位", { bold: true }),
        createCell(data.info.supervisorUnit, { colSpan: 4 }),
        createCell("施工图审查单位", { bold: true }),
        createCell(data.info.reviewUnit, { colSpan: 5 })
      ]}),
      // Row 5: 施工单位 | 消防施工分包单位
      new TableRow({ children: [
        createCell("施工单位", { bold: true }),
        createCell(data.info.contractorUnit, { colSpan: 4 }),
        createCell("消防施工分包单位", { bold: true }),
        createCell(data.info.subContractorUnit, { colSpan: 5 })
      ]}),
      // Row 6: 委托单位 | 委托人/联系人
      new TableRow({ children: [
        createCell("委托单位", { bold: true }),
        createCell(data.info.clientName, { colSpan: 4 }),
        createCell("委托人/联系人", { bold: true }),
        createCell(data.info.contactPerson, { colSpan: 5 })
      ]}),
      // Row 7: 联系电话 | 委托日期 | 现场评定日期
      new TableRow({ children: [
        createCell("联系电话", { bold: true }),
        createCell(data.info.contactPhone, { colSpan: 2 }),
        createCell("委托日期", { bold: true }),
        createCell(data.info.commissionDate, { colSpan: 3 }),
        createCell("现场评定日期", { bold: true }),
        createCell(data.info.assessDate, { colSpan: 3 })
      ]}),
      // Row 8: 工程概况标题
      new TableRow({ children: [
        createCell("工 程 概 况", { colSpan: 11, bold: true })
      ]}),
      // Row 9: 工程类别
      new TableRow({ children: [
        createCell("工程类别", { bold: true }),
        createCell(`${checkMark(data.info.projectType === '新建')}新建  ${checkMark(data.info.projectType === '扩建')}扩建  ${checkMark(data.info.projectType === '改建')}改建`, { colSpan: 10 })
      ]}),
      // Row 10: 火灾危险性类别
      new TableRow({ children: [
        createCell("火灾危险性类别", { bold: true }),
        createCell(data.info.riskCategory, { colSpan: 10 })
      ]}),
      // Row 11: 建筑信息表头第一行
      new TableRow({ children: [
        createCell("单体建筑名称", { rowSpan: 2 }),
        createCell("结构类型", { rowSpan: 2 }),
        createCell("使用性质", { rowSpan: 2 }),
        createCell("耐火等级", { rowSpan: 2 }),
        createCell("层 数", { colSpan: 2 }),
        createCell("高度", { rowSpan: 2 }),
        createCell("长度", { rowSpan: 2 }),
        createCell("占地面积(㎡)", { rowSpan: 2 }),
        createCell("建筑面积(㎡)", { colSpan: 2 })
      ]}),
      // Row 12: 建筑信息表头第二行
      new TableRow({ children: [
        createCell("地上"),
        createCell("地下"),
        createCell("地上"),
        createCell("地下")
      ]}),
      // Building data rows
      ...data.buildings.map(b => new TableRow({
        children: [
          createCell(b.name),
          createCell(b.structure),
          createCell(b.usage),
          createCell(b.fireRating),
          createCell(b.floorsUp),
          createCell(b.floorsDown),
          createCell(b.height),
          createCell(b.length || ""),
          createCell(b.areaCover),
          createCell(b.areaUp),
          createCell(b.areaDown)
        ]
      })),
      // 备注行
      new TableRow({ children: [
        createCell("备注", { bold: true }),
        createCell(data.info.remarks, { colSpan: 10 })
      ]}),
    ],
  });

  // Buildings table is now merged into overviewTable above

  const overviewSection = {
    children: [
      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "河南省建设工程消防现场评定报告", bold: true, size: 32, font: "FangSong" })], spacing: { after: 400 } }),
      projectTable,
      new Paragraph({ children: [new PageBreak()] }),
    ],
  };

  // --- Page 4: Description ---
  const descSection = {
    children: [
      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "工 程 简 介", bold: true, size: 36, font: "FangSong" })], spacing: { after: 400 } }),
      createPara("项目概况", { bold: true }), createPara(data.info.introOverview),
      createPara("建筑类别和耐火等级", { bold: true }), createPara(data.info.introClass),
      createPara("总平面布局", { bold: true }), createPara(data.info.introLayout),
      createPara("消防车道", { bold: true }), createPara(data.info.introRoad),
      createPara("平面布置", { bold: true }), createPara(data.info.introPlan),
      createPara("建筑外墙、屋面保温和建筑外墙装饰", { bold: true }), createPara(data.info.introWall),
      createPara("建筑内部装修防火", { bold: true }), createPara(data.info.introDecor),
      createPara("防火防烟分隔", { bold: true }), createPara(data.info.introSmoke),
      createPara("安全疏散", { bold: true }), createPara(data.info.introEscape),
      createPara("消防设施", { bold: true }), createPara(data.info.introFacility),
      new Paragraph({ children: [new PageBreak()] }),
    ],
  };

  // --- Page 5: Scope ---
  const chineseNums = ['一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五','十六','十七','十八'];
  const scopeParas = SYSTEMS.map((sys, idx) => {
    const isSelected = data.selectedScopes.includes(sys.id);
    return createPara(`${chineseNums[idx]}、${sys.name} ${isSelected ? '' : '（此处挖坑设置为可选）'}`, { 
        bold: isSelected, 
        size: 24,
        indent: 400
    });
  });

  const scopeSection = {
    children: [
      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "评 定 范 围", bold: true, size: 36, font: "FangSong" })], spacing: { after: 400 } }),
      ...scopeParas,
      new Paragraph({ children: [new PageBreak()] }),
    ],
  };

  // --- Page 6: Standards ---
  const applicableStandards = getApplicableStandards(data.info.commissionDate);
  const stdParas = applicableStandards.map(s => createPara(s, { size: 22 }));
  const standardsSection = {
    children: [
      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "评 定 依 据", bold: true, size: 36, font: "FangSong" })], spacing: { after: 400 } }),
      ...stdParas,
      createPara("（注：本表所列工程建设消防技术标准仅作为示例，应由技术服务机构根据工程实际情况填写。）", { size: 20 }),
      new Paragraph({ children: [new PageBreak()] }),
    ],
  };

  // --- Page 7: Summary ---
  const summaryRows = [];
  // Header
  summaryRows.push(new TableRow({
    children: [
      createCell("序号"), createCell("评定系统类别"), createCell("系统判定"),
      createCell("序号"), createCell("评定系统类别"), createCell("系统判定"),
    ]
  }));
  
  // Rows
  for (let i = 0; i < 9; i++) {
    const leftSys = SYSTEMS[i];
    const rightSys = SYSTEMS[i + 9];
    const leftSel = data.selectedScopes.includes(leftSys.id);
    const rightSel = rightSys && data.selectedScopes.includes(rightSys.id);
    
    summaryRows.push(new TableRow({
      children: [
        createCell(`${i + 1}`), createCell(leftSys.name), createCell("□合格 □不合格"),
        createCell(`${i + 10}`), createCell(rightSys ? rightSys.name : ""), createCell(rightSys ? "□合格 □不合格" : "")
      ]
    }));
  }

  const summarySection = {
    children: [
       new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: summaryRows }),
       new Paragraph({ text: "" }),
       // Conclusion Box
       new Table({
         width: { size: 100, type: WidthType.PERCENTAGE },
         rows: [
           new TableRow({ children: [ new TableCell({ children: [
             createPara("经对项目进行的资料审阅和现场评定，根据《建设工程消防设计审查验收管理暂行规定》《建设工程消防设计审查验收工作细则》，按照经审查合格的消防设计文件和涉及消防的建设工程竣工图纸、消防设计审查意见或国家工程建设消防技术标准，该建设工程现场评定结论："),
             new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "合格。", bold: true, size: 32, font: "FangSong" })], spacing: { before: 800, after: 800 } }),
             createPara("其中，各项评定记录结果详见评定记录表。"),
             new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: data.info.agencyName, font: "FangSong" })], spacing: { before: 2000 } }),
             new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: data.info.assessDate, font: "FangSong" })], spacing: { after: 400 } }),
           ]}) ]})
         ]
       }),
       new Paragraph({ text: "" }),
       // Signatures - matching the layout in image 1
       new Table({
         width: { size: 100, type: WidthType.PERCENTAGE },
         rows: [
           new TableRow({ children: [createCell("现场评定人员"), createCell(data.info.assessors, { colSpan: 3 })] }),
           new TableRow({ children: [createCell("项目负责人"), createCell(data.info.projectManager), createCell("技术负责人"), createCell(data.info.techDirector)] }),
         ]
       }),
       // No page break here because we are starting new LANDSCAPE section next
    ]
  };

  // --- Pages 8+: Checklists (LANDSCAPE) ---
  const checklistSections = data.selectedScopes.map(sysId => {
    const sys = SYSTEMS.find(s => s.id === sysId);
    const checklist = data.checklists[sysId];
    if (!sys || !checklist) return null;

    const headerRow = new TableRow({
      children: [
        createCell("项目类别", { width: "1200" }), 
        createCell("项目名称", { width: "3000" }), 
        createCell("现场评定情况", { width: "4500" }), 
        createCell("评定结果\n(是否合格)", { width: "1500" })
      ]
    });

    const rows = checklist.items.map((item, idx) => {
      const cells = [];
      if (idx === 0) {
        cells.push(createCell(sys.categoryName, { rowSpan: checklist.items.length, width: "1200" }));
      }
      cells.push(createCell(item.label, { width: "3000" }));
      cells.push(createCell(item.situation || "", { width: "4500" }));
      
      // 判断现场评定情况
      const situation = (item.situation || '').trim();
      const isNotApplicable = situation === '\\' || situation === '\\';
      const hasContent = situation.length > 0 && !isNotApplicable;
      
      // 逼辑：
      // 1. 如果是"\\"，都不打勾
      // 2. 如果有文字内容，"是"打勾
      // 3. 其他情况根据value决定
      let isPass = false;
      let isFail = false;
      
      if (isNotApplicable) {
        // 不涉及，都不打勾
        isPass = false;
        isFail = false;
      } else if (hasContent) {
        // 有文字内容，自动打勾"是"
        isPass = true;
        isFail = false;
      } else {
        // 空白或其他情况，根据value决定
        isPass = item.value === 'pass';
        isFail = item.value === 'fail';
      }
      
      cells.push(createCell(
        `是 ${checkMark(isPass)}     否 ${checkMark(isFail)}`,
        { width: "1500" }
      ));
      return new TableRow({ children: cells, height: { value: 2000, rule: HeightRule.ATLEAST } });
    });

    return {
      properties: {
         page: {
           size: {
             orientation: PageOrientation.LANDSCAPE,
           },
           margin: {
             top: 1134,
             right: 1134,
             bottom: 1134,
             left: 1134,
           },
         },
       },
      children: [
        new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `表 ${sys.tableNum} ${sys.name}现场评定记录表`, bold: true, size: 32, font: "FangSong" })], spacing: { after: 400 } }),
        new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [headerRow, ...rows] }),
        new Paragraph({ children: [new PageBreak()] }),
      ]
    };
  }).filter(Boolean);

  // --- Evidence Pages (LANDSCAPE) ---
  const evidenceSections = data.selectedScopes.map((sysId, index) => {
     const sys = SYSTEMS.find(s => s.id === sysId);
     if (!sys) return null;

     return {
       properties: {
         page: {
           size: {
             orientation: PageOrientation.LANDSCAPE,
           },
           margin: {
             top: 1134,
             right: 1134,
             bottom: 1134,
             left: 1134,
           },
         },
       },
       children: [
         new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `表19 建设工程消防现场评定报告有关证明材料`, bold: true, size: 32, font: "FangSong" })], spacing: { after: 400 } }),
         new Table({
           width: { size: 100, type: WidthType.PERCENTAGE },
           rows: [
             new TableRow({ children: [createCell("证明材料"), createCell("证明材料"), createCell("证明材料")] }),
             new TableRow({ height: { value: 6000, rule: 'atLeast' }, children: [createCell(""), createCell(""), createCell("")] }),
             new TableRow({ children: [createCell(sys.name, { colSpan: 3 })] })
           ]
         }),
         createPara("注：按项目进行分类整理。", { size: 20 }),
       ]
     };
  }).filter(Boolean);

  // --- Assemble Document ---
  // Section 1 (Portrait)
  // Section 2... (Landscape Checklists + Evidence)
  
  const portraitContent = [
     ...coverSection.children,
     ...instructionsSection.children,
     ...overviewSection.children,
     ...descSection.children,
     ...scopeSection.children,
     ...standardsSection.children,
     ...summarySection.children,
  ];

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              orientation: PageOrientation.PORTRAIT,
            },
            margin: {
              top: 1134,    // 2cm
              right: 1134,  // 2cm
              bottom: 1134, // 2cm
              left: 1134,   // 2cm
            },
          },
        },
        children: portraitContent
      },
      ...(checklistSections as any),
      ...(evidenceSections as any)
    ],
  });

  const blob = await Packer.toBlob(doc);
  FileSaver.saveAs(blob, `消防现场评定报告_${data.info.projectName}.docx`);
};