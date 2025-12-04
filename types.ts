export interface Building {
  id: string;
  name: string;
  structure: string;
  usage: string;
  fireRating: string;
  floorsUp: string;
  floorsDown: string;
  height: string;
  length: string;
  areaCover: string;
  areaUp: string;
  areaDown: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  value: 'pass' | 'fail' | null; // null means not checked yet
  situation: string; // Text description of the on-site situation
}

export interface SystemChecklist {
  systemId: string;
  items: ChecklistItem[];
}

export interface ProjectInfo {
  reportCode: string;
  projectName: string;
  clientName: string; // 委托单位
  agencyName: string; // 技术服务机构
  reportDate: string;
  projectAddress: string;
  constructionUnit: string; // 建设单位
  designUnit: string;
  supervisorUnit: string; // 监理单位
  reviewUnit: string; // 施工图审查单位
  contractorUnit: string; // 施工单位
  subContractorUnit: string; // 消防分包
  contactPerson: string;
  contactPhone: string;
  commissionDate: string;
  assessDate: string;
  projectType: '新建' | '扩建' | '改建';
  riskCategory: string;
  remarks: string;
  // Intro texts
  introOverview: string;
  introClass: string;
  introLayout: string;
  introRoad: string;
  introPlan: string;
  introWall: string;
  introDecor: string;
  introSmoke: string;
  introEscape: string;
  introFacility: string;
  // Personnel
  assessors: string;
  projectManager: string;
  techDirector: string;
}

export interface ReportData {
  info: ProjectInfo;
  buildings: Building[];
  selectedScopes: string[]; // IDs of systems selected in "Scope"
  checklists: Record<string, SystemChecklist>; // Map systemId to checklist data
}

export interface SystemDefinition {
  id: string;
  name: string;
  categoryName: string; // e.g. (一) 建筑类别...
  tableNum: number;
  items: string[];
}