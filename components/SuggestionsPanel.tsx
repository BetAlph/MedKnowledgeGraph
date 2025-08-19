
import React from 'react';
import { GeminiResponse, NewEntity, NewRelationship, NormalizationSuggestion } from '../types';
import ArrowRightIcon from './icons/ArrowRightIcon';

interface SuggestionsPanelProps {
    suggestions: GeminiResponse | null;
    isLoading: boolean;
    progress: string | null;
}

const SuggestionItem: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-md text-sm">
        {children}
    </div>
);

const SuggestionsPanel: React.FC<SuggestionsPanelProps> = ({ suggestions, isLoading, progress }) => {
    const hasSuggestions = suggestions && (
        (suggestions.schema_suggestions.new_node_labels.length > 0 || suggestions.schema_suggestions.new_relationship_types.length > 0) ||
        suggestions.new_entities.length > 0 ||
        suggestions.new_relationships.length > 0 ||
        suggestions.normalization_suggestions.length > 0
    );

    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="flex flex-col items-center justify-center text-center p-8 h-full">
                    <svg className="animate-spin h-10 w-10 text-indigo-500 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <h3 className="text-lg font-semibold text-gray-700">{progress ? 'AI is Processing...' : 'AI is Thinking...'}</h3>
                    <p className="text-gray-500 mt-1">{progress || 'Extracting knowledge from the document.'}</p>
                </div>
            );
        }

        if (!suggestions) {
            return (
                <div className="flex flex-col items-center justify-center text-center p-8 h-full">
                    <div className="p-3 bg-indigo-100 rounded-full mb-4">
                        <svg className="h-10 w-10 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-700">Awaiting Analysis</h3>
                    <p className="text-gray-500 mt-1">Results from the AI analysis will appear here.</p>
                </div>
            );
        }
        
        if (!hasSuggestions) {
            return (
                 <div className="flex flex-col items-center justify-center text-center p-8 h-full">
                    <div className="p-3 bg-green-100 rounded-full mb-4">
                        <svg className="h-10 w-10 text-green-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-700">No New Information Found</h3>
                    <p className="text-gray-500 mt-1">The AI did not find any new entities or relationships to add to the graph from the provided text.</p>
                </div>
            )
        }

        return (
            <div className="space-y-6 p-1">
                {suggestions.schema_suggestions && (suggestions.schema_suggestions.new_node_labels.length > 0 || suggestions.schema_suggestions.new_relationship_types.length > 0) && (
                    <section>
                        <h4 className="font-semibold text-gray-700 mb-2">Schema Suggestions</h4>
                        <div className="space-y-2">
                            {suggestions.schema_suggestions.new_node_labels.map(label => (
                                <SuggestionItem key={`label-${label}`}>
                                    <span className="font-mono text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded">NODE</span> {label}
                                </SuggestionItem>
                            ))}
                            {suggestions.schema_suggestions.new_relationship_types.map(type => (
                                <SuggestionItem key={`rel-${type}`}>
                                    <span className="font-mono text-xs bg-pink-100 text-pink-700 px-2 py-1 rounded">REL</span> {type}
                                </SuggestionItem>
                            ))}
                        </div>
                    </section>
                )}

                {suggestions.new_entities.length > 0 && (
                     <section>
                        <h4 className="font-semibold text-gray-700 mb-2">New Entities</h4>
                        <div className="space-y-2">
                           {suggestions.new_entities.map((entity: NewEntity) => (
                               <SuggestionItem key={entity.name}>
                                   <span className={`font-mono text-xs px-2 py-1 rounded bg-blue-100 text-blue-700`}>{entity.label}</span>
                                   <span>{entity.name}</span>
                                </SuggestionItem>
                           ))}
                        </div>
                    </section>
                )}

                {suggestions.new_relationships.length > 0 && (
                     <section>
                        <h4 className="font-semibold text-gray-700 mb-2">New Relationships</h4>
                        <div className="space-y-2">
                           {suggestions.new_relationships.map((rel: NewRelationship, index: number) => (
                               <SuggestionItem key={index}>
                                   <span className="font-semibold">{rel.source_name}</span>
                                   <ArrowRightIcon />
                                   <span className="font-mono text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded">{rel.type}</span>
                                   <ArrowRightIcon />
                                   <span className="font-semibold">{rel.target_name}</span>
                               </SuggestionItem>
                           ))}
                        </div>
                    </section>
                )}

                {suggestions.normalization_suggestions.length > 0 && (
                     <section>
                        <h4 className="font-semibold text-gray-700 mb-2">Normalization Suggestions</h4>
                        <div className="space-y-2">
                           {suggestions.normalization_suggestions.map((norm: NormalizationSuggestion, index: number) => (
                               <SuggestionItem key={index}>
                                   Merge <span className="font-mono text-xs bg-yellow-100 text-yellow-800 p-1 rounded">{norm.aliases_to_merge.join(', ')}</span> into <span className="font-semibold">{norm.canonical_term}</span>
                               </SuggestionItem>
                           ))}
                        </div>
                    </section>
                )}
            </div>
        );
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg flex flex-col xl:col-span-1 h-full">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900">Analysis Report</h2>
            </div>
            <div className="flex-grow overflow-y-auto pr-2 -mr-2">
                {renderContent()}
            </div>
        </div>
    );
};

export default SuggestionsPanel;
