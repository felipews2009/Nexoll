// Arquivo gerado por scripts/gen-types.mjs. Não edite à mão.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      achievement_applause: {
        Row: { entry_id: string; user_id: string; created_at: string };
        Relationships: [
          {
            foreignKeyName: "achievement_applause_entry_id_fkey";
            columns: ["entry_id"];
            isOneToOne: false;
            referencedRelation: "shelf_entries";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "achievement_applause_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
        Insert: { entry_id: string; user_id: string; created_at?: string };
        Update: { entry_id?: string; user_id?: string; created_at?: string };
      };
      collection_entries: {
        Row: { collection_id: string; entry_id: string; user_id: string };
        Relationships: [
          {
            foreignKeyName: "collection_entries_collection_id_user_id_fkey";
            columns: ["collection_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "shelf_collections";
            referencedColumns: ["id", "user_id"];
          },
          {
            foreignKeyName: "collection_entries_entry_id_user_id_fkey";
            columns: ["entry_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "shelf_entries";
            referencedColumns: ["id", "user_id"];
          },
        ];
        Insert: { collection_id: string; entry_id: string; user_id: string };
        Update: { collection_id?: string; entry_id?: string; user_id?: string };
      };
      comments: {
        Row: {
          id: string;
          post_id: string;
          author_id: string;
          body: string;
          status: Database["public"]["Enums"]["content_status"];
          created_at: string;
          updated_at: string;
          held_reason: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "comments_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "comments_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
        ];
        Insert: {
          id?: string;
          post_id: string;
          author_id: string;
          body: string;
          status?: Database["public"]["Enums"]["content_status"];
          created_at?: string;
          updated_at?: string;
          held_reason?: string | null;
        };
        Update: {
          id?: string;
          post_id?: string;
          author_id?: string;
          body?: string;
          status?: Database["public"]["Enums"]["content_status"];
          created_at?: string;
          updated_at?: string;
          held_reason?: string | null;
        };
      };
      date_changes: {
        Row: {
          id: number;
          opportunity_id: string;
          field: string;
          old_date: string | null;
          new_date: string | null;
          changed_at: string;
        };
        Relationships: [
          {
            foreignKeyName: "date_changes_opportunity_id_fkey";
            columns: ["opportunity_id"];
            isOneToOne: false;
            referencedRelation: "opportunities";
            referencedColumns: ["id"];
          },
        ];
        Insert: {
          id: number;
          opportunity_id: string;
          field: string;
          old_date?: string | null;
          new_date?: string | null;
          changed_at?: string;
        };
        Update: {
          id?: number;
          opportunity_id?: string;
          field?: string;
          old_date?: string | null;
          new_date?: string | null;
          changed_at?: string;
        };
      };
      demo_awards: {
        Row: { id: string; username: string; title: string; result: string; year: number };
        Relationships: [
          {
            foreignKeyName: "demo_awards_username_fkey";
            columns: ["username"];
            isOneToOne: false;
            referencedRelation: "demo_students";
            referencedColumns: ["username"];
          },
        ];
        Insert: { id?: string; username: string; title: string; result: string; year: number };
        Update: { id?: string; username?: string; title?: string; result?: string; year?: number };
      };
      demo_students: {
        Row: {
          username: string;
          display_name: string;
          school: string;
          state: string;
          grade: string;
          bio: string;
          interests: string[];
        };
        Relationships: [];
        Insert: {
          username: string;
          display_name: string;
          school: string;
          state: string;
          grade: string;
          bio: string;
          interests?: string[];
        };
        Update: {
          username?: string;
          display_name?: string;
          school?: string;
          state?: string;
          grade?: string;
          bio?: string;
          interests?: string[];
        };
      };
      edition_prizes: {
        Row: {
          id: string;
          edition_id: string;
          position: number;
          title: string;
          description: string;
          kind: Database["public"]["Enums"]["prize_kind"];
        };
        Relationships: [
          {
            foreignKeyName: "edition_prizes_edition_id_fkey";
            columns: ["edition_id"];
            isOneToOne: false;
            referencedRelation: "opportunity_editions";
            referencedColumns: ["id"];
          },
        ];
        Insert: {
          id?: string;
          edition_id: string;
          position: number;
          title: string;
          description?: string;
          kind?: Database["public"]["Enums"]["prize_kind"];
        };
        Update: {
          id?: string;
          edition_id?: string;
          position?: number;
          title?: string;
          description?: string;
          kind?: Database["public"]["Enums"]["prize_kind"];
        };
      };
      edition_stages: {
        Row: {
          id: string;
          edition_id: string;
          position: number;
          name: string;
          description: string;
          starts_on: string | null;
          ends_on: string | null;
          modality: Database["public"]["Enums"]["modality"];
        };
        Relationships: [
          {
            foreignKeyName: "edition_stages_edition_id_fkey";
            columns: ["edition_id"];
            isOneToOne: false;
            referencedRelation: "opportunity_editions";
            referencedColumns: ["id"];
          },
        ];
        Insert: {
          id?: string;
          edition_id: string;
          position: number;
          name: string;
          description?: string;
          starts_on?: string | null;
          ends_on?: string | null;
          modality?: Database["public"]["Enums"]["modality"];
        };
        Update: {
          id?: string;
          edition_id?: string;
          position?: number;
          name?: string;
          description?: string;
          starts_on?: string | null;
          ends_on?: string | null;
          modality?: Database["public"]["Enums"]["modality"];
        };
      };
      follows: {
        Row: { follower_id: string; followed_id: string; created_at: string };
        Relationships: [
          {
            foreignKeyName: "follows_followed_id_fkey";
            columns: ["followed_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "follows_follower_id_fkey";
            columns: ["follower_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
        Insert: { follower_id: string; followed_id: string; created_at?: string };
        Update: { follower_id?: string; followed_id?: string; created_at?: string };
      };
      goals: {
        Row: { id: string; user_id: string; title: string; completed: boolean; created_at: string };
        Relationships: [
          {
            foreignKeyName: "goals_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          completed?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          completed?: boolean;
          created_at?: string;
        };
      };
      moderation_log: {
        Row: {
          id: string;
          moderator_id: string | null;
          subject_id: string;
          post_id: string | null;
          comment_id: string | null;
          action: Database["public"]["Enums"]["content_status"];
          reason: string;
          appeal_text: string | null;
          appealed_at: string | null;
          created_at: string;
        };
        Relationships: [
          {
            foreignKeyName: "moderation_log_comment_id_fkey";
            columns: ["comment_id"];
            isOneToOne: false;
            referencedRelation: "comments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "moderation_log_moderator_id_fkey";
            columns: ["moderator_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "moderation_log_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "moderation_log_subject_id_fkey";
            columns: ["subject_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
        Insert: {
          id?: string;
          moderator_id?: string | null;
          subject_id: string;
          post_id?: string | null;
          comment_id?: string | null;
          action: Database["public"]["Enums"]["content_status"];
          reason: string;
          appeal_text?: string | null;
          appealed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          moderator_id?: string | null;
          subject_id?: string;
          post_id?: string | null;
          comment_id?: string | null;
          action?: Database["public"]["Enums"]["content_status"];
          reason?: string;
          appeal_text?: string | null;
          appealed_at?: string | null;
          created_at?: string;
        };
      };
      moderation_terms: {
        Row: { pattern: string; reason: string };
        Relationships: [];
        Insert: { pattern: string; reason: string };
        Update: { pattern?: string; reason?: string };
      };
      opportunities: {
        Row: {
          id: string;
          slug: string;
          title: string;
          acronym: string;
          organizer: string;
          category: Database["public"]["Enums"]["category"];
          summary: string;
          description: string;
          official_url: string;
          tags: string[];
          search_text: string;
          search_vector: unknown;
          published: boolean;
          created_at: string;
          updated_at: string;
        };
        Relationships: [];
        Insert: {
          id?: string;
          slug: string;
          title: string;
          acronym?: string;
          organizer: string;
          category: Database["public"]["Enums"]["category"];
          summary: string;
          description?: string;
          official_url: string;
          tags?: string[];
          search_text?: string;
          search_vector?: unknown;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          title?: string;
          acronym?: string;
          organizer?: string;
          category?: Database["public"]["Enums"]["category"];
          summary?: string;
          description?: string;
          official_url?: string;
          tags?: string[];
          search_text?: string;
          search_vector?: unknown;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      opportunity_areas: {
        Row: { opportunity_id: string; area: Database["public"]["Enums"]["area"] };
        Relationships: [
          {
            foreignKeyName: "opportunity_areas_opportunity_id_fkey";
            columns: ["opportunity_id"];
            isOneToOne: false;
            referencedRelation: "opportunities";
            referencedColumns: ["id"];
          },
        ];
        Insert: { opportunity_id: string; area: Database["public"]["Enums"]["area"] };
        Update: { opportunity_id?: string; area?: Database["public"]["Enums"]["area"] };
      };
      opportunity_editions: {
        Row: {
          id: string;
          opportunity_id: string;
          year: number;
          cycle: number;
          edital_url: string | null;
          modality: Database["public"]["Enums"]["modality"];
          scope: Database["public"]["Enums"]["scope"];
          states: string[];
          levels: Database["public"]["Enums"]["level_code"][];
          age_min: number | null;
          age_max: number | null;
          school_type: Database["public"]["Enums"]["school_type"];
          enrolled_by: Database["public"]["Enums"]["enrolled_by"];
          requirements: string[];
          fee_type: Database["public"]["Enums"]["fee_type"];
          fee_amount: number | null;
          registration_opens_at: string | null;
          registration_deadline: string | null;
          exam_start: string | null;
          exam_end: string | null;
          results_date: string | null;
          continuous_enrollment: boolean;
          source_url: string | null;
          verified_at: string | null;
          verified_by: string | null;
          published: boolean;
          created_at: string;
        };
        Relationships: [
          {
            foreignKeyName: "opportunity_editions_opportunity_id_fkey";
            columns: ["opportunity_id"];
            isOneToOne: false;
            referencedRelation: "opportunities";
            referencedColumns: ["id"];
          },
        ];
        Insert: {
          id?: string;
          opportunity_id: string;
          year: number;
          cycle?: number;
          edital_url?: string | null;
          modality?: Database["public"]["Enums"]["modality"];
          scope?: Database["public"]["Enums"]["scope"];
          states?: string[];
          levels?: Database["public"]["Enums"]["level_code"][];
          age_min?: number | null;
          age_max?: number | null;
          school_type?: Database["public"]["Enums"]["school_type"];
          enrolled_by?: Database["public"]["Enums"]["enrolled_by"];
          requirements?: string[];
          fee_type?: Database["public"]["Enums"]["fee_type"];
          fee_amount?: number | null;
          registration_opens_at?: string | null;
          registration_deadline?: string | null;
          exam_start?: string | null;
          exam_end?: string | null;
          results_date?: string | null;
          continuous_enrollment?: boolean;
          source_url?: string | null;
          verified_at?: string | null;
          verified_by?: string | null;
          published?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          opportunity_id?: string;
          year?: number;
          cycle?: number;
          edital_url?: string | null;
          modality?: Database["public"]["Enums"]["modality"];
          scope?: Database["public"]["Enums"]["scope"];
          states?: string[];
          levels?: Database["public"]["Enums"]["level_code"][];
          age_min?: number | null;
          age_max?: number | null;
          school_type?: Database["public"]["Enums"]["school_type"];
          enrolled_by?: Database["public"]["Enums"]["enrolled_by"];
          requirements?: string[];
          fee_type?: Database["public"]["Enums"]["fee_type"];
          fee_amount?: number | null;
          registration_opens_at?: string | null;
          registration_deadline?: string | null;
          exam_start?: string | null;
          exam_end?: string | null;
          results_date?: string | null;
          continuous_enrollment?: boolean;
          source_url?: string | null;
          verified_at?: string | null;
          verified_by?: string | null;
          published?: boolean;
          created_at?: string;
        };
      };
      post_reactions: {
        Row: { post_id: string; user_id: string; created_at: string };
        Relationships: [
          {
            foreignKeyName: "post_reactions_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "post_reactions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
        Insert: { post_id: string; user_id: string; created_at?: string };
        Update: { post_id?: string; user_id?: string; created_at?: string };
      };
      posts: {
        Row: {
          id: string;
          author_id: string;
          type: Database["public"]["Enums"]["post_type"];
          opportunity_id: string | null;
          title: string;
          body: string;
          status: Database["public"]["Enums"]["content_status"];
          created_at: string;
          updated_at: string;
          held_reason: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "posts_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "posts_opportunity_id_fkey";
            columns: ["opportunity_id"];
            isOneToOne: false;
            referencedRelation: "opportunities";
            referencedColumns: ["id"];
          },
        ];
        Insert: {
          id?: string;
          author_id: string;
          type: Database["public"]["Enums"]["post_type"];
          opportunity_id?: string | null;
          title: string;
          body: string;
          status?: Database["public"]["Enums"]["content_status"];
          created_at?: string;
          updated_at?: string;
          held_reason?: string | null;
        };
        Update: {
          id?: string;
          author_id?: string;
          type?: Database["public"]["Enums"]["post_type"];
          opportunity_id?: string | null;
          title?: string;
          body?: string;
          status?: Database["public"]["Enums"]["content_status"];
          created_at?: string;
          updated_at?: string;
          held_reason?: string | null;
        };
      };
      profiles: {
        Row: {
          id: string;
          username: string;
          display_name: string;
          school: string;
          state: string;
          grade: string;
          bio: string;
          interests: string[];
          age_range: Database["public"]["Enums"]["age_range"] | null;
          is_public: boolean;
          created_at: string;
        };
        Relationships: [];
        Insert: {
          id: string;
          username: string;
          display_name?: string;
          school?: string;
          state?: string;
          grade?: string;
          bio?: string;
          interests?: string[];
          age_range?: Database["public"]["Enums"]["age_range"] | null;
          is_public?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          username?: string;
          display_name?: string;
          school?: string;
          state?: string;
          grade?: string;
          bio?: string;
          interests?: string[];
          age_range?: Database["public"]["Enums"]["age_range"] | null;
          is_public?: boolean;
          created_at?: string;
        };
      };
      rate_events: {
        Row: { owner_id: string; kind: string; created_at: string };
        Relationships: [
          {
            foreignKeyName: "rate_events_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
        Insert: { owner_id: string; kind: string; created_at?: string };
        Update: { owner_id?: string; kind?: string; created_at?: string };
      };
      reminder_reads: {
        Row: {
          user_id: string;
          opportunity_id: string;
          deadline: string;
          days: number;
          created_at: string;
        };
        Relationships: [
          {
            foreignKeyName: "reminder_reads_opportunity_id_fkey";
            columns: ["opportunity_id"];
            isOneToOne: false;
            referencedRelation: "opportunities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reminder_reads_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
        Insert: {
          user_id: string;
          opportunity_id: string;
          deadline: string;
          days: number;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          opportunity_id?: string;
          deadline?: string;
          days?: number;
          created_at?: string;
        };
      };
      reminder_settings: {
        Row: { user_id: string; enabled: boolean; seven: boolean; three: boolean; one: boolean };
        Relationships: [
          {
            foreignKeyName: "reminder_settings_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
        Insert: {
          user_id: string;
          enabled?: boolean;
          seven?: boolean;
          three?: boolean;
          one?: boolean;
        };
        Update: {
          user_id?: string;
          enabled?: boolean;
          seven?: boolean;
          three?: boolean;
          one?: boolean;
        };
      };
      reports: {
        Row: {
          id: string;
          reporter_id: string;
          post_id: string | null;
          comment_id: string | null;
          profile_id: string | null;
          reason: string;
          status: Database["public"]["Enums"]["report_status"];
          created_at: string;
        };
        Relationships: [
          {
            foreignKeyName: "reports_comment_id_fkey";
            columns: ["comment_id"];
            isOneToOne: false;
            referencedRelation: "comments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_reporter_id_fkey";
            columns: ["reporter_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
        Insert: {
          id?: string;
          reporter_id: string;
          post_id?: string | null;
          comment_id?: string | null;
          profile_id?: string | null;
          reason: string;
          status?: Database["public"]["Enums"]["report_status"];
          created_at?: string;
        };
        Update: {
          id?: string;
          reporter_id?: string;
          post_id?: string | null;
          comment_id?: string | null;
          profile_id?: string | null;
          reason?: string;
          status?: Database["public"]["Enums"]["report_status"];
          created_at?: string;
        };
      };
      shelf_collections: {
        Row: { id: string; user_id: string; name: string; created_at: string };
        Relationships: [
          {
            foreignKeyName: "shelf_collections_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
        Insert: { id?: string; user_id: string; name: string; created_at?: string };
        Update: { id?: string; user_id?: string; name?: string; created_at?: string };
      };
      shelf_entries: {
        Row: {
          id: string;
          user_id: string;
          opportunity_id: string;
          edition_id: string | null;
          stage: Database["public"]["Enums"]["shelf_stage"];
          result: string | null;
          year: number | null;
          certificate_url: string | null;
          created_at: string;
          status: Database["public"]["Enums"]["shelf_status"];
        };
        Relationships: [
          {
            foreignKeyName: "shelf_entries_edition_id_opportunity_id_fkey";
            columns: ["edition_id", "opportunity_id"];
            isOneToOne: false;
            referencedRelation: "opportunity_editions";
            referencedColumns: ["id", "opportunity_id"];
          },
          {
            foreignKeyName: "shelf_entries_opportunity_id_fkey";
            columns: ["opportunity_id"];
            isOneToOne: false;
            referencedRelation: "opportunities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shelf_entries_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
        Insert: {
          id?: string;
          user_id: string;
          opportunity_id: string;
          edition_id?: string | null;
          stage?: Database["public"]["Enums"]["shelf_stage"];
          result?: string | null;
          year?: number | null;
          certificate_url?: string | null;
          created_at?: string;
          status: Database["public"]["Enums"]["shelf_status"];
        };
        Update: {
          id?: string;
          user_id?: string;
          opportunity_id?: string;
          edition_id?: string | null;
          stage?: Database["public"]["Enums"]["shelf_stage"];
          result?: string | null;
          year?: number | null;
          certificate_url?: string | null;
          created_at?: string;
          status?: Database["public"]["Enums"]["shelf_status"];
        };
      };
      suggestions: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          official_url: string;
          category: Database["public"]["Enums"]["category"];
          areas: Database["public"]["Enums"]["area"][];
          deadline: string | null;
          description: string;
          status: Database["public"]["Enums"]["suggestion_status"];
          created_at: string;
        };
        Relationships: [
          {
            foreignKeyName: "suggestions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          official_url: string;
          category: Database["public"]["Enums"]["category"];
          areas: Database["public"]["Enums"]["area"][];
          deadline?: string | null;
          description: string;
          status?: Database["public"]["Enums"]["suggestion_status"];
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          official_url?: string;
          category?: Database["public"]["Enums"]["category"];
          areas?: Database["public"]["Enums"]["area"][];
          deadline?: string | null;
          description?: string;
          status?: Database["public"]["Enums"]["suggestion_status"];
          created_at?: string;
        };
      };
      suspensions: {
        Row: { user_id: string; reason: string; created_by: string | null; created_at: string };
        Relationships: [
          {
            foreignKeyName: "suspensions_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "suspensions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
        Insert: {
          user_id: string;
          reason: string;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          reason?: string;
          created_by?: string | null;
          created_at?: string;
        };
      };
      user_roles: {
        Row: { user_id: string; role: Database["public"]["Enums"]["app_role"] };
        Relationships: [];
        Insert: { user_id: string; role: Database["public"]["Enums"]["app_role"] };
        Update: { user_id?: string; role?: Database["public"]["Enums"]["app_role"] };
      };
    };
    Views: {
      catalog_view: {
        Row: {
          id: string | null;
          slug: string | null;
          title: string | null;
          acronym: string | null;
          organizer: string | null;
          category: Database["public"]["Enums"]["category"] | null;
          summary: string | null;
          official_url: string | null;
          tags: string[] | null;
          created_at: string | null;
          areas: Database["public"]["Enums"]["area"][] | null;
          edition_id: string | null;
          edition_year: number | null;
          modality: Database["public"]["Enums"]["modality"] | null;
          scope: Database["public"]["Enums"]["scope"] | null;
          states: string[] | null;
          levels: Database["public"]["Enums"]["level_code"][] | null;
          fee_type: Database["public"]["Enums"]["fee_type"] | null;
          fee_amount: number | null;
          registration_opens_at: string | null;
          registration_deadline: string | null;
          exam_start: string | null;
          verified_at: string | null;
          status: Database["public"]["Enums"]["catalog_status"] | null;
          days_left: number | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      admin_import: { Args: { p: Json }; Returns: number };
      admin_list_users: {
        Args: { p_query?: string; p_page?: number };
        Returns: {
          id: string;
          username: string;
          display_name: string;
          age_range: Database["public"]["Enums"]["age_range"];
          created_at: string;
          role: string;
          suspended_reason: string;
          total_count: number;
        }[];
      };
      admin_set_moderator: { Args: { p_user: string; p_on: boolean }; Returns: undefined };
      admin_set_suspension: {
        Args: { p_user: string; p_on: boolean; p_reason: string };
        Returns: undefined;
      };
      admin_upsert_opportunity: { Args: { p: Json }; Returns: string };
      appeal_moderation: { Args: { log_id: string; message: string }; Returns: undefined };
      applause_counts: {
        Args: { p_entries: string[] };
        Returns: { entry_id: string; total: number }[];
      };
      can_participate: { Args: Record<PropertyKey, never>; Returns: boolean };
      delete_my_account: { Args: Record<PropertyKey, never>; Returns: undefined };
      has_age: { Args: Record<PropertyKey, never>; Returns: boolean };
      has_role: { Args: { wanted: Database["public"]["Enums"]["app_role"] }; Returns: boolean };
      keep_as_evidence: { Args: { p_kind: string; p_id: string }; Returns: boolean };
      moderate_content: {
        Args: {
          p_kind: string;
          p_id: string;
          p_action: Database["public"]["Enums"]["content_status"];
          p_reason: string;
          p_seen: string;
        };
        Returns: undefined;
      };
      my_profile: {
        Args: Record<PropertyKey, never>;
        Returns: Database["public"]["Tables"]["profiles"]["Row"];
      };
      post_reaction_counts: {
        Args: { p_posts: string[] };
        Returns: { post_id: string; total: number }[];
      };
      search_catalog: {
        Args: {
          p_query?: string;
          p_categories?: Database["public"]["Enums"]["category"][];
          p_areas?: Database["public"]["Enums"]["area"][];
          p_levels?: Database["public"]["Enums"]["level_code"][];
          p_states?: string[];
          p_modalities?: Database["public"]["Enums"]["modality"][];
          p_statuses?: Database["public"]["Enums"]["catalog_status"][];
          p_fees?: Database["public"]["Enums"]["fee_type"][];
          p_sort?: string;
          p_page?: number;
        };
        Returns: {
          item: Database["public"]["Views"]["catalog_view"]["Row"];
          total_count: number;
        }[];
      };
    };
    Enums: {
      age_range: "ate_12" | "de_13_a_15" | "16" | "17" | "18_mais";
      app_role: "admin" | "moderator" | "user";
      area: "Exatas" | "Humanas" | "Biológicas" | "Linguagens" | "Tecnologia" | "Multidisciplinar";
      catalog_status: "aberto" | "em_breve" | "a_confirmar" | "encerrado";
      category:
        | "Olimpíadas Científicas"
        | "Vestibulares"
        | "Escolas/Bolsas"
        | "Intercâmbio/Programas"
        | "Cursos/IC"
        | "Competições";
      content_status: "pendente" | "publicado" | "oculto";
      enrolled_by: "estudante" | "escola" | "ambos" | "a_confirmar";
      fee_type: "gratuita" | "paga" | "paga_com_isencao" | "a_confirmar";
      level_code:
        | "fundamental_1"
        | "fundamental_2"
        | "medio_1"
        | "medio_2"
        | "medio_3"
        | "tecnico"
        | "pre_vestibular"
        | "superior";
      modality: "online" | "presencial" | "hibrida" | "a_confirmar";
      post_type: "conquista" | "dica" | "pergunta";
      prize_kind:
        "medalha" | "bolsa" | "vaga" | "dinheiro" | "certificado" | "intercambio" | "outro";
      report_status: "aberta" | "resolvida" | "descartada";
      school_type: "publica" | "privada" | "qualquer" | "a_confirmar";
      scope: "nacional" | "regional" | "estadual" | "municipal" | "internacional";
      shelf_stage: "radar" | "andamento" | "conquistas";
      shelf_status:
        | "interesse"
        | "quero_participar"
        | "inscrito"
        | "em_preparacao"
        | "concluido"
        | "nao_participar";
      suggestion_status: "pendente" | "aprovada" | "rejeitada";
    };
    CompositeTypes: Record<never, never>;
  };
};
