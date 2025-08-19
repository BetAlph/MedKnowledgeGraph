
import React, { useMemo } from 'react';
import { KnowledgeGraph } from '../types';
import DownloadIcon from './icons/DownloadIcon';

interface KnowledgeGraphPanelProps {
    knowledgeGraph: KnowledgeGraph;
    onExport: () => void;
}

const KnowledgeGraphPanel: React.FC<KnowledgeGraphPanelProps> = ({ knowledgeGraph, onExport }) => {
    const { schema, entities, relationships } = knowledgeGraph;

    const entityMap = useMemo(() => {
        const map = new Map();
        entities.forEach(entity => map.set(entity.id, entity));
        return map;
    }, [entities]);

    const stats = {
        nodes: entities.length,
        edges: relationships.length,
        nodeLabels: schema.node_labels.length,
        relTypes: schema.relationship_types.length,
    };

    const StatCard: React.FC<{ label: string, value: number }> = ({ label, value }) => (
        <div className="bg-gray-100 p-3 rounded-lg text-center">
            <p className="text-2xl font-bold text-indigo-600">{value}</p>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</p>
        </div>
    );

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg xl:col-span-1 flex flex-col h-full">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900">Current Knowledge Graph</h2>
                <button
                    onClick={onExport}
                    disabled={entities.length === 0}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-700 text-white font-semibold rounded-lg shadow-md hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition duration-150 ease-in-out disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                    <DownloadIcon />
                    Export JSON
                </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                <StatCard label="Entities" value={stats.nodes} />
                <StatCard label="Relations" value={stats.edges} />
                <StatCard label="Node Types" value={stats.nodeLabels} />
                <StatCard label="Rel. Types" value={stats.relTypes} />
            </div>
            
            <div className="flex-grow overflow-y-auto space-y-6 pr-2 -mr-2">
                {entities.length === 0 ? (
                    <div className="text-center text-gray-500 py-10">
                        The knowledge graph is empty. Analyze some text to begin.
                    </div>
                ) : (
                    <>
                        <section>
                            <h4 className="font-semibold text-gray-700 mb-2">Schema</h4>
                            <div className="text-sm space-y-2">
                                <div><strong>Node Labels:</strong> {schema.node_labels.join(', ') || 'None'}</div>
                                <div><strong>Relationship Types:</strong> {schema.relationship_types.join(', ') || 'None'}</div>
                            </div>
                        </section>
                         <section>
                            <h4 className="font-semibold text-gray-700 mb-2">Entities ({entities.length})</h4>
                            <div className="max-h-60 overflow-y-auto space-y-2 p-1">
                                {entities.map(e => (
                                    <div key={e.id} className="p-2 bg-gray-50 rounded-md text-sm">
                                        <span className="font-mono text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">{e.label}</span>
                                        <strong className="ml-2">{e.name}</strong>
                                        {e.aliases && e.aliases.length > 0 && <span className="text-gray-500 text-xs ml-2">(aka {e.aliases.join(', ')})</span>}
                                    </div>
                                ))}
                            </div>
                        </section>
                        <section>
                            <h4 className="font-semibold text-gray-700 mb-2">Relationships ({relationships.length})</h4>
                             <div className="max-h-60 overflow-y-auto space-y-2 p-1">
                                {relationships.map((r, i) => {
                                    const source = entityMap.get(r.source);
                                    const target = entityMap.get(r.target);
                                    if (!source || !target) return null;
                                    return (
                                        <div key={i} className="flex items-center gap-2 p-2 bg-gray-50 rounded-md text-sm whitespace-nowrap overflow-hidden">
                                            <span className="font-semibold truncate" title={source.name}>{source.name}</span>
                                            <span className="font-mono text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded truncate">{r.type}</span>
                                            <span className="font-semibold truncate" title={target.name}>{target.name}</span>
                                        </div>
                                    )
                                })}
                            </div>
                        </section>
                    </>
                )}
            </div>
        </div>
    );
};

export default KnowledgeGraphPanel;
