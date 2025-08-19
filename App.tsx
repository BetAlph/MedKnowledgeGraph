import React, { useState, useCallback } from 'react';
import { KnowledgeGraph, GeminiResponse, Entity } from './types';
import { INITIAL_KNOWLEDGE_GRAPH } from './constants';
import { analyzeTextWithGemini } from './services/geminiService';
import Header from './components/Header';
import TextInputPanel from './components/TextInputPanel';
import SuggestionsPanel from './components/SuggestionsPanel';
import KnowledgeGraphPanel from './components/KnowledgeGraphPanel';

const isKnowledgeGraph = (obj: any): obj is KnowledgeGraph => {
    if (!obj || typeof obj !== 'object') return false;

    // Check for schema
    if (!obj.schema || typeof obj.schema !== 'object' ||
        !Array.isArray(obj.schema.node_labels) || !obj.schema.node_labels.every((item: any) => typeof item === 'string') ||
        !Array.isArray(obj.schema.relationship_types) || !obj.schema.relationship_types.every((item: any) => typeof item === 'string')) {
        return false;
    }

    // Check for entities
    if (!Array.isArray(obj.entities) || !obj.entities.every((e: any) => 
        e && typeof e === 'object' &&
        typeof e.id === 'string' &&
        typeof e.name === 'string' &&
        typeof e.label === 'string' &&
        (!e.aliases || (Array.isArray(e.aliases) && e.aliases.every((a: any) => typeof a === 'string')))
    )) {
        return false;
    }

    // Check for relationships
    if (!Array.isArray(obj.relationships) || !obj.relationships.every((r: any) => 
        r && typeof r === 'object' &&
        typeof r.source === 'string' &&
        typeof r.target === 'string' &&
        typeof r.type === 'string'
    )) {
        return false;
    }

    return true;
};


const App: React.FC = () => {
    const [knowledgeGraph, setKnowledgeGraph] = useState<KnowledgeGraph>(INITIAL_KNOWLEDGE_GRAPH);
    const [textChunk, setTextChunk] = useState<string>('');
    const [suggestions, setSuggestions] = useState<GeminiResponse | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [progress, setProgress] = useState<string | null>(null);

    const applySuggestionsToGraph = (graph: KnowledgeGraph, suggestionsToApply: GeminiResponse): KnowledgeGraph => {
        const newGraph = JSON.parse(JSON.stringify(graph));
        
        // 1. Apply Schema Suggestions
        const newLabels = suggestionsToApply.schema_suggestions?.new_node_labels || [];
        const newRelTypes = suggestionsToApply.schema_suggestions?.new_relationship_types || [];
        newGraph.schema.node_labels = [...new Set([...newGraph.schema.node_labels, ...newLabels])];
        newGraph.schema.relationship_types = [...new Set([...newGraph.schema.relationship_types, ...newRelTypes])];

        // 2. Apply New Entities
        const existingEntityIds = newGraph.entities.map(e => parseInt(e.id.substring(1))).filter(n => !isNaN(n));
        let entityIdCounter = existingEntityIds.length > 0 ? Math.max(0, ...existingEntityIds) + 1 : 1;
        const newEntities = suggestionsToApply.new_entities || [];
        const addedEntities = newEntities.map(e => {
            const newEntity: Entity = {
                id: `${e.label.charAt(0).toLowerCase()}${entityIdCounter++}`,
                name: e.name,
                label: e.label,
                aliases: [],
            };
            return newEntity;
        });
        newGraph.entities.push(...addedEntities);
        
        const entityMap: Map<string, Entity> = new Map();
        newGraph.entities.forEach(e => {
            entityMap.set(e.name.toLowerCase(), e);
            if(e.aliases) {
                e.aliases.forEach(alias => entityMap.set(alias.toLowerCase(), e));
            }
        });

        // 3. Apply New Relationships
        const newRelationships = suggestionsToApply.new_relationships || [];
        newRelationships.forEach(rel => {
            const source = entityMap.get(rel.source_name.toLowerCase());
            const target = entityMap.get(rel.target_name.toLowerCase());
            if (source && target) {
                 const exists = newGraph.relationships.some(
                    r => r.source === source.id && r.target === target.id && r.type === rel.type
                );
                if (!exists) {
                    newGraph.relationships.push({
                        source: source.id,
                        target: target.id,
                        type: rel.type
                    });
                }
            }
        });

        // 4. Apply Normalization Suggestions
        const normalizations = suggestionsToApply.normalization_suggestions || [];
        normalizations.forEach(norm => {
            const canonicalEntity = entityMap.get(norm.canonical_term.toLowerCase());
            if (canonicalEntity) {
                if (!canonicalEntity.aliases) {
                    canonicalEntity.aliases = [];
                }
                const existingAliases = new Set(canonicalEntity.aliases.map(a => a.toLowerCase()));
                norm.aliases_to_merge.forEach(alias => {
                    if (!existingAliases.has(alias.toLowerCase()) && alias.toLowerCase() !== canonicalEntity.name.toLowerCase()) {
                        canonicalEntity.aliases.push(alias);
                        entityMap.set(alias.toLowerCase(), canonicalEntity);
                    }
                });
            }
        });
        
        return newGraph;
    };


    const handleAnalyze = useCallback(async () => {
        if (!textChunk.trim()) {
            setError("Please enter some text or upload a PDF to analyze.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setSuggestions(null);
        setProgress('Preparing to analyze...');

        const CHUNK_SIZE = 15000;

        const createChunks = (text: string): string[] => {
            if (text.length <= CHUNK_SIZE) {
                return [text];
            }
            const chunks: string[] = [];
            let remainingText = text;
            while (remainingText.length > 0) {
                if (remainingText.length <= CHUNK_SIZE) {
                    chunks.push(remainingText);
                    break;
                }
                let chunk = remainingText.substring(0, CHUNK_SIZE);
                let splitPoint = chunk.lastIndexOf('. ') + 2;
                if (splitPoint < CHUNK_SIZE * 0.7 || splitPoint === 1) { // splitPoint is 1 if '. ' not found
                    splitPoint = CHUNK_SIZE;
                }
                chunks.push(remainingText.substring(0, splitPoint));
                remainingText = remainingText.substring(splitPoint);
            }
            return chunks.filter(c => c.trim().length > 0);
        };

        const chunks = createChunks(textChunk);
        let currentGraph = knowledgeGraph;
        const allSuggestions: GeminiResponse = {
            schema_suggestions: { new_node_labels: [], new_relationship_types: [] },
            new_entities: [], new_relationships: [], normalization_suggestions: []
        };
        
        try {
            for (let i = 0; i < chunks.length; i++) {
                setProgress(`Analyzing chunk ${i + 1} of ${chunks.length}...`);
                const chunkResult = await analyzeTextWithGemini(currentGraph, chunks[i]);
                
                if (chunkResult) {
                    currentGraph = applySuggestionsToGraph(currentGraph, chunkResult);

                    allSuggestions.schema_suggestions.new_node_labels.push(...(chunkResult.schema_suggestions?.new_node_labels || []));
                    allSuggestions.schema_suggestions.new_relationship_types.push(...(chunkResult.schema_suggestions?.new_relationship_types || []));
                    allSuggestions.new_entities.push(...(chunkResult.new_entities || []));
                    allSuggestions.new_relationships.push(...(chunkResult.new_relationships || []));
                    allSuggestions.normalization_suggestions.push(...(chunkResult.normalization_suggestions || []));
                }
            }
            
            allSuggestions.schema_suggestions.new_node_labels = [...new Set(allSuggestions.schema_suggestions.new_node_labels)];
            allSuggestions.schema_suggestions.new_relationship_types = [...new Set(allSuggestions.schema_suggestions.new_relationship_types)];

            setKnowledgeGraph(currentGraph);
            setSuggestions(allSuggestions);

        } catch (err) {
            console.error("Error analyzing text:", err);
            setError(err instanceof Error ? err.message : "An unknown error occurred during analysis.");
        } finally {
            setIsLoading(false);
            setProgress(null);
        }
    }, [knowledgeGraph, textChunk]);
    
    const handleExport = useCallback(() => {
        const dataStr = JSON.stringify(knowledgeGraph, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        const exportFileDefaultName = 'knowledge_graph.json';
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    }, [knowledgeGraph]);

    const handlePdfUpload = async (file: File) => {
        if (!file) return;

        // @ts-ignore
        const pdfjsLib = window.pdfjsLib;
        if (!pdfjsLib) {
            setError("PDF processing library not loaded.");
            return;
        }
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;
        
        const reader = new FileReader();
        reader.onload = async (event) => {
            if (event.target?.result) {
                setIsLoading(true);
                setError(null);
                setTextChunk('');
                try {
                    const typedarray = new Uint8Array(event.target.result as ArrayBuffer);
                    const pdf = await pdfjsLib.getDocument({ data: typedarray }).promise;
                    let fullText = '';
                    for (let i = 1; i <= pdf.numPages; i++) {
                        const page = await pdf.getPage(i);
                        const textContent = await page.getTextContent();
                        const pageText = textContent.items.map((item: any) => item.str).join(' ');
                        fullText += pageText + '\n\n';
                    }
                    setTextChunk(fullText.trim());
                } catch (err) {
                    console.error("Error parsing PDF:", err);
                    setError(err instanceof Error ? `Failed to parse PDF: ${err.message}` : 'An unknown error occurred while parsing the PDF.');
                } finally {
                    setIsLoading(false);
                }
            }
        };
        reader.onerror = () => {
             setError('Failed to read the uploaded file.');
        };
        reader.readAsArrayBuffer(file);
    };

    const handleGraphUpload = async (file: File) => {
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (event) => {
            if (event.target?.result) {
                setIsLoading(true);
                setError(null);
                try {
                    const content = event.target.result as string;
                    const parsedJson = JSON.parse(content);

                    if (isKnowledgeGraph(parsedJson)) {
                        setKnowledgeGraph(parsedJson);
                        setTextChunk('');
                        setSuggestions(null);
                    } else {
                        throw new Error("Invalid knowledge graph file format. The file does not match the required structure.");
                    }
                } catch (err) {
                    console.error("Error parsing knowledge graph:", err);
                    setError(err instanceof Error ? `Failed to load graph: ${err.message}` : 'An unknown error occurred while loading the graph file.');
                } finally {
                    setIsLoading(false);
                }
            }
        };
        reader.onerror = () => {
             setError('Failed to read the uploaded graph file.');
             setIsLoading(false);
        };
        reader.readAsText(file);
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-800 flex flex-col">
            <Header />
            <main className="flex-grow p-4 lg:p-6 grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
                <TextInputPanel
                    textChunk={textChunk}
                    setTextChunk={setTextChunk}
                    onAnalyze={handleAnalyze}
                    onPdfUpload={handlePdfUpload}
                    onGraphUpload={handleGraphUpload}
                    isLoading={isLoading}
                    error={error}
                />
                <SuggestionsPanel
                    suggestions={suggestions}
                    isLoading={isLoading}
                    progress={progress}
                />
                <KnowledgeGraphPanel
                    knowledgeGraph={knowledgeGraph}
                    onExport={handleExport}
                />
            </main>
        </div>
    );
};

export default App;