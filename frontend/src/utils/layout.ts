import type {LayoutNode, MindMapDataset} from '../types/mindmap';

export function buildLayout(dataset: MindMapDataset): {
    nodeMap: Record<string, LayoutNode>;
    totalLearnable: number;
} {
    const worldW = 2400;
    const worldH = 1500;
    const cx = worldW / 2;
    const cy = worldH / 2;

    const nodeMap: Record<string, LayoutNode> = {};
    nodeMap[dataset.root.id] = {
        ...dataset.root,
        type: 'root',
        parentId: null,
        x: cx,
        y: cy,
    };

    let totalLearnable = 0;

    const branchPositions = [
        { x: cx - 440, y: cy - 310, side: 'left' as const },
        { x: cx - 440, y: cy + 250, side: 'left' as const },
        { x: cx + 440, y: cy - 310, side: 'right' as const },
        { x: cx + 440, y: cy + 250, side: 'right' as const },
        { x: cx, y: cy + 440, side: 'bottom' as const },
    ];

    dataset.branches.forEach((branch, bi) => {
        const pos = branchPositions[bi % branchPositions.length];
        nodeMap[branch.id] = {
            id: branch.id,
            title: branch.title,
            subtitle: branch.subtitle,
            accent: branch.accent,
            docUrl: branch.docUrl,
            children: branch.children,
            type: 'branch',
            parentId: dataset.root.id,
            x: pos.x,
            y: pos.y,
            side: pos.side,
        };

        const count = branch.children.length;
        branch.children.forEach((child, ci) => {
            let x = 0;
            let y = 0;
            if (pos.side === 'left') {
                const col = count > 7 ? Math.floor(ci / 6) : 0;
                const row = count > 7 ? ci % 6 : ci;
                const rowsInCol = count > 7 ? Math.min(6, count - col * 6) : count;
                x = pos.x - 290 - col * 245;
                y = pos.y + (row - (rowsInCol - 1) / 2) * 86;
            } else if (pos.side === 'right') {
                const col = count > 7 ? Math.floor(ci / 6) : 0;
                const row = count > 7 ? ci % 6 : ci;
                const rowsInCol = count > 7 ? Math.min(6, count - col * 6) : count;
                x = pos.x + 290 + col * 245;
                y = pos.y + (row - (rowsInCol - 1) / 2) * 86;
            } else {
                const cols = Math.min(count, 4);
                const col = ci % cols;
                const row = Math.floor(ci / cols);
                x = pos.x + (col - (cols - 1) / 2) * 240;
                y = pos.y + 115 + row * 86;
            }

            nodeMap[child.id] = {
                ...child,
                type: 'leaf',
                parentId: branch.id,
                category: branch.title,
                accent: branch.accent,
                docUrl: branch.docUrl,
                x,
                y,
            };
            totalLearnable++;
        });
    });

    return { nodeMap, totalLearnable };
}

export function makeCurve(x1: number, y1: number, x2: number, y2: number): string {
    const dx = (x2 - x1) * 0.45;
    return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}