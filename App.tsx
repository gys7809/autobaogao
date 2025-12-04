import React, { useState, useEffect } from 'react';
import { ReportData, ProjectInfo, ChecklistItem } from './types';
import { SYSTEMS, INITIAL_DATA, STANDARDS, generateReportCode } from './constants';
import { generateWordReport } from './wordGenerator';
import { analyzeProjectData } from './aiHelper';
import { 
  FileText, 
  Home, 
  List, 
  CheckSquare, 
  Printer, 
  Plus, 
  Trash2, 
  Save,
  PenTool,
  Download,
  Sparkles,
  X,
  Loader2,
  Upload,
  Image as ImageIcon,
  File as FileIcon
} from 'lucide-react';

// --- Helper Components ---

const SectionHeader = ({ title, icon: Icon }: { title: string; icon: any }) => (
  <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-200 text-blue-700">
    <Icon className="w-5 h-5" />
    <h2 className="text-xl font-bold">{title}</h2>
  </div>
);

const InputGroup = ({ label, children }: React.PropsWithChildren<{ label: string }>) => (
  <div className="mb-3">
    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
    {children}
  </div>
);

// --- Main App ---

export default function App() {
  const [data, setData] = useState<ReportData>(INITIAL_DATA);
  const [activeTab, setActiveTab] = useState<'info' | 'buildings' | 'desc' | 'scope' | 'checklist'>('info');
  const [activeSystemId, setActiveSystemId] = useState<string | null>(null);
  
  // AI Modal State
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiInputText, setAiInputText] = useState('');
  const [aiFiles, setAiFiles] = useState<File[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Initialize report code on mount
  useEffect(() => {
    const code = generateReportCode();
    // Only set if current is empty or default placeholder from constants
    if (!data.info.reportCode || data.info.reportCode.length < 5) {
      updateInfo('reportCode', code);
      // Persist the incremented sequence
      const today = new Date();
      const dateStr = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
      const seqStr = code.slice(-3);
      localStorage.setItem(`report_seq_${dateStr}`, String(parseInt(seqStr, 10)));
    }
  }, []);

  // Initialize checklists when scope changes
  useEffect(() => {
    const newChecklists = { ...data.checklists };
    let changed = false;

    data.selectedScopes.forEach(sysId => {
      if (!newChecklists[sysId]) {
        const sysDef = SYSTEMS.find(s => s.id === sysId);
        if (sysDef) {
          newChecklists[sysId] = {
            systemId: sysId,
            items: sysDef.items.map((label, idx) => ({
              id: `${sysId}_item_${idx}`,
              label,
              value: null, // Default null (neither Pass nor Fail)
              situation: '符合规范要求'
            }))
          };
          changed = true;
        }
      }
    });

    if (changed) {
      setData(prev => ({ ...prev, checklists: newChecklists }));
    }
  }, [data.selectedScopes]);

  // Sync Selected Scope with Project Introduction
  useEffect(() => {
    const newData = { ...data };
    let hasChange = false;

    // Define mapping from System ID to Intro Field
    const mapping: Record<string, keyof ProjectInfo> = {
      'sys_1': 'introClass',
      'sys_2': 'introLayout',
      'sys_3': 'introPlan',
      'sys_4': 'introWall',
      'sys_5': 'introDecor',
      'sys_6': 'introSmoke',
      'sys_8': 'introEscape',
      // sys_10 to sys_17 usually map to introFacility
    };

    // Helper to update field if needed
    const ensureField = (sysId: string, field: keyof ProjectInfo) => {
      const isSelected = data.selectedScopes.includes(sysId);
      const currentVal = newData.info[field] as string;

      if (!isSelected) {
        // If not selected, mark as N/A unless it's already marked
        if (!currentVal.includes('不涉及')) {
          // If it's introFacility, we need to check ALL facility systems
          if (field === 'introFacility') {
             const facilitySystems = ['sys_10', 'sys_11', 'sys_12', 'sys_13', 'sys_14', 'sys_15', 'sys_16', 'sys_17'];
             const anyFacilitySelected = facilitySystems.some(s => data.selectedScopes.includes(s));
             if (!anyFacilitySelected) {
               newData.info[field] = '本工程不涉及相关消防设施。';
               hasChange = true;
             }
          } else {
             newData.info[field] = '本工程不涉及该内容。';
             hasChange = true;
          }
        }
      } else {
        // If selected, ensure it has content (not just "N/A")
        if (currentVal.includes('不涉及') || !currentVal) {
          if (field === 'introFacility') {
             newData.info[field] = '消防设施配置齐全，功能正常。';
          } else {
             newData.info[field] = '符合国家工程建设消防技术标准要求。';
          }
          hasChange = true;
        }
      }
    };

    Object.entries(mapping).forEach(([sysId, field]) => {
      ensureField(sysId, field);
    });

    // Handle facility group separately since multiple systems map to one intro field
    const facilitySystems = ['sys_10', 'sys_11', 'sys_12', 'sys_13', 'sys_14', 'sys_15', 'sys_16', 'sys_17'];
    const anyFacilitySelected = facilitySystems.some(s => data.selectedScopes.includes(s));
    if (anyFacilitySelected) {
       if ((newData.info.introFacility as string).includes('不涉及')) {
          newData.info.introFacility = '消防设施配置齐全，功能正常。';
          hasChange = true;
       }
    } else {
       if (!(newData.info.introFacility as string).includes('不涉及')) {
         newData.info.introFacility = '本工程不涉及相关消防设施。';
         hasChange = true;
       }
    }

    if (hasChange) {
      setData(newData);
    }
  }, [data.selectedScopes]);


  const updateInfo = (field: keyof ProjectInfo, value: string) => {
    // Date validation logic
    if (field === 'commissionDate' || field === 'assessDate') {
      const reportDate = field === 'commissionDate' || field === 'assessDate' 
        ? data.info.reportDate 
        : value;
      
      if (field === 'commissionDate' && reportDate) {
        // 委托日期小于报告日期6天
        const commissionDate = new Date(value);
        const reportDateObj = new Date(reportDate);
        const diffDays = Math.floor((reportDateObj.getTime() - commissionDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (diffDays < 6) {
          alert('委托日期必须小于报告日期6天！');
          return;
        }
      }
      
      if (field === 'assessDate' && reportDate) {
        // 现场评定日期小于报告日期3天
        const assessDate = new Date(value);
        const reportDateObj = new Date(reportDate);
        const diffDays = Math.floor((reportDateObj.getTime() - assessDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (diffDays < 3) {
          alert('现场评定日期必须小于报告日期3天！');
          return;
        }
      }
    }
    
    setData(prev => ({ ...prev, info: { ...prev.info, [field]: value } }));
  };

  const handleDownloadWord = async () => {
    try {
      await generateWordReport(data);
    } catch (error) {
      console.error("Error generating word doc:", error);
      alert("生成Word文档时出错，请重试。");
    }
  };

  const handleAiFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const newFiles = Array.from(files) as File[];
      console.log('Selected files:', newFiles.map((f: File) => f.name));
      setAiFiles(prev => {
        const updated = [...prev, ...newFiles];
        console.log('Total files:', updated.length);
        return updated;
      });
    }
    // Reset input value to allow selecting the same file again if needed
    e.target.value = '';
  };

  const removeAiFile = (index: number) => {
    setAiFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleAiAnalyze = async () => {
    if (!aiInputText.trim() && aiFiles.length === 0) {
      alert("请输入文字或上传至少一张图片");
      return;
    }

    // Check API key
    if (!process.env.API_KEY && !process.env.GEMINI_API_KEY) {
      alert("未配置 Google AI API Key！\n\n请按以下步骤配置：\n1. 在项目根目录创建 .env 文件\n2. 添加内容：API_KEY=你的API密钥\n3. 从 https://ai.google.dev/ 获取 API Key\n4. 重启开发服务器");
      return;
    }

    setIsAnalyzing(true);
    try {
      console.log('Starting AI analysis with:', {
        textLength: aiInputText.length,
        filesCount: aiFiles.length,
        fileNames: aiFiles.map(f => f.name)
      });

      const result = await analyzeProjectData(aiInputText, aiFiles, data);
      
      console.log('AI analysis result:', result);
      
      const newData = { ...data };

      if (result.info) {
        newData.info = { ...newData.info, ...result.info };
      }

      if (result.buildings && result.buildings.length > 0) {
        // Replace existing buildings if AI finds new ones, or just use the AI ones if it's a fresh start
        // Here we'll map AI result to our Building type structure
        const aiBuildings = result.buildings.map((b: any, idx: number) => ({
          id: data.buildings[idx]?.id || Date.now().toString() + idx,
          name: b.name || '',
          structure: b.structure || '',
          usage: b.usage || '',
          fireRating: b.fireRating || '',
          floorsUp: b.floorsUp || '',
          floorsDown: b.floorsDown || '',
          height: b.height || '',
          length: b.length || '',
          areaCover: b.areaCover || '',
          areaUp: b.areaUp || '',
          areaDown: b.areaDown || ''
        }));
        newData.buildings = aiBuildings;
      }

      if (result.checklists) {
        Object.entries(result.checklists).forEach(([sysId, aiChecklist]: [string, any]) => {
          if (newData.checklists[sysId]) {
            // Update items
            const currentItems = newData.checklists[sysId].items;
            if (aiChecklist.items) {
               aiChecklist.items.forEach((aiItem: any) => {
                 // Fuzzy match label
                 const matchIdx = currentItems.findIndex(i => i.label === aiItem.label);
                 if (matchIdx !== -1) {
                   currentItems[matchIdx] = {
                     ...currentItems[matchIdx],
                     situation: aiItem.situation || currentItems[matchIdx].situation,
                     value: aiItem.value || currentItems[matchIdx].value
                   };
                 }
               });
            }
          }
        });
      }

      setData(newData);
      setIsAiModalOpen(false);
      setAiInputText('');
      setAiFiles([]);
      alert("智能填充完成！请检查评定表和工程简介是否一致。");

    } catch (e: any) {
      console.error('AI analysis error:', e);
      let errorMsg = "AI分析失败，请稍后重试。";
      
      if (e.message?.includes('API key')) {
        errorMsg = "API Key 配置错误，请检查 .env 文件";
      } else if (e.message?.includes('network') || e.message?.includes('fetch')) {
        errorMsg = "网络连接失败，请检查网络连接";
      } else if (e.message?.includes('quota') || e.message?.includes('limit')) {
        errorMsg = "API 调用额度已用尽，请稍后再试";
      } else if (aiFiles.length > 0) {
        errorMsg = "文件处理失败，请确保上传的是图片或PDF文件";
      }
      
      alert(errorMsg + "\n\n详细错误：" + (e.message || e));
    } finally {
      setIsAnalyzing(false);
    }
  };

  // --- Render Sections ---

  const renderInfoForm = () => (
    <div className="space-y-4">
      <SectionHeader title="基础信息 (Cover & Basic Info)" icon={Home} />
      {/* 改用 grid 分区域布局：上半部分（报告编号、日期、工程名称）+ 下半部分（底部信息） */}
      <div className="grid grid-cols-2 gap-4 grid-rows-[auto_1fr_auto]">
        {/* 第一行：报告编号、报告日期 */}
        <InputGroup label="报告编号">
          <input className="w-full border rounded p-2 bg-gray-100" value={data.info.reportCode} readOnly />
        </InputGroup>
        <InputGroup label="报告日期">
          <input className="w-full border rounded p-2" value={data.info.reportDate} onChange={e => updateInfo('reportDate', e.target.value)} />
        </InputGroup>

        {/* 第二行：工程名称（跨两列） */}
        <InputGroup label="工程名称" className="col-span-2">
          <input className="w-full border rounded p-2" value={data.info.projectName} onChange={e => updateInfo('projectName', e.target.value)} />
        </InputGroup>

        {/* 第三行：工程地址（跨两列） */}
        <InputGroup label="工程地址" className="col-span-2">
          <input className="w-full border rounded p-2" value={data.info.projectAddress} onChange={e => updateInfo('projectAddress', e.target.value)} />
        </InputGroup>

        {/* 底部区域：委托单位、技术服务机构、日期（跨两列，靠下对齐） */}
        <div className="col-span-2 flex flex-col justify-end space-y-4 mt-auto">
          <InputGroup label="委托单位">
            <input className="w-full border rounded p-2" value={data.info.clientName} onChange={e => updateInfo('clientName', e.target.value)} />
          </InputGroup>
          <InputGroup label="技术服务机构">
            <input className="w-full border rounded p-2" value={data.info.agencyName} onChange={e => updateInfo('agencyName', e.target.value)} />
          </InputGroup>
          <InputGroup label="日期">
            <input className="w-full border rounded p-2" value={data.info.reportDate} onChange={e => updateInfo('reportDate', e.target.value)} />
          </InputGroup>
        </div>
      </div>

      <div className="border-t pt-4 mt-4">
        <h3 className="font-semibold mb-3">责任主体信息</h3>
        <div className="grid grid-cols-2 gap-4">
          <InputGroup label="建设单位">
            <input className="w-full border rounded p-2" value={data.info.constructionUnit} onChange={e => updateInfo('constructionUnit', e.target.value)} />
          </InputGroup>
          <InputGroup label="设计单位">
            <input className="w-full border rounded p-2" value={data.info.designUnit} onChange={e => updateInfo('designUnit', e.target.value)} />
          </InputGroup>
          <InputGroup label="监理单位">
            <input className="w-full border rounded p-2" value={data.info.supervisorUnit} onChange={e => updateInfo('supervisorUnit', e.target.value)} />
          </InputGroup>
          <InputGroup label="施工图审查单位">
            <input className="w-full border rounded p-2" value={data.info.reviewUnit} onChange={e => updateInfo('reviewUnit', e.target.value)} />
          </InputGroup>
          <InputGroup label="施工单位">
            <input className="w-full border rounded p-2" value={data.info.contractorUnit} onChange={e => updateInfo('contractorUnit', e.target.value)} />
          </InputGroup>
          <InputGroup label="消防分包单位">
            <input className="w-full border rounded p-2" value={data.info.subContractorUnit} onChange={e => updateInfo('subContractorUnit', e.target.value)} />
          </InputGroup>
          <InputGroup label="委托人/联系人">
            <input className="w-full border rounded p-2" value={data.info.contactPerson} onChange={e => updateInfo('contactPerson', e.target.value)} />
          </InputGroup>
          <InputGroup label="联系电话">
            <input className="w-full border rounded p-2" value={data.info.contactPhone} onChange={e => updateInfo('contactPhone', e.target.value)} />
          </InputGroup>
          <InputGroup label="委托日期">
            <input className="w-full border rounded p-2" value={data.info.commissionDate} onChange={e => updateInfo('commissionDate', e.target.value)} />
          </InputGroup>
          <InputGroup label="现场评定日期">
            <input className="w-full border rounded p-2" value={data.info.assessDate} onChange={e => updateInfo('assessDate', e.target.value)} />
          </InputGroup>
        </div>
      </div>

      <div className="border-t pt-4 mt-4">
        <h3 className="font-semibold mb-3">工程属性</h3>
        <div className="grid grid-cols-2 gap-4">
          <InputGroup label="工程类别">
            <select 
              className="w-full border rounded p-2" 
              value={data.info.projectType}
              onChange={e => updateInfo('projectType', e.target.value as any)}
            >
              <option value="新建">新建</option>
              <option value="扩建">扩建</option>
              <option value="改建">改建</option>
            </select>
          </InputGroup>
          <InputGroup label="火灾危险性类别">
            <input className="w-full border rounded p-2" value={data.info.riskCategory} onChange={e => updateInfo('riskCategory', e.target.value)} />
          </InputGroup>
          <InputGroup label="备注">
            <textarea className="w-full border rounded p-2" value={data.info.remarks} onChange={e => updateInfo('remarks', e.target.value)} />
          </InputGroup>
        </div>
      </div>
      
      <div className="border-t pt-4 mt-4">
        <h3 className="font-semibold mb-3">签字人员</h3>
        <div className="grid grid-cols-2 gap-4">
          <InputGroup label="现场评定人员">
            <input className="w-full border rounded p-2" value={data.info.assessors} onChange={e => updateInfo('assessors', e.target.value)} />
          </InputGroup>
          <InputGroup label="项目负责人">
            <input className="w-full border rounded p-2" value={data.info.projectManager} onChange={e => updateInfo('projectManager', e.target.value)} />
          </InputGroup>
          <InputGroup label="技术负责人">
            <input className="w-full border rounded p-2" value={data.info.techDirector} onChange={e => updateInfo('techDirector', e.target.value)} />
          </InputGroup>
        </div>
      </div>
    </div>
  );

  const renderBuildingForm = () => (
    <div className="space-y-4">
      <SectionHeader title="单体建筑信息" icon={List} />
      {data.buildings.map((b, idx) => (
        <div key={b.id} className="bg-gray-50 p-4 rounded border mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="font-bold text-gray-700">建筑 #{idx + 1}</span>
            <button 
              onClick={() => setData(prev => ({...prev, buildings: prev.buildings.filter(x => x.id !== b.id)}))}
              className="text-red-500 hover:text-red-700"
            >
              <Trash2 size={18}/>
            </button>
          </div>
          <div className="grid grid-cols-3 gap-3">
             <input placeholder="建筑名称" className="border rounded p-1" value={b.name} onChange={e => {
                const newBuildings = [...data.buildings];
                newBuildings[idx].name = e.target.value;
                setData(prev => ({...prev, buildings: newBuildings}));
             }} />
             <input placeholder="结构类型" className="border rounded p-1" value={b.structure} onChange={e => {
                const newBuildings = [...data.buildings];
                newBuildings[idx].structure = e.target.value;
                setData(prev => ({...prev, buildings: newBuildings}));
             }} />
             <input placeholder="使用性质" className="border rounded p-1" value={b.usage} onChange={e => {
                const newBuildings = [...data.buildings];
                newBuildings[idx].usage = e.target.value;
                setData(prev => ({...prev, buildings: newBuildings}));
             }} />
             <input placeholder="耐火等级" className="border rounded p-1" value={b.fireRating} onChange={e => {
                const newBuildings = [...data.buildings];
                newBuildings[idx].fireRating = e.target.value;
                setData(prev => ({...prev, buildings: newBuildings}));
             }} />
             <input placeholder="地上层数" className="border rounded p-1" value={b.floorsUp} onChange={e => {
                const newBuildings = [...data.buildings];
                newBuildings[idx].floorsUp = e.target.value;
                setData(prev => ({...prev, buildings: newBuildings}));
             }} />
             <input placeholder="地下层数" className="border rounded p-1" value={b.floorsDown} onChange={e => {
                const newBuildings = [...data.buildings];
                newBuildings[idx].floorsDown = e.target.value;
                setData(prev => ({...prev, buildings: newBuildings}));
             }} />
             <input placeholder="高度(m)" className="border rounded p-1" value={b.height} onChange={e => {
                const newBuildings = [...data.buildings];
                newBuildings[idx].height = e.target.value;
                setData(prev => ({...prev, buildings: newBuildings}));
             }} />
             <input placeholder="占地面积" className="border rounded p-1" value={b.areaCover} onChange={e => {
                const newBuildings = [...data.buildings];
                newBuildings[idx].areaCover = e.target.value;
                setData(prev => ({...prev, buildings: newBuildings}));
             }} />
             <input placeholder="地上建筑面积" className="border rounded p-1" value={b.areaUp} onChange={e => {
                const newBuildings = [...data.buildings];
                newBuildings[idx].areaUp = e.target.value;
                setData(prev => ({...prev, buildings: newBuildings}));
             }} />
             <input placeholder="地下建筑面积" className="border rounded p-1" value={b.areaDown} onChange={e => {
                const newBuildings = [...data.buildings];
                newBuildings[idx].areaDown = e.target.value;
                setData(prev => ({...prev, buildings: newBuildings}));
             }} />
          </div>
        </div>
      ))}
      <button 
        onClick={() => setData(prev => ({
          ...prev, 
          buildings: [...prev.buildings, { 
            id: Date.now().toString(), 
            name: '', structure: '', usage: '', fireRating: '', 
            floorsUp: '', floorsDown: '', height: '', length: '', 
            areaCover: '', areaUp: '', areaDown: '' 
          }]
        }))}
        className="flex items-center gap-2 text-blue-600 font-semibold"
      >
        <Plus size={18} /> 添加建筑
      </button>
    </div>
  );

  const renderDescForm = () => (
    <div className="space-y-4">
      <SectionHeader title="工程简介" icon={FileText} />
      <p className="text-sm text-gray-500 mb-4">填写各个系统的简要描述，将显示在报告的第4页。内容会自动根据评定范围的选择进行同步。</p>
      
      <InputGroup label="项目概况">
        <textarea className="w-full border rounded p-2 h-20" value={data.info.introOverview} onChange={e => updateInfo('introOverview', e.target.value)} />
      </InputGroup>
      <InputGroup label="建筑类别和耐火等级">
        <textarea className="w-full border rounded p-2 h-16" value={data.info.introClass} onChange={e => updateInfo('introClass', e.target.value)} />
      </InputGroup>
      <InputGroup label="总平面布局">
        <textarea className="w-full border rounded p-2 h-16" value={data.info.introLayout} onChange={e => updateInfo('introLayout', e.target.value)} />
      </InputGroup>
      <InputGroup label="消防车道">
        <textarea className="w-full border rounded p-2 h-16" value={data.info.introRoad} onChange={e => updateInfo('introRoad', e.target.value)} />
      </InputGroup>
      <InputGroup label="平面布置">
        <textarea className="w-full border rounded p-2 h-16" value={data.info.introPlan} onChange={e => updateInfo('introPlan', e.target.value)} />
      </InputGroup>
      <InputGroup label="建筑外墙、屋面保温和建筑外墙装饰">
        <textarea className="w-full border rounded p-2 h-16" value={data.info.introWall} onChange={e => updateInfo('introWall', e.target.value)} />
      </InputGroup>
      <InputGroup label="建筑内部装修防火">
        <textarea className="w-full border rounded p-2 h-16" value={data.info.introDecor} onChange={e => updateInfo('introDecor', e.target.value)} />
      </InputGroup>
      <InputGroup label="防火防烟分隔">
        <textarea className="w-full border rounded p-2 h-16" value={data.info.introSmoke} onChange={e => updateInfo('introSmoke', e.target.value)} />
      </InputGroup>
      <InputGroup label="安全疏散">
        <textarea className="w-full border rounded p-2 h-16" value={data.info.introEscape} onChange={e => updateInfo('introEscape', e.target.value)} />
      </InputGroup>
      <InputGroup label="消防设施 (自动报警/喷淋等)">
        <textarea className="w-full border rounded p-2 h-24" value={data.info.introFacility} onChange={e => updateInfo('introFacility', e.target.value)} />
      </InputGroup>
    </div>
  );

  const renderScopeForm = () => (
    <div className="space-y-4">
      <SectionHeader title="评定范围选择" icon={CheckSquare} />
      <p className="text-sm text-gray-500 mb-4">勾选本项目涉及的消防系统。勾选后将生成相应的评定记录表，并自动更新工程简介内容。</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {SYSTEMS.map(sys => (
          <label key={sys.id} className="flex items-center gap-2 p-2 bg-white border rounded hover:bg-gray-50 cursor-pointer">
            <input 
              type="checkbox" 
              className="w-4 h-4 text-blue-600"
              checked={data.selectedScopes.includes(sys.id)}
              onChange={(e) => {
                if (e.target.checked) {
                  setData(prev => ({...prev, selectedScopes: [...prev.selectedScopes, sys.id]}));
                } else {
                  setData(prev => ({...prev, selectedScopes: prev.selectedScopes.filter(id => id !== sys.id)}));
                }
              }}
            />
            <span>{sys.tableNum}. {sys.name}</span>
          </label>
        ))}
      </div>
    </div>
  );

  const renderChecklistForm = () => (
    <div className="space-y-4">
      <SectionHeader title="现场评定记录" icon={PenTool} />
      
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        {data.selectedScopes.map(id => {
          const sys = SYSTEMS.find(s => s.id === id);
          if (!sys) return null;
          return (
            <button
              key={id}
              onClick={() => setActiveSystemId(id)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-full text-sm font-medium border ${
                activeSystemId === id 
                  ? 'bg-blue-600 text-white border-blue-600' 
                  : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
              }`}
            >
              表{sys.tableNum} {sys.name}
            </button>
          )
        })}
      </div>

      {activeSystemId && data.checklists[activeSystemId] ? (
        <div className="bg-white rounded border shadow-sm overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-700 uppercase">
              <tr>
                <th className="px-4 py-3 w-1/4">评定项目</th>
                <th className="px-4 py-3 w-1/2">现场评定情况</th>
                <th className="px-4 py-3 text-center w-24">合格</th>
                <th className="px-4 py-3 text-center w-24">不合格</th>
              </tr>
            </thead>
            <tbody>
              {data.checklists[activeSystemId].items.map((item, idx) => (
                <tr key={item.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{item.label}</td>
                  <td className="px-4 py-3">
                     <textarea 
                        className="w-full border rounded p-1 text-xs" 
                        rows={2}
                        value={item.situation || ''}
                        onChange={(e) => {
                          const newChecklists = {...data.checklists};
                          newChecklists[activeSystemId].items[idx].situation = e.target.value;
                          setData(prev => ({...prev, checklists: newChecklists}));
                        }}
                     />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <input 
                      type="radio" 
                      name={item.id} 
                      checked={item.value === 'pass'}
                      onChange={() => {
                        const newChecklists = {...data.checklists};
                        newChecklists[activeSystemId].items[idx].value = 'pass';
                        setData(prev => ({...prev, checklists: newChecklists}));
                      }}
                      className="w-4 h-4 text-green-600 focus:ring-green-500"
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <input 
                      type="radio" 
                      name={item.id} 
                      checked={item.value === 'fail'}
                      onChange={() => {
                         const newChecklists = {...data.checklists};
                        newChecklists[activeSystemId].items[idx].value = 'fail';
                        setData(prev => ({...prev, checklists: newChecklists}));
                      }}
                      className="w-4 h-4 text-red-600 focus:ring-red-500"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-10 text-gray-500">
          请选择上方的一个系统开始评定
        </div>
      )}
    </div>
  );

  // --- Printing / Preview Logic ---

  const CheckBox = ({ checked }: { checked: boolean }) => (
    <span className="font-bold font-mono text-lg">{checked ? '☑' : '□'}</span>
  );

  const ReportPage = ({ children, landscape = false }: React.PropsWithChildren<{ landscape?: boolean }>) => (
    <div 
      className={`page bg-white shadow-lg mx-auto mb-8 relative text-black print-container text-sm leading-relaxed ${landscape ? 'landscape-section' : ''}`}
      style={{ 
        width: landscape ? '297mm' : '210mm', 
        minHeight: landscape ? '210mm' : '297mm', 
        padding: '20mm',
        fontFamily: '"FangSong", "STFangsong", "SimSun", serif' 
      }}
    >
      {children}
    </div>
  );

  const PreviewContent = () => {
    return (
      <div className="print:block">
        {/* Page 1: Cover */}
        <ReportPage>
          <div className="h-full flex flex-col justify-between py-10">
            <h1 className="text-4xl font-bold text-center mt-10 mb-10 tracking-widest">河南省建设工程消防现场评定报告</h1>
            
            <div className="w-full text-center mb-20 text-lg">
              <p>报告编号：{data.info.reportCode}</p>
            </div>

            <div className="w-full max-w-lg mx-auto space-y-8 text-xl mb-auto">
              <div className="flex border-b border-black pb-1">
                <span className="w-32 text-justify text-justify-last">工程名称：</span>
                <span className="flex-1 text-center font-bold">{data.info.projectName}</span>
              </div>
              <div className="flex border-b border-black pb-1">
                <span className="w-32 text-justify text-justify-last">委托单位：</span>
                <span className="flex-1 text-center font-bold">{data.info.clientName}</span>
              </div>
              <div className="flex border-b border-black pb-1">
                <span className="w-32 text-justify text-justify-last">技术服务机构(印章)：</span>
                <span className="flex-1 text-center font-bold">{data.info.agencyName}</span>
              </div>
              <div className="flex border-b border-black pb-1">
                <span className="w-32 text-justify text-justify-last">日期：</span>
                <span className="flex-1 text-center font-bold">{data.info.reportDate}</span>
              </div>
            </div>
          </div>
        </ReportPage>

        {/* Page 2: Instructions */}
        <ReportPage>
            <h2 className="text-3xl font-bold text-center mb-8">编制说明</h2>
            <div className="space-y-4 text-base leading-loose text-justify">
                <p>1.本报告适用于河南省建设工程消防设计审查验收历史遗留问题专项治理、河南省历史遗留问题导致不动产“登记难”清理化解等工作中第三方消防技术服务机构开展建设工程消防现场评定等业务工作；</p>
                <p>2.报告具体内容应根据工程现场实际情况进行编制；</p>
                <p>3.报告编制依据《中华人民共和国建筑法》《中华人民共和国消防法》《建设工程质量管理条例》《建设工程消防设计审查验收管理暂行规定》（住房和城乡建设部令第 58 号）《建设工程消防设计审查验收工作细则》等有关规定；</p>
                <p>4.现场评定：现场应全面检查。建设工程消防审验资料完善的，可依据经审查合格的消防设计文件和涉及消防的建设工程竣工图纸、消防设计审查意见开展评定；不完善的，依据国家工程建设消防技术标准开展评定；</p>
                <p>5.报告编写：<br/>
                （ 1 ）评定报告主体分为现场评定记录表+证明材料两部分；<br/>
                （2）记录表现场评定情况一栏应填写评定的内容、方法、数据、结论，评定数据、结论应有证明材料；<br/>
                （3 ）记录表设定的内容，应逐项填写，不涉及的项目，在“现场评定情况”栏划 “ \ ”；<br/>
                （4）评定报告应进行编号，编号由技术服务机构按年度统一编排，应当保持连续，不得涂改；<br/>
                （5 ）报告中注明“印章”处加盖单位印章，编制完成的技术文件应加盖骑缝章。参与人员应签字或加盖执业印章。复制报告应重新加盖印章，无效。</p>
            </div>
        </ReportPage>

        {/* Page 3: Overview Table */}
        <ReportPage>
          <h2 className="text-2xl font-bold text-center mb-6">河南省建设工程消防现场评定报告</h2>
          <table className="w-full border-collapse border border-black text-center">
            <tbody>
              <tr>
                <td className="border border-black p-2 w-24 bg-gray-50">工程名称</td>
                <td className="border border-black p-2" colSpan={3}>{data.info.projectName}</td>
              </tr>
              <tr>
                <td className="border border-black p-2 bg-gray-50">工程地址</td>
                <td className="border border-black p-2" colSpan={3}>{data.info.projectAddress}</td>
              </tr>
              <tr>
                <td className="border border-black p-2 bg-gray-50">建设单位</td>
                <td className="border border-black p-2">{data.info.constructionUnit}</td>
                <td className="border border-black p-2 bg-gray-50 w-24">设计单位</td>
                <td className="border border-black p-2">{data.info.designUnit}</td>
              </tr>
              <tr>
                <td className="border border-black p-2 bg-gray-50">监理单位</td>
                <td className="border border-black p-2">{data.info.supervisorUnit}</td>
                <td className="border border-black p-2 bg-gray-50">施工图审查</td>
                <td className="border border-black p-2">{data.info.reviewUnit}</td>
              </tr>
              <tr>
                <td className="border border-black p-2 bg-gray-50">施工单位</td>
                <td className="border border-black p-2">{data.info.contractorUnit}</td>
                <td className="border border-black p-2 bg-gray-50">消防分包</td>
                <td className="border border-black p-2">{data.info.subContractorUnit}</td>
              </tr>
              <tr>
                <td className="border border-black p-2 bg-gray-50">委托单位</td>
                <td className="border border-black p-2">{data.info.clientName}</td>
                <td className="border border-black p-2 bg-gray-50">委托联系人</td>
                <td className="border border-black p-2">{data.info.contactPerson}</td>
              </tr>
              <tr>
                <td className="border border-black p-2 bg-gray-50">联系电话</td>
                <td className="border border-black p-2">{data.info.contactPhone}</td>
                <td className="border border-black p-2 bg-gray-50">委托日期</td>
                <td className="border border-black p-2">{data.info.commissionDate}</td>
              </tr>
              <tr>
                 <td className="border border-black p-2 bg-gray-50" colSpan={4}>现场评定日期: {data.info.assessDate}</td>
              </tr>
              <tr>
                 <td className="border border-black p-2 bg-gray-50" colSpan={4}>工 程 概 况</td>
              </tr>
              <tr>
                <td className="border border-black p-2 bg-gray-50">工程类别</td>
                <td className="border border-black p-2 text-left" colSpan={3}>
                  <span className="mr-4"><CheckBox checked={data.info.projectType === '新建'} /> 新建</span>
                  <span className="mr-4"><CheckBox checked={data.info.projectType === '扩建'} /> 扩建</span>
                  <span><CheckBox checked={data.info.projectType === '改建'} /> 改建</span>
                </td>
              </tr>
              <tr>
                <td className="border border-black p-2 bg-gray-50">火灾危险性</td>
                <td className="border border-black p-2" colSpan={3}>{data.info.riskCategory}</td>
              </tr>
            </tbody>
          </table>
          
          <table className="w-full border-collapse border border-black text-center -mt-px text-xs">
            <thead>
              <tr className="bg-gray-50">
                <td className="border border-black p-2" rowSpan={2}>单体名称</td>
                <td className="border border-black p-2" rowSpan={2}>结构类型</td>
                <td className="border border-black p-2" rowSpan={2}>使用性质</td>
                <td className="border border-black p-2" rowSpan={2}>耐火等级</td>
                <td className="border border-black p-2" colSpan={2}>层数</td>
                <td className="border border-black p-2" rowSpan={2}>高度(m)</td>
                <td className="border border-black p-2" rowSpan={2}>占地面积(㎡)</td>
                <td className="border border-black p-2" colSpan={2}>建筑面积(㎡)</td>
              </tr>
              <tr className="bg-gray-50">
                <td className="border border-black p-1">地上</td>
                <td className="border border-black p-1">地下</td>
                <td className="border border-black p-1">地上</td>
                <td className="border border-black p-1">地下</td>
              </tr>
            </thead>
            <tbody>
              {data.buildings.map(b => (
                <tr key={b.id}>
                  <td className="border border-black p-2">{b.name}</td>
                  <td className="border border-black p-2">{b.structure}</td>
                  <td className="border border-black p-2">{b.usage}</td>
                  <td className="border border-black p-2">{b.fireRating}</td>
                  <td className="border border-black p-2">{b.floorsUp}</td>
                  <td className="border border-black p-2">{b.floorsDown}</td>
                  <td className="border border-black p-2">{b.height}</td>
                  <td className="border border-black p-2">{b.areaCover}</td>
                  <td className="border border-black p-2">{b.areaUp}</td>
                  <td className="border border-black p-2">{b.areaDown}</td>
                </tr>
              ))}
              <tr>
                <td className="border border-black p-2 bg-gray-50">备注</td>
                <td className="border border-black p-2 text-left" colSpan={9}>{data.info.remarks}</td>
              </tr>
            </tbody>
          </table>
        </ReportPage>

        {/* Page 4: Detailed Descriptions */}
        <ReportPage>
          <h2 className="text-2xl font-bold text-center mb-6">工 程 简 介</h2>
          <div className="space-y-4 text-base text-justify">
            <div><h3 className="font-bold">项目概况</h3><p className="border-b border-dotted border-gray-400 pb-1">{data.info.introOverview}</p></div>
            <div><h3 className="font-bold">建筑类别和耐火等级</h3><p className="border-b border-dotted border-gray-400 pb-1">{data.info.introClass}</p></div>
            <div><h3 className="font-bold">总平面布局</h3><p className="border-b border-dotted border-gray-400 pb-1">{data.info.introLayout}</p></div>
            <div><h3 className="font-bold">消防车道</h3><p className="border-b border-dotted border-gray-400 pb-1">{data.info.introRoad}</p></div>
            <div><h3 className="font-bold">平面布置</h3><p className="border-b border-dotted border-gray-400 pb-1">{data.info.introPlan}</p></div>
            <div><h3 className="font-bold">建筑外墙、屋面保温和建筑外墙装饰</h3><p className="border-b border-dotted border-gray-400 pb-1">{data.info.introWall}</p></div>
            <div><h3 className="font-bold">建筑内部装修防火</h3><p className="border-b border-dotted border-gray-400 pb-1">{data.info.introDecor}</p></div>
            <div><h3 className="font-bold">防火防烟分隔</h3><p className="border-b border-dotted border-gray-400 pb-1">{data.info.introSmoke}</p></div>
            <div><h3 className="font-bold">安全疏散</h3><p className="border-b border-dotted border-gray-400 pb-1">{data.info.introEscape}</p></div>
            <div><h3 className="font-bold">消防设施</h3><p className="border-b border-dotted border-gray-400 pb-1">{data.info.introFacility}</p></div>
          </div>
        </ReportPage>

        {/* Page 5: Assessment Scope */}
        <ReportPage>
          <h2 className="text-2xl font-bold text-center mb-10">评 定 范 围</h2>
          <div className="text-lg space-y-2 pl-4">
            {SYSTEMS.map((sys, idx) => {
               // Convert 1 to 一, etc for numbering
               const chineseNums = ['一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五','十六','十七','十八'];
               const isSelected = data.selectedScopes.includes(sys.id);
               return (
                 <div key={sys.id} className={isSelected ? 'font-bold text-black' : 'text-gray-400'}>
                    {chineseNums[idx]}、{sys.name} {isSelected ? '' : '（此处挖坑设置为可选）'}
                 </div>
               );
            })}
          </div>
        </ReportPage>

        {/* Page 6: Assessment Basis */}
        <ReportPage>
           <h2 className="text-2xl font-bold text-center mb-8">评 定 依 据</h2>
           <div className="space-y-2 text-base pl-4 text-justify">
             {STANDARDS.map((std, idx) => (
                <p key={idx}>{std}</p>
             ))}
             <p className="mt-8 text-sm">（注：本表所列工程建设消防技术标准仅作为示例，应由技术服务机构根据工程实际情况填写。）</p>
           </div>
        </ReportPage>

        {/* Page 7: Assessment Summary - Full Page */}
        <ReportPage>
          <div className="flex flex-col h-full">
            <table className="w-full border-collapse border border-black text-center text-sm mb-4">
              <thead>
                <tr className="bg-gray-50 h-12">
                  <th className="border border-black p-2 w-16">序号</th>
                  <th className="border border-black p-2">评定系统类别</th>
                  <th className="border border-black p-2 w-40">系统判定</th>
                </tr>
              </thead>
              <tbody>
                {SYSTEMS.map((sys, idx) => {
                  const isSelected = data.selectedScopes.includes(sys.id);

                  return (
                    <tr key={sys.id} className="h-12">
                      <td className="border border-black">{idx + 1}</td>
                      <td className="border border-black text-left pl-2">{sys.name}</td>
                      <td className="border border-black">
                        {isSelected ? (
                          <><span className="mr-1">□合格</span><span>□不合格</span></>
                        ) : '/'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            
            <div className="border border-black p-6 text-base leading-loose flex-1 flex flex-col justify-between text-justify">
              <div>
                <p className="indent-8">经对项目进行的资料审阅和现场评定。根据《建设工程消防设计审查验收管理暂行规定》《建设工程消防设计审查验收工作细则》，按照经审查合格的消防设计文件和涉及消防的建设工程竣工图纸、消防设计审查意见或国家工程建设消防技术标准，该建设工程现场评定结论：</p>
                <p className="text-center font-bold text-3xl my-8">合格。</p>
                <p className="indent-8">其中，各项评定记录结果详见评定记录表。</p>
              </div>
              <div className="text-right space-y-4 pr-10 mb-4">
                <p className="text-xl">{data.info.agencyName}</p>
                <p className="text-xl">{data.info.assessDate}</p>
              </div>
            </div>
            
            <table className="w-full border-collapse border border-black text-center mt-4 h-32">
              <tbody>
                <tr>
                  <td className="border border-black w-32">现场评定人员</td>
                  <td className="border border-black">{data.info.assessors}</td>
                </tr>
                <tr>
                  <td className="border border-black">项目负责人</td>
                  <td className="border border-black">{data.info.projectManager}</td>
                  <td className="border border-black w-32">技术负责人</td>
                  <td className="border border-black">{data.info.techDirector}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </ReportPage>

        {/* Detailed Checklists (Dynamic Pages) - Landscape */}
        {data.selectedScopes.map(sysId => {
          const sys = SYSTEMS.find(s => s.id === sysId);
          const checklist = data.checklists[sysId];
          if (!sys || !checklist) return null;

          return (
            <ReportPage key={sysId} landscape>
               <h3 className="text-xl font-bold text-center mb-4">表 {sys.tableNum} {sys.name}现场评定记录表</h3>
               <table className="w-full border-collapse border border-black text-sm">
                 <thead>
                   <tr className="bg-gray-50 text-center h-12">
                     <th className="border border-black w-32">项目类别</th>
                     <th className="border border-black w-40">项目名称</th>
                     <th className="border border-black">现场评定情况</th>
                     <th className="border border-black w-24">评定结果<br/>(是否合格)</th>
                   </tr>
                 </thead>
                 <tbody>
                   {checklist.items.map((item, idx) => (
                     <tr key={item.id} className="h-64">
                       {/* Merge first column for all items */}
                       {idx === 0 && (
                         <td className="border border-black p-2 text-center" rowSpan={checklist.items.length}>
                           {sys.categoryName}
                         </td>
                       )}
                       <td className="border border-black p-2 text-center">{item.label}</td>
                       <td className="border border-black p-2 text-left align-top">{item.situation}</td>
                       <td className="border border-black p-2 text-center">
                         <div className="flex flex-col items-center justify-center h-full">
                           <div className="mb-1">是 <CheckBox checked={item.value === 'pass'} /></div>
                           <div>否 <CheckBox checked={item.value === 'fail'} /></div>
                         </div>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
            </ReportPage>
          );
        })}

        {/* Evidence Materials Pages (Dynamic) - Landscape */}
        {data.selectedScopes.map((sysId, index) => {
           const sys = SYSTEMS.find(s => s.id === sysId);
           if (!sys) return null;
           const tableNum = 19 + index; // Start from Table 19

           return (
             <ReportPage key={`evidence_${sysId}`} landscape>
                <h3 className="text-2xl font-bold text-center mb-4">表{tableNum} 建设工程消防现场评定报告有关证明材料</h3>
                <table className="w-full border-collapse border border-black h-[90%]">
                  <thead>
                    <tr className="h-12 text-center bg-gray-50 text-lg">
                       <th className="border border-black w-48">项目类别</th>
                       <th className="border border-black w-64">项目名称</th>
                       <th className="border border-black">证明材料</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-black"></td>
                      <td className="border border-black"></td>
                      <td className="border border-black"></td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr className="h-12 text-center text-lg">
                       <td className="border border-black p-2" colSpan={3}>{sys.name}</td>
                    </tr>
                  </tfoot>
                </table>
                <p className="text-sm mt-2">注：按项目进行分类整理。</p>
             </ReportPage>
           )
        })}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-screen bg-gray-200">
      {/* Top Bar */}
      <div className="bg-blue-800 text-white p-4 flex justify-between items-center shadow-md print:hidden z-10">
        <div className="flex items-center gap-3">
          <FileText className="w-6 h-6" />
          <h1 className="text-xl font-bold">FireSafety InspectPro</h1>
        </div>
        <div className="flex gap-4">
          <button onClick={() => setIsAiModalOpen(true)} className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 px-4 py-2 rounded transition shadow border border-purple-400">
            <Sparkles size={18} /> AI 智能填充
          </button>
          <button onClick={handleDownloadWord} className="flex items-center gap-2 bg-green-600 hover:bg-green-500 px-4 py-2 rounded transition shadow">
            <Download size={18} /> 下载 Word
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded transition shadow">
            <Printer size={18} /> 打印 / 导出PDF
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel: Editor */}
        <div className="w-1/2 bg-white flex flex-col border-r border-gray-300 print:hidden shadow-xl z-0">
          {/* Tabs */}
          <div className="flex border-b overflow-x-auto bg-gray-50">
             <button onClick={() => setActiveTab('info')} className={`px-4 py-3 font-medium flex items-center gap-2 ${activeTab === 'info' ? 'bg-white border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}><Home size={16}/> 基本信息</button>
             <button onClick={() => setActiveTab('buildings')} className={`px-4 py-3 font-medium flex items-center gap-2 ${activeTab === 'buildings' ? 'bg-white border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}><List size={16}/> 建筑清单</button>
             <button onClick={() => setActiveTab('desc')} className={`px-4 py-3 font-medium flex items-center gap-2 ${activeTab === 'desc' ? 'bg-white border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}><FileText size={16}/> 工程简介</button>
             <button onClick={() => setActiveTab('scope')} className={`px-4 py-3 font-medium flex items-center gap-2 ${activeTab === 'scope' ? 'bg-white border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}><CheckSquare size={16}/> 评定范围</button>
             <button onClick={() => setActiveTab('checklist')} className={`px-4 py-3 font-medium flex items-center gap-2 ${activeTab === 'checklist' ? 'bg-white border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}><PenTool size={16}/> 现场评定</button>
          </div>
          
          {/* Editor Content */}
          <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
            {activeTab === 'info' && renderInfoForm()}
            {activeTab === 'buildings' && renderBuildingForm()}
            {activeTab === 'desc' && renderDescForm()}
            {activeTab === 'scope' && renderScopeForm()}
            {activeTab === 'checklist' && renderChecklistForm()}
          </div>
        </div>

        {/* Right Panel: Live Preview */}
        <div className="w-1/2 bg-gray-300 overflow-y-auto p-8 relative print:w-full print:p-0 print:overflow-visible">
          <div className="scale-[0.8] origin-top-center print:scale-100">
            <PreviewContent />
          </div>
        </div>
      </div>

      {/* AI Smart Fill Modal */}
      {isAiModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 print:hidden">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-4 border-b">
              <div className="flex items-center gap-2 text-purple-700">
                <Sparkles size={24} />
                <h2 className="text-xl font-bold">AI 智能填充</h2>
              </div>
              <button onClick={() => setIsAiModalOpen(false)} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              <p className="text-gray-600 mb-4">
                请上传工程相关的文字描述、图片或文档（如设计说明截图、现场照片、PDF扫描件等）。AI 将综合分析所有材料提取信息。
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">文本描述 (可选)</label>
                  <textarea 
                    className="w-full border rounded p-3 h-24 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="在此粘贴工程概况、设计说明或现场情况描述..."
                    value={aiInputText}
                    onChange={(e) => setAiInputText(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">上传资料 (图片/PDF)</label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 relative">
                    <input 
                      type="file" 
                      accept="image/*,.pdf" 
                      multiple 
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-50"
                      onChange={handleAiFilesChange}
                    />
                    <Upload className="w-10 h-10 text-gray-400 mb-2" />
                    <p className="text-sm text-gray-500">点击上传或拖拽文件 (支持多选)</p>
                  </div>
                  
                  {/* Fallback button if drag/drop fails for some users */}
                  <div className="mt-2 text-center md:hidden">
                     <label className="inline-block px-4 py-2 bg-gray-200 rounded cursor-pointer text-sm">
                        选择文件
                        <input type="file" accept="image/*,.pdf" multiple className="hidden" onChange={handleAiFilesChange} />
                     </label>
                  </div>
                  
                  {/* File List */}
                  {aiFiles.length > 0 && (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {aiFiles.map((file, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-gray-100 p-2 rounded text-sm">
                          <div className="flex items-center gap-2 truncate">
                            {file.type.includes('image') ? <ImageIcon size={14} className="text-purple-600"/> : <FileIcon size={14} className="text-red-600"/>}
                            <span className="truncate max-w-[150px]">{file.name}</span>
                          </div>
                          <button onClick={() => removeAiFile(idx)} className="text-gray-500 hover:text-red-500">
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 border-t bg-gray-50 flex justify-end gap-3 rounded-b-lg">
              <button 
                onClick={() => setIsAiModalOpen(false)}
                className="px-4 py-2 text-gray-700 hover:bg-gray-200 rounded"
              >
                取消
              </button>
              <button 
                onClick={handleAiAnalyze}
                disabled={isAnalyzing}
                className="px-6 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2"
              >
                {isAnalyzing ? <><Loader2 className="animate-spin" size={18}/> 分析中...</> : <><Sparkles size={18}/> 开始分析 & 填充</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}