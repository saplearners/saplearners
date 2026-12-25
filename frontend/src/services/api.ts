import type {ExperienceLevel, MindMapDataset, Track} from '../types/mindmap';

const API_BASE = 'http://localhost:8080/api';

export async function fetchMindMap(track: Track, level: ExperienceLevel): Promise<MindMapDataset> {
    const res = await fetch(`${API_BASE}/mindmap?track=${track}&level=${level}`);
    if (!res.ok) throw new Error('Failed to load mind map dataset');
    return res.json();
}

export async function fetchMastery(trackKey: string): Promise<string[]> {
    const res = await fetch(`${API_BASE}/mastery/${trackKey}`);
    if (!res.ok) return [];
    return res.json();
}

export async function updateMastery(trackKey: string, nodeId: string, mastered: boolean): Promise<string[]> {
    const res = await fetch(
        `${API_BASE}/mastery/${trackKey}?nodeId=${encodeURIComponent(nodeId)}&mastered=${mastered}`,
        { method: 'POST' }
    );
    if (!res.ok) throw new Error('Failed to update mastery');
    return res.json();
}