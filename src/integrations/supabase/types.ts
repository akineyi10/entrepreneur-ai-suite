export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      asset_versions: {
        Row: {
          asset_id: string
          author_label: string
          change_summary: string
          created_at: string
          id: string
          released_on: string
          version: string
        }
        Insert: {
          asset_id: string
          author_label?: string
          change_summary: string
          created_at?: string
          id?: string
          released_on: string
          version: string
        }
        Update: {
          asset_id?: string
          author_label?: string
          change_summary?: string
          created_at?: string
          id?: string
          released_on?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "asset_versions_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
        ]
      }
      assets: {
        Row: {
          ai_prompt: string
          author_label: string
          category: string
          collection_slug: string | null
          created_at: string
          description: string
          difficulty: string
          download_url: string | null
          estimated_minutes: number
          example: string
          featured: boolean
          hero_image_url: string | null
          id: string
          mistakes: string[]
          published_at: string | null
          purpose: string
          related: string[]
          reviewer_label: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          sort_order: number
          status: string
          steps: string[]
          subtitle: string
          summary: string
          tags: string[]
          thumbnail_url: string | null
          title: string
          type: string
          updated_at: string
          version: string
          visibility: string
          when_to_use: string
          why_it_matters: string
        }
        Insert: {
          ai_prompt?: string
          author_label?: string
          category: string
          collection_slug?: string | null
          created_at?: string
          description?: string
          difficulty?: string
          download_url?: string | null
          estimated_minutes?: number
          example?: string
          featured?: boolean
          hero_image_url?: string | null
          id: string
          mistakes?: string[]
          published_at?: string | null
          purpose?: string
          related?: string[]
          reviewer_label?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          sort_order?: number
          status?: string
          steps?: string[]
          subtitle?: string
          summary?: string
          tags?: string[]
          thumbnail_url?: string | null
          title: string
          type: string
          updated_at?: string
          version?: string
          visibility?: string
          when_to_use?: string
          why_it_matters?: string
        }
        Update: {
          ai_prompt?: string
          author_label?: string
          category?: string
          collection_slug?: string | null
          created_at?: string
          description?: string
          difficulty?: string
          download_url?: string | null
          estimated_minutes?: number
          example?: string
          featured?: boolean
          hero_image_url?: string | null
          id?: string
          mistakes?: string[]
          published_at?: string | null
          purpose?: string
          related?: string[]
          reviewer_label?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          sort_order?: number
          status?: string
          steps?: string[]
          subtitle?: string
          summary?: string
          tags?: string[]
          thumbnail_url?: string | null
          title?: string
          type?: string
          updated_at?: string
          version?: string
          visibility?: string
          when_to_use?: string
          why_it_matters?: string
        }
        Relationships: []
      }
      business_assessments: {
        Row: {
          areas: Json
          completed_at: string | null
          created_at: string
          updated_at: string
          user_id: string
        }
        Insert: {
          areas?: Json
          completed_at?: string | null
          created_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          areas?: Json
          completed_at?: string | null
          created_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      business_outputs: {
        Row: {
          content: string
          created_at: string
          id: string
          milestone_id: string | null
          output_type: string
          roadmap_id: string | null
          source: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          content?: string
          created_at?: string
          id?: string
          milestone_id?: string | null
          output_type?: string
          roadmap_id?: string | null
          source?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          milestone_id?: string | null
          output_type?: string
          roadmap_id?: string | null
          source?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_outputs_milestone_id_fkey"
            columns: ["milestone_id"]
            isOneToOne: false
            referencedRelation: "roadmap_milestones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_outputs_roadmap_id_fkey"
            columns: ["roadmap_id"]
            isOneToOne: false
            referencedRelation: "roadmaps"
            referencedColumns: ["id"]
          },
        ]
      }
      business_profiles: {
        Row: {
          acquisition_channel: string | null
          biggest_obstacle: string | null
          business_model: string | null
          business_name: string | null
          business_stage: string | null
          created_at: string
          customer_problem: string | null
          growth_challenge: string | null
          has_business_name: boolean
          industry: string | null
          market_location: string | null
          offer_status: string | null
          pricing_status: string | null
          primary_objective: string | null
          primary_offer: string | null
          qualification: Json
          revenue_model: string | null
          revenue_stage: string | null
          setup_completed_at: string | null
          target_customer: string | null
          target_timeframe: string | null
          updated_at: string
          user_id: string
          website: string | null
        }
        Insert: {
          acquisition_channel?: string | null
          biggest_obstacle?: string | null
          business_model?: string | null
          business_name?: string | null
          business_stage?: string | null
          created_at?: string
          customer_problem?: string | null
          growth_challenge?: string | null
          has_business_name?: boolean
          industry?: string | null
          market_location?: string | null
          offer_status?: string | null
          pricing_status?: string | null
          primary_objective?: string | null
          primary_offer?: string | null
          qualification?: Json
          revenue_model?: string | null
          revenue_stage?: string | null
          setup_completed_at?: string | null
          target_customer?: string | null
          target_timeframe?: string | null
          updated_at?: string
          user_id: string
          website?: string | null
        }
        Update: {
          acquisition_channel?: string | null
          biggest_obstacle?: string | null
          business_model?: string | null
          business_name?: string | null
          business_stage?: string | null
          created_at?: string
          customer_problem?: string | null
          growth_challenge?: string | null
          has_business_name?: boolean
          industry?: string | null
          market_location?: string | null
          offer_status?: string | null
          pricing_status?: string | null
          primary_objective?: string | null
          primary_offer?: string | null
          qualification?: Json
          revenue_model?: string | null
          revenue_stage?: string | null
          setup_completed_at?: string | null
          target_customer?: string | null
          target_timeframe?: string | null
          updated_at?: string
          user_id?: string
          website?: string | null
        }
        Relationships: []
      }
      business_system_steps: {
        Row: {
          asset_id: string | null
          id: string
          label: string
          position: number
          system_slug: string
        }
        Insert: {
          asset_id?: string | null
          id?: string
          label: string
          position?: number
          system_slug: string
        }
        Update: {
          asset_id?: string | null
          id?: string
          label?: string
          position?: number
          system_slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_system_steps_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_system_steps_system_slug_fkey"
            columns: ["system_slug"]
            isOneToOne: false
            referencedRelation: "business_systems"
            referencedColumns: ["slug"]
          },
        ]
      }
      business_systems: {
        Row: {
          created_at: string
          demo_progress: number
          difficulty: string
          estimated_time: string
          outcome: string
          slug: string
          sort_order: number
          summary: string
          title: string
        }
        Insert: {
          created_at?: string
          demo_progress?: number
          difficulty?: string
          estimated_time?: string
          outcome?: string
          slug: string
          sort_order?: number
          summary?: string
          title: string
        }
        Update: {
          created_at?: string
          demo_progress?: number
          difficulty?: string
          estimated_time?: string
          outcome?: string
          slug?: string
          sort_order?: number
          summary?: string
          title?: string
        }
        Relationships: []
      }
      cart_items: {
        Row: {
          created_at: string
          id: string
          product_slug: string
          quantity: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          product_slug: string
          quantity?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_slug?: string
          quantity?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_product_slug_fkey"
            columns: ["product_slug"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["slug"]
          },
        ]
      }
      collection_assets: {
        Row: {
          asset_id: string
          collection_slug: string
          position: number
        }
        Insert: {
          asset_id: string
          collection_slug: string
          position?: number
        }
        Update: {
          asset_id?: string
          collection_slug?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "collection_assets_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_assets_collection_slug_fkey"
            columns: ["collection_slug"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["slug"]
          },
        ]
      }
      collections: {
        Row: {
          created_at: string
          estimated_time: string
          kind: string
          slug: string
          sort_order: number
          subtitle: string
          summary: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          estimated_time?: string
          kind?: string
          slug: string
          sort_order?: number
          subtitle?: string
          summary?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          estimated_time?: string
          kind?: string
          slug?: string
          sort_order?: number
          subtitle?: string
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          source: string
          status: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          source?: string
          status?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          source?: string
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
                  copilot_conversations: {
        Row: {
          created_at: string
          id: string
          messages: Json
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id: string
          messages?: Json
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          messages?: Json
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
            defense_ai_systems: {
        Row: {
          created_at: string
          created_by: string | null
          data_sensitivity: string
          description: string
          environment: string
          id: string
          name: string
          org_id: string
          status: string
          system_owner: string
          updated_at: string
          vendor: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          data_sensitivity?: string
          description?: string
          environment?: string
          id?: string
          name: string
          org_id: string
          status?: string
          system_owner?: string
          updated_at?: string
          vendor?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data_sensitivity?: string
          description?: string
          environment?: string
          id?: string
          name?: string
          org_id?: string
          status?: string
          system_owner?: string
          updated_at?: string
          vendor?: string
        }
        Relationships: [
          {
            foreignKeyName: "defense_ai_systems_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "defense_orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      defense_audit_events: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          detail: string
          entity: string
          entity_id: string | null
          id: string
          org_id: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          detail?: string
          entity: string
          entity_id?: string | null
          id?: string
          org_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          detail?: string
          entity?: string
          entity_id?: string | null
          id?: string
          org_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "defense_audit_events_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "defense_orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      defense_controls: {
        Row: {
          control_ref: string
          control_status: string
          created_at: string
          created_by: string | null
          framework_id: string
          gap_status: string
          id: string
          org_id: string
          remediation_status: string
          remediation_task: string
          requirement: string
          responsible_owner: string
          review_date: string | null
          title: string
          updated_at: string
        }
        Insert: {
          control_ref: string
          control_status?: string
          created_at?: string
          created_by?: string | null
          framework_id: string
          gap_status?: string
          id?: string
          org_id: string
          remediation_status?: string
          remediation_task?: string
          requirement?: string
          responsible_owner?: string
          review_date?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          control_ref?: string
          control_status?: string
          created_at?: string
          created_by?: string | null
          framework_id?: string
          gap_status?: string
          id?: string
          org_id?: string
          remediation_status?: string
          remediation_task?: string
          requirement?: string
          responsible_owner?: string
          review_date?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "defense_controls_framework_id_fkey"
            columns: ["framework_id"]
            isOneToOne: false
            referencedRelation: "defense_frameworks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "defense_controls_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "defense_orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      defense_evidence: {
        Row: {
          control_id: string | null
          created_at: string
          created_by: string | null
          evidence_owner: string
          evidence_type: string
          expires_on: string | null
          file_name: string | null
          file_size: number | null
          id: string
          notes: string
          org_id: string
          review_date: string | null
          risk_id: string | null
          storage_path: string | null
          title: string
          updated_at: string
          verification_status: string
          version: string
        }
        Insert: {
          control_id?: string | null
          created_at?: string
          created_by?: string | null
          evidence_owner?: string
          evidence_type?: string
          expires_on?: string | null
          file_name?: string | null
          file_size?: number | null
          id?: string
          notes?: string
          org_id: string
          review_date?: string | null
          risk_id?: string | null
          storage_path?: string | null
          title: string
          updated_at?: string
          verification_status?: string
          version?: string
        }
        Update: {
          control_id?: string | null
          created_at?: string
          created_by?: string | null
          evidence_owner?: string
          evidence_type?: string
          expires_on?: string | null
          file_name?: string | null
          file_size?: number | null
          id?: string
          notes?: string
          org_id?: string
          review_date?: string | null
          risk_id?: string | null
          storage_path?: string | null
          title?: string
          updated_at?: string
          verification_status?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "defense_evidence_control_id_fkey"
            columns: ["control_id"]
            isOneToOne: false
            referencedRelation: "defense_controls"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "defense_evidence_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "defense_orgs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "defense_evidence_risk_id_fkey"
            columns: ["risk_id"]
            isOneToOne: false
            referencedRelation: "defense_risks"
            referencedColumns: ["id"]
          },
        ]
      }
      defense_findings: {
        Row: {
          affected_system: string
          ai_system_id: string | null
          assigned_to: string
          created_at: string
          created_by: string | null
          description: string
          detected_on: string
          detection_source: string
          due_date: string | null
          id: string
          org_id: string
          remediation_notes: string
          severity: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          affected_system?: string
          ai_system_id?: string | null
          assigned_to?: string
          created_at?: string
          created_by?: string | null
          description?: string
          detected_on?: string
          detection_source?: string
          due_date?: string | null
          id?: string
          org_id: string
          remediation_notes?: string
          severity?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          affected_system?: string
          ai_system_id?: string | null
          assigned_to?: string
          created_at?: string
          created_by?: string | null
          description?: string
          detected_on?: string
          detection_source?: string
          due_date?: string | null
          id?: string
          org_id?: string
          remediation_notes?: string
          severity?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "defense_findings_ai_system_id_fkey"
            columns: ["ai_system_id"]
            isOneToOne: false
            referencedRelation: "defense_ai_systems"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "defense_findings_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "defense_orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      defense_frameworks: {
        Row: {
          created_at: string
          created_by: string | null
          description: string
          id: string
          name: string
          org_id: string
          status: string
          updated_at: string
          version: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          name: string
          org_id: string
          status?: string
          updated_at?: string
          version?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          name?: string
          org_id?: string
          status?: string
          updated_at?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "defense_frameworks_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "defense_orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      defense_intel: {
        Row: {
          category: string
          created_at: string
          created_by: string | null
          id: string
          is_demo: boolean
          org_id: string
          published_on: string | null
          recommended_actions: string
          sector_context: string
          severity: string
          source: string
          source_url: string | null
          status: string
          summary: string
          title: string
          updated_at: string
        }
        Insert: {
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_demo?: boolean
          org_id: string
          published_on?: string | null
          recommended_actions?: string
          sector_context?: string
          severity?: string
          source?: string
          source_url?: string | null
          status?: string
          summary?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_demo?: boolean
          org_id?: string
          published_on?: string | null
          recommended_actions?: string
          sector_context?: string
          severity?: string
          source?: string
          source_url?: string | null
          status?: string
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "defense_intel_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "defense_orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      defense_members: {
        Row: {
          created_at: string
          id: string
          org_id: string
          role: Database["public"]["Enums"]["defense_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          org_id: string
          role?: Database["public"]["Enums"]["defense_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          org_id?: string
          role?: Database["public"]["Enums"]["defense_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "defense_members_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "defense_orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      defense_opportunities: {
        Row: {
          agency: string
          contract_type: string
          contract_value_label: string
          created_at: string
          created_by: string | null
          fit_assessment: string
          fit_rationale: string
          id: string
          is_demo: boolean
          naics: string
          notes: string
          org_id: string
          requirements_summary: string
          response_deadline: string | null
          set_aside: string
          solicitation_number: string
          source_url: string | null
          status: string
          title: string
          tracked: boolean
          updated_at: string
        }
        Insert: {
          agency?: string
          contract_type?: string
          contract_value_label?: string
          created_at?: string
          created_by?: string | null
          fit_assessment?: string
          fit_rationale?: string
          id?: string
          is_demo?: boolean
          naics?: string
          notes?: string
          org_id: string
          requirements_summary?: string
          response_deadline?: string | null
          set_aside?: string
          solicitation_number?: string
          source_url?: string | null
          status?: string
          title: string
          tracked?: boolean
          updated_at?: string
        }
        Update: {
          agency?: string
          contract_type?: string
          contract_value_label?: string
          created_at?: string
          created_by?: string | null
          fit_assessment?: string
          fit_rationale?: string
          id?: string
          is_demo?: boolean
          naics?: string
          notes?: string
          org_id?: string
          requirements_summary?: string
          response_deadline?: string | null
          set_aside?: string
          solicitation_number?: string
          source_url?: string | null
          status?: string
          title?: string
          tracked?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "defense_opportunities_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "defense_orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      defense_orgs: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          name: string
          sector: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          sector?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          sector?: string
          updated_at?: string
        }
        Relationships: []
      }
      defense_readiness_snapshots: {
        Row: {
          basis: Json
          captured_on: string
          created_at: string
          id: string
          org_id: string
          score: number
        }
        Insert: {
          basis?: Json
          captured_on?: string
          created_at?: string
          id?: string
          org_id: string
          score: number
        }
        Update: {
          basis?: Json
          captured_on?: string
          created_at?: string
          id?: string
          org_id?: string
          score?: number
        }
        Relationships: [
          {
            foreignKeyName: "defense_readiness_snapshots_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "defense_orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      defense_rfp_analyses: {
        Row: {
          ai_model: string | null
          analysis: Json
          created_at: string
          created_by: string | null
          id: string
          opportunity_id: string | null
          org_id: string
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          solicitation_number: string
          source_name: string
          source_text: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          ai_model?: string | null
          analysis?: Json
          created_at?: string
          created_by?: string | null
          id?: string
          opportunity_id?: string | null
          org_id: string
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          solicitation_number?: string
          source_name?: string
          source_text?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          ai_model?: string | null
          analysis?: Json
          created_at?: string
          created_by?: string | null
          id?: string
          opportunity_id?: string | null
          org_id?: string
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          solicitation_number?: string
          source_name?: string
          source_text?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "defense_rfp_analyses_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "defense_opportunities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "defense_rfp_analyses_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "defense_orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      defense_risks: {
        Row: {
          ai_system_id: string | null
          assessment_status: string
          category: string
          created_at: string
          created_by: string | null
          description: string
          id: string
          impact: string
          likelihood: string
          mitigation_plan: string
          org_id: string
          review_date: string | null
          risk_owner: string
          severity: string
          source: string
          title: string
          updated_at: string
          verified: boolean
        }
        Insert: {
          ai_system_id?: string | null
          assessment_status?: string
          category?: string
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          impact?: string
          likelihood?: string
          mitigation_plan?: string
          org_id: string
          review_date?: string | null
          risk_owner?: string
          severity?: string
          source?: string
          title: string
          updated_at?: string
          verified?: boolean
        }
        Update: {
          ai_system_id?: string | null
          assessment_status?: string
          category?: string
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          impact?: string
          likelihood?: string
          mitigation_plan?: string
          org_id?: string
          review_date?: string | null
          risk_owner?: string
          severity?: string
          source?: string
          title?: string
          updated_at?: string
          verified?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "defense_risks_ai_system_id_fkey"
            columns: ["ai_system_id"]
            isOneToOne: false
            referencedRelation: "defense_ai_systems"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "defense_risks_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "defense_orgs"
            referencedColumns: ["id"]
          },
        ]
      }
      downloads: {
        Row: {
          asset_id: string
          downloaded_at: string
          product_slug: string | null
          user_id: string
          version: string
        }
        Insert: {
          asset_id: string
          downloaded_at?: string
          product_slug?: string | null
          user_id: string
          version?: string
        }
        Update: {
          asset_id?: string
          downloaded_at?: string
          product_slug?: string | null
          user_id?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "downloads_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "downloads_product_slug_fkey"
            columns: ["product_slug"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["slug"]
          },
        ]
      }
      entitlements: {
        Row: {
          acquired_version: string
          created_at: string
          product_slug: string
          source: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          acquired_version?: string
          created_at?: string
          product_slug: string
          source?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          acquired_version?: string
          created_at?: string
          product_slug?: string
          source?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "entitlements_product_slug_fkey"
            columns: ["product_slug"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["slug"]
          },
        ]
      }
      favorites: {
        Row: {
          asset_id: string
          created_at: string
          user_id: string
        }
        Insert: {
          asset_id: string
          created_at?: string
          user_id: string
        }
        Update: {
          asset_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback: {
        Row: {
          created_at: string
          id: string
          kind: string
          message: string
          status: string
          subject: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          kind?: string
          message: string
          status?: string
          subject: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          message?: string
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      import_jobs: {
        Row: {
          created_at: string
          created_by: string | null
          entity: string
          error_message: string | null
          failed_rows: number
          filename: string | null
          finished_at: string | null
          id: string
          imported_rows: number
          report: Json
          source_format: string
          started_at: string
          status: string
          total_rows: number
          updated_at: string
          valid_rows: number
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          entity: string
          error_message?: string | null
          failed_rows?: number
          filename?: string | null
          finished_at?: string | null
          id?: string
          imported_rows?: number
          report?: Json
          source_format?: string
          started_at?: string
          status?: string
          total_rows?: number
          updated_at?: string
          valid_rows?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          entity?: string
          error_message?: string | null
          failed_rows?: number
          filename?: string | null
          finished_at?: string | null
          id?: string
          imported_rows?: number
          report?: Json
          source_format?: string
          started_at?: string
          status?: string
          total_rows?: number
          updated_at?: string
          valid_rows?: number
        }
        Relationships: []
      }
      licenses: {
        Row: {
          activations: number
          created_at: string
          expires_at: string | null
          id: string
          issued_at: string
          license_key: string
          license_type: string
          order_id: string | null
          product_slug: string
          seats: number
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          activations?: number
          created_at?: string
          expires_at?: string | null
          id?: string
          issued_at?: string
          license_key: string
          license_type?: string
          order_id?: string | null
          product_slug: string
          seats?: number
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          activations?: number
          created_at?: string
          expires_at?: string | null
          id?: string
          issued_at?: string
          license_key?: string
          license_type?: string
          order_id?: string | null
          product_slug?: string
          seats?: number
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "licenses_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          source: string
          status: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          source?: string
          status?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          source?: string
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      notes: {
        Row: {
          body: string
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          body?: string
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          category: string
          created_at: string
          id: string
          link: string | null
          read_at: string | null
          title: string
          user_id: string
        }
        Insert: {
          body?: string
          category?: string
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          category?: string
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          amount_cents: number | null
          amount_label: string
          checkout_session_id: string | null
          created_at: string
          currency: string
          discount_cents: number
          discount_percent: number | null
          environment: string
          id: string
          invoice_url: string | null
          license_key: string
          order_ref: string
          payment_intent_id: string | null
          product_slug: string
          promotion_code: string | null
          provider: string
          status: string
          subtotal_cents: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount_cents?: number | null
          amount_label?: string
          checkout_session_id?: string | null
          created_at?: string
          currency?: string
          discount_cents?: number
          discount_percent?: number | null
          environment?: string
          id?: string
          invoice_url?: string | null
          license_key?: string
          order_ref: string
          payment_intent_id?: string | null
          product_slug: string
          promotion_code?: string | null
          provider?: string
          status?: string
          subtotal_cents?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_cents?: number | null
          amount_label?: string
          checkout_session_id?: string | null
          created_at?: string
          currency?: string
          discount_cents?: number
          discount_percent?: number | null
          environment?: string
          id?: string
          invoice_url?: string | null
          license_key?: string
          order_ref?: string
          payment_intent_id?: string | null
          product_slug?: string
          promotion_code?: string | null
          provider?: string
          status?: string
          subtotal_cents?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_product_slug_fkey"
            columns: ["product_slug"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["slug"]
          },
        ]
      }
      product_assets: {
        Row: {
          asset_id: string
          id: string
          position: number
          product_slug: string
        }
        Insert: {
          asset_id: string
          id?: string
          position?: number
          product_slug: string
        }
        Update: {
          asset_id?: string
          id?: string
          position?: number
          product_slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_assets_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_assets_product_slug_fkey"
            columns: ["product_slug"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["slug"]
          },
        ]
      }
      product_releases: {
        Row: {
          id: string
          notes: string
          product_slug: string
          released_on: string
          version: string
        }
        Insert: {
          id?: string
          notes?: string
          product_slug: string
          released_on?: string
          version: string
        }
        Update: {
          id?: string
          notes?: string
          product_slug?: string
          released_on?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_releases_product_slug_fkey"
            columns: ["product_slug"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["slug"]
          },
        ]
      }
      product_reviews: {
        Row: {
          body: string
          created_at: string
          id: string
          product_slug: string
          rating: number
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          body?: string
          created_at?: string
          id?: string
          product_slug: string
          rating: number
          status?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          product_slug?: string
          rating?: number
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_reviews_product_slug_fkey"
            columns: ["product_slug"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["slug"]
          },
        ]
      }
      products: {
        Row: {
          access_type: string
          bundle_product_slugs: string[]
          category: string
          collection_slug: string | null
          cover_accent: string
          created_at: string
          faqs: Json
          highlights: string[]
          overview: string
          price_cents: number | null
          price_id: string | null
          price_label: string
          product_type: string
          recurring_interval: string | null
          slug: string
          sort_order: number
          subtitle: string
          summary: string
          title: string
          updated_at: string
          version: string
        }
        Insert: {
          access_type?: string
          bundle_product_slugs?: string[]
          category?: string
          collection_slug?: string | null
          cover_accent?: string
          created_at?: string
          faqs?: Json
          highlights?: string[]
          overview?: string
          price_cents?: number | null
          price_id?: string | null
          price_label?: string
          product_type?: string
          recurring_interval?: string | null
          slug: string
          sort_order?: number
          subtitle?: string
          summary?: string
          title: string
          updated_at?: string
          version?: string
        }
        Update: {
          access_type?: string
          bundle_product_slugs?: string[]
          category?: string
          collection_slug?: string | null
          cover_accent?: string
          created_at?: string
          faqs?: Json
          highlights?: string[]
          overview?: string
          price_cents?: number | null
          price_id?: string | null
          price_label?: string
          product_type?: string
          recurring_interval?: string | null
          slug?: string
          sort_order?: number
          subtitle?: string
          summary?: string
          title?: string
          updated_at?: string
          version?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          business_name: string | null
          business_stage: string | null
          created_at: string
          email: string | null
          experience_level: string | null
          full_name: string | null
          id: string
          industry: string | null
          learning_pace: string
          marketing_emails: boolean
          notify_achievements: boolean
          notify_milestones: boolean
          notify_new_assets: boolean
          notify_product_updates: boolean
          notify_recommendations: boolean
          onboarding_completed_at: string | null
          primary_goal: string | null
          role_label: string | null
          theme: string
          time_zone: string | null
          updated_at: string
          weekly_review_emails: boolean
        }
        Insert: {
          business_name?: string | null
          business_stage?: string | null
          created_at?: string
          email?: string | null
          experience_level?: string | null
          full_name?: string | null
          id: string
          industry?: string | null
          learning_pace?: string
          marketing_emails?: boolean
          notify_achievements?: boolean
          notify_milestones?: boolean
          notify_new_assets?: boolean
          notify_product_updates?: boolean
          notify_recommendations?: boolean
          onboarding_completed_at?: string | null
          primary_goal?: string | null
          role_label?: string | null
          theme?: string
          time_zone?: string | null
          updated_at?: string
          weekly_review_emails?: boolean
        }
        Update: {
          business_name?: string | null
          business_stage?: string | null
          created_at?: string
          email?: string | null
          experience_level?: string | null
          full_name?: string | null
          id?: string
          industry?: string | null
          learning_pace?: string
          marketing_emails?: boolean
          notify_achievements?: boolean
          notify_milestones?: boolean
          notify_new_assets?: boolean
          notify_product_updates?: boolean
          notify_recommendations?: boolean
          onboarding_completed_at?: string | null
          primary_goal?: string | null
          role_label?: string | null
          theme?: string
          time_zone?: string | null
          updated_at?: string
          weekly_review_emails?: boolean
        }
        Relationships: []
      }
      promotion_redemptions: {
        Row: {
          created_at: string
          id: string
          order_id: string | null
          promotion_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          order_id?: string | null
          promotion_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string | null
          promotion_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "promotion_redemptions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotion_redemptions_promotion_id_fkey"
            columns: ["promotion_id"]
            isOneToOne: false
            referencedRelation: "promotions"
            referencedColumns: ["id"]
          },
        ]
      }
      promotions: {
        Row: {
          active: boolean
          code: string
          created_at: string
          description: string
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          max_redemptions: number | null
          product_slug: string | null
          redemption_count: number
          starts_at: string | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          description?: string
          discount_type?: string
          discount_value: number
          expires_at?: string | null
          id?: string
          max_redemptions?: number | null
          product_slug?: string | null
          redemption_count?: number
          starts_at?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          description?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          max_redemptions?: number | null
          product_slug?: string | null
          redemption_count?: number
          starts_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "promotions_product_slug_fkey"
            columns: ["product_slug"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["slug"]
          },
        ]
      }
      recently_viewed: {
        Row: {
          asset_id: string
          user_id: string
          viewed_at: string
        }
        Insert: {
          asset_id: string
          user_id: string
          viewed_at?: string
        }
        Update: {
          asset_id?: string
          user_id?: string
          viewed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recently_viewed_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
        ]
      }
      roadmap_milestones: {
        Row: {
          asset_ids: string[]
          completed_at: string | null
          created_at: string
          description: string
          estimated_minutes: number
          id: string
          milestone_key: string
          output_type: string | null
          position: number
          roadmap_id: string
          status: string
          system_slug: string | null
          title: string
          updated_at: string
          user_id: string
          why_it_matters: string
        }
        Insert: {
          asset_ids?: string[]
          completed_at?: string | null
          created_at?: string
          description?: string
          estimated_minutes?: number
          id?: string
          milestone_key?: string
          output_type?: string | null
          position?: number
          roadmap_id: string
          status?: string
          system_slug?: string | null
          title: string
          updated_at?: string
          user_id: string
          why_it_matters?: string
        }
        Update: {
          asset_ids?: string[]
          completed_at?: string | null
          created_at?: string
          description?: string
          estimated_minutes?: number
          id?: string
          milestone_key?: string
          output_type?: string | null
          position?: number
          roadmap_id?: string
          status?: string
          system_slug?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          why_it_matters?: string
        }
        Relationships: [
          {
            foreignKeyName: "roadmap_milestones_roadmap_id_fkey"
            columns: ["roadmap_id"]
            isOneToOne: false
            referencedRelation: "roadmaps"
            referencedColumns: ["id"]
          },
        ]
      }
      roadmaps: {
        Row: {
          business_stage: string | null
          created_at: string
          goal_id: string
          id: string
          status: string
          system_slug: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          business_stage?: string | null
          created_at?: string
          goal_id: string
          id?: string
          status?: string
          system_slug?: string | null
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          business_stage?: string | null
          created_at?: string
          goal_id?: string
          id?: string
          status?: string
          system_slug?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      subscription_plans: {
        Row: {
          active: boolean
          created_at: string
          currency: string
          features: string[]
          name: string
          price_cents: number
          price_id: string | null
          recurring_interval: string | null
          sort_order: number
          tagline: string
          tier: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          currency?: string
          features?: string[]
          name: string
          price_cents?: number
          price_id?: string | null
          recurring_interval?: string | null
          sort_order?: number
          tagline?: string
          tier: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          currency?: string
          features?: string[]
          name?: string
          price_cents?: number
          price_id?: string | null
          recurring_interval?: string | null
          sort_order?: number
          tagline?: string
          tier?: string
          updated_at?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          environment: string
          id: string
          plan_tier: string
          price_id: string
          product_id: string | null
          status: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          plan_tier?: string
          price_id?: string
          product_id?: string | null
          status?: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          plan_tier?: string
          price_id?: string
          product_id?: string | null
          status?: string
          stripe_customer_id?: string
          stripe_subscription_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          achievement_id: string
          earned_at: string
          user_id: string
        }
        Insert: {
          achievement_id: string
          earned_at?: string
          user_id: string
        }
        Update: {
          achievement_id?: string
          earned_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_goals: {
        Row: {
          goal_id: string
          progress: number
          selected: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          goal_id: string
          progress?: number
          selected?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          goal_id?: string
          progress?: number
          selected?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_progress: {
        Row: {
          detail: string | null
          entity_id: string
          entity_type: string
          progress: number
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          detail?: string | null
          entity_id: string
          entity_type: string
          progress?: number
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          detail?: string | null
          entity_id?: string
          entity_type?: string
          progress?: number
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      voice_usage: {
        Row: {
          created_at: string
          id: string
          seconds: number
          started_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          seconds?: number
          started_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          seconds?: number
          started_at?: string
          user_id?: string
        }
        Relationships: []
      }
      weekly_reviews: {
        Row: {
          assets_completed: number
          created_at: string
          emailed_at: string | null
          goals_achieved: number
          health_score: number
          id: string
          next_step: string
          systems_started: number
          updated_at: string
          user_id: string
          week_start: string
        }
        Insert: {
          assets_completed?: number
          created_at?: string
          emailed_at?: string | null
          goals_achieved?: number
          health_score?: number
          id?: string
          next_step?: string
          systems_started?: number
          updated_at?: string
          user_id: string
          week_start: string
        }
        Update: {
          assets_completed?: number
          created_at?: string
          emailed_at?: string | null
          goals_achieved?: number
          health_score?: number
          id?: string
          next_step?: string
          systems_started?: number
          updated_at?: string
          user_id?: string
          week_start?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      defense_can_bootstrap: { Args: { _org: string }; Returns: boolean }
      defense_can_write: { Args: { _org: string }; Returns: boolean }
      defense_is_member: { Args: { _org: string }; Returns: boolean }
      get_asset_content: {
        Args: { _asset_id: string }
        Returns: {
          ai_prompt: string
          example: string
          mistakes: string[]
          steps: string[]
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "member"
      defense_role: "owner" | "admin" | "analyst" | "viewer"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "member"],
      defense_role: ["owner", "admin", "analyst", "viewer"],
    },
  },
} as const
