// Hand-written types mirroring supabase/migrations SQL.
// If you have the Supabase CLI installed, you can regenerate these with:
//   supabase gen types typescript --project-id soehpxacbnrplplkbzhg > src/types/database.ts
// but this hand-written version is kept in sync with the migrations in this repo.

export interface Database {
  public: {
    Tables: {
      email_scans: {
        Row: {
          id: string;
          user_id: string;
          created_at: string;
          subject: string;
          sender: string;
          email_body: string;
          headers: string | null;
          classification: string;
          confidence: number;
          risk: string;
          trust_score: number;
          summary: string;
          reasons: unknown; // jsonb
          suspicious_indicators: unknown; // jsonb
          advice: unknown; // jsonb
          analysis: unknown; // jsonb
        };
        Insert: {
          id?: string;
          user_id: string;
          created_at?: string;
          subject: string;
          sender: string;
          email_body: string;
          headers?: string | null;
          classification: string;
          confidence: number;
          risk: string;
          trust_score: number;
          summary: string;
          reasons: unknown;
          suspicious_indicators: unknown;
          advice: unknown;
          analysis: unknown;
        };
        Update: Partial<Database["public"]["Tables"]["email_scans"]["Insert"]>;
      };
      knowledge_documents: {
        Row: {
          id: string;
          title: string;
          category: string;
          content: string;
          embedding: number[] | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          category: string;
          content: string;
          embedding?: number[] | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["knowledge_documents"]["Insert"]>;
      };
    };
  };
}
