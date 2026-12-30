import { type estypes } from '@elastic/elasticsearch';

export const PRODUCT_INDEX_NAME: string = 'pimiento-products-v2';

const POSSESSIVE_FILTER: string = 'without_possessive';
const TEXT_ANALYZER: string = 'folded_words';
const TEXT_SIMILARITY: string = 'length_normalized_frequency';

/**
 * BM25 without the rarity of a word. BM25 lets a word that is common in titles
 * and rare in descriptions score higher in a description than in a title.
 */
const TEXT_SIMILARITY_SCRIPT: string = `
  double averageLength = field.sumTotalTermFreq / (double) field.docCount;
  double lengthNorm = 0.25 + 0.75 * doc.length / averageLength;
  return query.boost * doc.freq / (doc.freq + 1.2 * lengthNorm);
`;

const searchedTextProperty: estypes.MappingTextProperty = {
  analyzer: TEXT_ANALYZER,
  copy_to: 'searchedText',
  similarity: TEXT_SIMILARITY,
  type: 'text',
};

const unsearchedTextProperty: estypes.MappingKeywordProperty = {
  doc_values: false,
  index: false,
  type: 'keyword',
};

export const productIndexSettings: estypes.IndicesIndexSettings = {
  analysis: {
    analyzer: {
      [TEXT_ANALYZER]: {
        filter: ['lowercase', 'asciifolding', POSSESSIVE_FILTER],
        tokenizer: 'standard',
        type: 'custom',
      },
    },
    filter: {
      [POSSESSIVE_FILTER]: {
        language: 'possessive_english',
        type: 'stemmer',
      },
    },
  },
  gc_deletes: '5m',
  similarity: {
    [TEXT_SIMILARITY]: {
      script: { source: TEXT_SIMILARITY_SCRIPT },
      type: 'scripted',
    },
  },
};

export const productIndexMappings: estypes.MappingTypeMapping = {
  dynamic: 'strict',
  properties: {
    createdAt: { type: 'date' },
    description: searchedTextProperty,
    handle: unsearchedTextProperty,
    id: { type: 'keyword' },
    lowestPrices: {
      properties: {
        amount: { type: 'double' },
        currencyCode: { type: 'keyword' },
        decimals: { doc_values: false, index: false, type: 'byte' },
        value: unsearchedTextProperty,
      },
      type: 'nested',
    },
    searchedText: { analyzer: TEXT_ANALYZER, type: 'text' },
    storeId: { type: 'keyword' },
    subtitle: unsearchedTextProperty,
    thumbnail: unsearchedTextProperty,
    title: searchedTextProperty,
    version: { type: 'long' },
  },
};
