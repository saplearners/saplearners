export type Track = 'hybris' | 'sysdesign';
export type ExperienceLevel = 'fresher' | 'intermediate' | 'senior';

export interface Quiz {
    q: string;
    options: string[];
    answer: number;
    explanation: string;
}

export interface LevelContent {
    analogy?: string;
    summary?: string;
    quiz?: Quiz;
}

export interface CodeSnippet {
    label: string;
    content: string;
}

export interface MindNodeData {
    id: string;
    title: string;
    subtitle?: string;
    category?: string;
    accent?: string;
    docUrl?: string;
    def?: string;
    fresher?: LevelContent;
    intermediate?: LevelContent;
    senior?: LevelContent;
    code?: CodeSnippet;
    versionNote?: string;
}

export interface BranchData {
    id: string;
    title: string;
    subtitle: string;
    accent: string;
    docUrl?: string;
    children: MindNodeData[];
}

export interface MindMapDataset {
    root: MindNodeData;
    branches: BranchData[];
}

export interface LayoutNode extends MindNodeData {
    type: 'root' | 'branch' | 'leaf';
    parentId: string | null;
    x: number;
    y: number;
    side?: 'left' | 'right' | 'bottom';
    children?: MindNodeData[];
}