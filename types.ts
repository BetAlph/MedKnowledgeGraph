
export interface Schema {
    node_labels: string[];
    relationship_types: string[];
}

export interface Entity {
    id: string;
    name: string;
    label: string;
    aliases?: string[];
}

export interface Relationship {
    source: string;
    target: string;
    type: string;
}

export interface KnowledgeGraph {
    schema: Schema;
    entities: Entity[];
    relationships: Relationship[];
}

export interface SchemaSuggestions {
    new_node_labels: string[];
    new_relationship_types: string[];
}

export interface NewEntity {
    name: string;
    label: string;
}

export interface NewRelationship {
    source_name: string;
    target_name: string;
    type: string;
}

export interface NormalizationSuggestion {
    canonical_term: string;
    aliases_to_merge: string[];
}

export interface GeminiResponse {
    schema_suggestions: SchemaSuggestions;
    new_entities: NewEntity[];
    new_relationships: NewRelationship[];
    normalization_suggestions: NormalizationSuggestion[];
}
