/**
 * RAG Configuration
 * 
 * This module configures the RAG (Retrieval-Augmented Generation) service
 * for CP recommendations. Supports API-based external RAG services.
 * 
 * Per Requirement 16.3: "THE System SHALL tidak menyimpan data pribadi ke server eksternal"
 * - Only non-personal CP curriculum data is sent to external RAG APIs
 * - No personal teacher or student data is transmitted
 */

export interface RAGConfig {
  // API-based RAG service endpoint
  apiEndpoint: string;
  // API key for the RAG service
  apiKey: string;
  // Model to use for embeddings (if applicable)
  embeddingModel: string;
  // Maximum number of CP recommendations to return
  maxRecommendations: number;
  // Timeout in milliseconds
  timeout: number;
  // Enable the official-source RAG backend; demo records are labeled when disabled
  enabled: boolean;
}

// Get RAG configuration from environment variables
export function getRAGConfig(): RAGConfig {
  return {
    apiEndpoint: process.env.RAG_API_ENDPOINT || '',
    apiKey: process.env.RAG_API_KEY || '',
    embeddingModel: process.env.RAG_EMBEDDING_MODEL || 'text-embedding-3-small',
    maxRecommendations: parseInt(process.env.RAG_MAX_RECOMMENDATIONS || '10', 10),
    timeout: parseInt(process.env.RAG_TIMEOUT || '10000', 10),
    enabled: process.env.RAG_ENABLED === 'true',
  };
}

// Check if API-based RAG is configured and enabled
export function isRAGEnabled(): boolean {
  const config = getRAGConfig();
  return config.enabled && config.apiEndpoint.length > 0;
}

export const DEFAULT_RAG_CONFIG: RAGConfig = {
  apiEndpoint: '',
  apiKey: '',
  embeddingModel: 'text-embedding-3-small',
  maxRecommendations: 10,
  timeout: 10000,
  enabled: false,
};