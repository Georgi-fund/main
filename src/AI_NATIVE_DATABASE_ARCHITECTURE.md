# AI-Native Database Architecture for Georgi AI

## Executive Summary

To make Georgi AI truly AI-native, we recommend a **hybrid database architecture** combining:

1. **PostgreSQL with pgvector** (Primary) - Structured financial data + AI embeddings
2. **Neo4j** (Graph Layer) - Relationship mapping between entities
3. **ClickHouse** (Analytics Layer) - Time-series and OLAP queries

## 1. Primary Database: Supabase (PostgreSQL + pgvector)

### Why Supabase?

**Supabase** provides PostgreSQL with the pgvector extension, making it ideal for AI-native applications:

- ✅ **Structured + Unstructured Data**: Store traditional accounting data alongside vector embeddings
- ✅ **Semantic Search**: Natural language queries across documents, transactions, and reports
- ✅ **Real-time Subscriptions**: Live updates for accounting entries and valuations
- ✅ **Row-Level Security**: Fund-level data isolation
- ✅ **Built-in Auth**: Secure multi-tenant architecture
- ✅ **Edge Functions**: Serverless AI processing

### Schema Design

```sql
-- Core Accounting Tables
CREATE TABLE funds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  size DECIMAL(15,2),
  vintage INTEGER,
  status TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE chart_of_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fund_id UUID REFERENCES funds(id),
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL, -- asset, liability, equity, revenue, expense
  category TEXT,
  normal_balance TEXT, -- debit or credit
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(fund_id, code)
);

CREATE TABLE journal_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fund_id UUID REFERENCES funds(id),
  entry_number TEXT NOT NULL,
  entry_date DATE NOT NULL,
  description TEXT NOT NULL,
  company_id UUID REFERENCES portfolio_companies(id),
  status TEXT DEFAULT 'draft', -- draft, posted, void
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  posted_at TIMESTAMPTZ,
  
  -- AI Fields
  description_embedding VECTOR(1536), -- OpenAI ada-002 embeddings
  ai_suggested BOOLEAN DEFAULT FALSE,
  ai_confidence DECIMAL(3,2)
);

CREATE TABLE journal_entry_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_entry_id UUID REFERENCES journal_entries(id) ON DELETE CASCADE,
  account_id UUID REFERENCES chart_of_accounts(id),
  description TEXT,
  debit DECIMAL(15,2) DEFAULT 0,
  credit DECIMAL(15,2) DEFAULT 0,
  line_order INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Portfolio Companies with AI Enhancement
CREATE TABLE portfolio_companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fund_id UUID REFERENCES funds(id),
  name TEXT NOT NULL,
  stage TEXT,
  sector TEXT,
  investment_date DATE,
  initial_investment DECIMAL(15,2),
  current_valuation DECIMAL(15,2),
  
  -- AI Fields
  company_embedding VECTOR(1536), -- Semantic company profile
  ai_risk_score DECIMAL(3,2),
  ai_exit_probability DECIMAL(3,2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI-Native Document Storage
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fund_id UUID REFERENCES funds(id),
  company_id UUID REFERENCES portfolio_companies(id),
  document_type TEXT, -- legal, financial, governance
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER,
  uploaded_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- AI Fields
  content_text TEXT, -- Extracted via OCR
  content_embedding VECTOR(1536), -- Semantic search
  ai_extracted_data JSONB, -- Key terms, dates, amounts
  ai_summary TEXT
);

-- Semantic Search Indexes
CREATE INDEX ON journal_entries USING ivfflat (description_embedding vector_cosine_ops);
CREATE INDEX ON portfolio_companies USING ivfflat (company_embedding vector_cosine_ops);
CREATE INDEX ON documents USING ivfflat (content_embedding vector_cosine_ops);

-- Full-Text Search
CREATE INDEX ON journal_entries USING gin(to_tsvector('english', description));
CREATE INDEX ON documents USING gin(to_tsvector('english', content_text));
```

### AI-Native Features with pgvector

#### 1. Semantic Search Across All Data
```sql
-- Find similar transactions (natural language)
SELECT 
  je.id,
  je.description,
  je.entry_date,
  1 - (je.description_embedding <=> query_embedding) as similarity
FROM journal_entries je
ORDER BY je.description_embedding <=> query_embedding
LIMIT 10;
```

#### 2. Intelligent Journal Entry Suggestions
```sql
-- AI suggests accounts based on description similarity
WITH similar_entries AS (
  SELECT 
    jel.account_id,
    COUNT(*) as frequency,
    AVG(1 - (je.description_embedding <=> $1)) as avg_similarity
  FROM journal_entries je
  JOIN journal_entry_lines jel ON je.id = jel.journal_entry_id
  WHERE je.status = 'posted'
  ORDER BY je.description_embedding <=> $1
  LIMIT 50
)
SELECT 
  coa.code,
  coa.name,
  se.frequency,
  se.avg_similarity
FROM similar_entries se
JOIN chart_of_accounts coa ON se.account_id = coa.id
GROUP BY coa.code, coa.name, se.frequency, se.avg_similarity
ORDER BY se.frequency * se.avg_similarity DESC;
```

#### 3. Document Q&A with Context
```sql
-- Retrieve relevant document chunks for AI context
SELECT 
  d.file_name,
  d.content_text,
  d.ai_extracted_data,
  pc.name as company_name,
  1 - (d.content_embedding <=> query_embedding) as relevance
FROM documents d
LEFT JOIN portfolio_companies pc ON d.company_id = pc.id
WHERE d.fund_id = $1
ORDER BY d.content_embedding <=> query_embedding
LIMIT 5;
```

## 2. Graph Layer: Neo4j

### Why Neo4j?

Neo4j excels at modeling complex VC relationships:

- 👥 **LP-GP-Company Networks**: Map capital flows and ownership
- 🔗 **Co-Investment Relationships**: Track syndicate patterns
- 📊 **Board Seat Connections**: Map personnel across portfolio
- 🎯 **Investment Pattern Analysis**: Discover hidden correlations

### Graph Schema

```cypher
// Nodes
CREATE (f:Fund {id, name, size, vintage})
CREATE (lp:LimitedPartner {id, name, commitment})
CREATE (gp:GeneralPartner {id, name, carry_percentage})
CREATE (pc:PortfolioCompany {id, name, stage, sector})
CREATE (p:Person {id, name, role})
CREATE (inv:Investment {id, amount, date, valuation})

// Relationships
CREATE (lp)-[:INVESTS_IN {amount, percentage}]->(f)
CREATE (gp)-[:MANAGES {carry_rate}]->(f)
CREATE (f)-[:INVESTED_IN {amount, date}]->(pc)
CREATE (f)-[:HAS_BOARD_SEAT]->(pc)
CREATE (p)-[:BOARD_MEMBER_OF]->(pc)
CREATE (pc)-[:CO_INVESTED_WITH]->(pc)
CREATE (p)-[:WORKS_AT]->(pc)

// AI-Enhanced Queries

// Find co-investment patterns
MATCH (f1:Fund)-[:INVESTED_IN]->(pc:PortfolioCompany)<-[:INVESTED_IN]-(f2:Fund)
WHERE f1 <> f2
RETURN f1.name, f2.name, COUNT(pc) as co_investments
ORDER BY co_investments DESC;

// Predict exit probability based on network
MATCH (pc:PortfolioCompany)<-[:INVESTED_IN]-(f:Fund)
MATCH (pc)<-[:INVESTED_IN]-(other_fund:Fund)
WHERE other_fund <> f
WITH pc, COUNT(DISTINCT other_fund) as co_investor_count
MATCH (pc)-[:CO_INVESTED_WITH*1..2]-(acquired:PortfolioCompany {status: 'acquired'})
RETURN pc.name, co_investor_count, COUNT(acquired) as similar_exits
ORDER BY similar_exits DESC;

// Map deal flow sources
MATCH (p:Person)-[:BOARD_MEMBER_OF]->(pc1:PortfolioCompany)
MATCH (p)-[:INTRODUCED]->(pc2:PortfolioCompany)
WHERE pc1 <> pc2
RETURN p.name, COUNT(DISTINCT pc2) as introductions
ORDER BY introductions DESC;
```

## 3. Analytics Layer: ClickHouse

### Why ClickHouse?

ClickHouse is optimized for OLAP queries on financial time-series data:

- ⚡ **Blazing Fast Aggregations**: Calculate IRR, MOIC, DPI in milliseconds
- 📈 **Time-Series Optimization**: Track valuations, NAV, performance metrics
- 🔄 **Real-Time Analytics**: Live dashboards with sub-second latency
- 💾 **Column Storage**: Efficient compression for large datasets

### Schema Design

```sql
-- Investment Performance Tracking
CREATE TABLE investment_valuations (
  fund_id UUID,
  company_id UUID,
  valuation_date Date,
  fair_value Decimal64(2),
  cost_basis Decimal64(2),
  unrealized_gain Decimal64(2),
  multiple Decimal32(2),
  created_at DateTime
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(valuation_date)
ORDER BY (fund_id, company_id, valuation_date);

-- Transaction Ledger (Append-Only)
CREATE TABLE transaction_ledger (
  transaction_id UUID,
  fund_id UUID,
  account_code String,
  transaction_date Date,
  transaction_time DateTime,
  debit Decimal64(2),
  credit Decimal64(2),
  balance Decimal64(2),
  description String,
  created_at DateTime
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(transaction_date)
ORDER BY (fund_id, account_code, transaction_date, transaction_time);

-- AI-Powered Analytics Queries

-- Real-time Fund Performance
SELECT 
  fund_id,
  sum(fair_value) as total_portfolio_value,
  sum(cost_basis) as total_invested,
  (sum(fair_value) / sum(cost_basis)) as moic,
  quantile(0.25)(multiple) as q1_multiple,
  quantile(0.50)(multiple) as median_multiple,
  quantile(0.75)(multiple) as q3_multiple
FROM investment_valuations
WHERE valuation_date = today()
GROUP BY fund_id;

-- Trend Analysis with AI Predictions
SELECT 
  company_id,
  groupArray(valuation_date) as dates,
  groupArray(fair_value) as values,
  simpleLinearRegression(toFloat64(valuation_date), fair_value) as trend,
  stochasticLinearRegression(0.01, 0.0)(toFloat64(valuation_date), fair_value) as ml_prediction
FROM investment_valuations
WHERE valuation_date >= today() - INTERVAL 12 MONTH
GROUP BY company_id;
```

## 4. AI Integration Architecture

### Embedding Pipeline

```typescript
// 1. Generate embeddings for new content
async function generateEmbedding(text: string): Promise<number[]> {
  const response = await openai.embeddings.create({
    model: "text-embedding-3-large",
    input: text,
    dimensions: 1536
  });
  return response.data[0].embedding;
}

// 2. Store with transaction
async function createJournalEntry(entry: JournalEntry) {
  const embedding = await generateEmbedding(entry.description);
  
  await supabase
    .from('journal_entries')
    .insert({
      ...entry,
      description_embedding: embedding
    });
}

// 3. Semantic search
async function semanticSearch(query: string) {
  const queryEmbedding = await generateEmbedding(query);
  
  const { data } = await supabase.rpc('match_journal_entries', {
    query_embedding: queryEmbedding,
    match_threshold: 0.7,
    match_count: 10
  });
  
  return data;
}
```

### AI Assistant with RAG (Retrieval Augmented Generation)

```typescript
async function aiAssistant(userQuery: string, fundId: string) {
  // 1. Semantic search for context
  const relevantEntries = await semanticSearch(userQuery);
  const relevantDocs = await searchDocuments(userQuery, fundId);
  
  // 2. Build context
  const context = `
    Relevant Journal Entries:
    ${relevantEntries.map(e => `${e.date}: ${e.description}`).join('\n')}
    
    Relevant Documents:
    ${relevantDocs.map(d => d.ai_summary).join('\n')}
  `;
  
  // 3. LLM with context
  const completion = await openai.chat.completions.create({
    model: "gpt-4",
    messages: [
      {
        role: "system",
        content: `You are an expert VC accountant. Use the following context to answer questions accurately.
        
        Context:
        ${context}`
      },
      {
        role: "user",
        content: userQuery
      }
    ]
  });
  
  return completion.choices[0].message.content;
}
```

### Real-time AI Features

1. **Auto-categorization**: Classify transactions using embeddings
2. **Anomaly Detection**: Flag unusual entries with ML models
3. **Predictive Analytics**: Forecast cash needs, valuations, exits
4. **Smart Reconciliation**: Match bank transactions automatically
5. **Document Intelligence**: Extract key terms from fund docs
6. **Natural Language Reporting**: Generate reports from plain English

## 5. Deployment Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Frontend (React)                    │
│                   Figma Make / Vercel                   │
└────────────────────┬────────────────────────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
┌───────▼────────┐    ┌──────────▼──────────┐
│   Supabase     │    │   Edge Functions    │
│  (PostgreSQL   │    │   (AI Processing)   │
│  + pgvector)   │    └─────────────────────┘
└────────┬───────┘              │
         │                      │
         │          ┌───────────▼────────────┐
         │          │    OpenAI API          │
         │          │  - GPT-4               │
         │          │  - Embeddings          │
         │          │  - Whisper (voice)     │
         │          └────────────────────────┘
         │
    ┌────┴─────┐
    │          │
┌───▼──┐   ┌──▼───────┐
│ Neo4j│   │ ClickHouse│
│(Graph)│   │(Analytics)│
└──────┘   └───────────┘
```

## 6. AI Use Cases

### Intelligent Accounting Assistant
- **"Show me all management fee entries for Q3"** → Semantic search
- **"What's our average investment size in AI companies?"** → SQL generation
- **"Draft a journal entry for TechFlow AI Series B investment"** → AI suggestion

### Predictive Analytics
- **Cash flow forecasting** using historical patterns
- **Exit probability modeling** with graph analysis
- **Valuation recommendations** based on comparable companies

### Document Intelligence
- **Automatic key term extraction** from LPAs, SPAs
- **Smart document search** across all funds
- **Compliance monitoring** with AI flagging

### Automated Workflows
- **Bank reconciliation** with ML matching
- **Invoice processing** with OCR + categorization
- **Quarterly reporting** with AI-generated narratives

## 7. Data Security & Compliance

### Row-Level Security (RLS)
```sql
-- Fund-level isolation
CREATE POLICY fund_isolation ON journal_entries
  FOR ALL
  USING (fund_id IN (
    SELECT fund_id FROM user_fund_access WHERE user_id = auth.uid()
  ));
```

### Audit Trail
```sql
CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name TEXT,
  record_id UUID,
  action TEXT, -- INSERT, UPDATE, DELETE
  old_data JSONB,
  new_data JSONB,
  user_id UUID,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  ip_address INET
);
```

### Encryption
- **At rest**: AES-256 encryption (Supabase default)
- **In transit**: TLS 1.3
- **Embeddings**: Optional encryption for sensitive data

## Conclusion

This hybrid architecture provides:

✅ **Traditional SQL** for reliable accounting
✅ **Vector search** for AI-native features
✅ **Graph analysis** for relationship insights
✅ **Fast analytics** for real-time dashboards
✅ **Scalable & secure** for multi-tenant SaaS

**Recommended Stack:**
- **Supabase** (Primary): $25-$2000/mo based on usage
- **Neo4j Aura** (Graph): $65/mo for professional
- **ClickHouse Cloud** (Analytics): Pay-as-you-go
- **OpenAI API**: ~$0.10 per 1M tokens

**Total Estimated Cost:** $200-500/month for a mid-size VC firm
