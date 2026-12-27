/**
 * Supabase database types, matching supabase/migrations.
 *
 * Hand-written in the same shape as `supabase gen types`. Once the project is
 * linked, regenerate (and overwrite this file) with:
 *   npx supabase gen types typescript --linked > src/types/database.ts
 * then re-add the helper exports at the bottom if needed (see src/types/index.ts).
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "13";
  };
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          phone: string | null;
          university: string | null;
          degree_programme: string | null;
          role: Database["public"]["Enums"]["user_role"];
          /** Assigned automatically, never changes. Part of payment references. */
          student_number: number;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          phone?: string | null;
          university?: string | null;
          degree_programme?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          phone?: string | null;
          university?: string | null;
          degree_programme?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
          created_at?: string;
        };
        Relationships: [];
      };
      courses: {
        Row: {
          id: string;
          title: string;
          slug: string;
          /** e.g. "DSA": uppercase, 2–8 chars, unique. Used in payment references. */
          short_code: string;
          description: string | null;
          university: string;
          year: number;
          semester: number;
          price_lkr: number;
          thumbnail_url: string | null;
          is_published: boolean;
          created_at: string;
          /** Official module code, e.g. "SCS1301" (unique per university). */
          code: string | null;
          credits: number | null;
          /** Short label drawn on the course card, e.g. "C", "∧∨". */
          symbol: string | null;
          /** Card header colour, "#RRGGBB". */
          tint: string | null;
          /** Shown in "Featured courses" on the home page when published. */
          is_featured: boolean;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          short_code: string;
          description?: string | null;
          university: string;
          year: number;
          semester: number;
          price_lkr?: number;
          thumbnail_url?: string | null;
          is_published?: boolean;
          created_at?: string;
          code?: string | null;
          credits?: number | null;
          symbol?: string | null;
          tint?: string | null;
          is_featured?: boolean;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          short_code?: string;
          description?: string | null;
          university?: string;
          year?: number;
          semester?: number;
          price_lkr?: number;
          thumbnail_url?: string | null;
          is_published?: boolean;
          created_at?: string;
          code?: string | null;
          credits?: number | null;
          symbol?: string | null;
          tint?: string | null;
          is_featured?: boolean;
        };
        Relationships: [];
      };
      sections: {
        Row: {
          id: string;
          course_id: string;
          title: string;
          position: number;
        };
        Insert: {
          id?: string;
          course_id: string;
          title: string;
          position?: number;
        };
        Update: {
          id?: string;
          course_id?: string;
          title?: string;
          position?: number;
        };
        Relationships: [
          {
            foreignKeyName: "sections_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
      lessons: {
        Row: {
          id: string;
          section_id: string;
          title: string;
          type: Database["public"]["Enums"]["lesson_type"];
          bunny_video_id: string | null;
          file_path: string | null;
          live_url: string | null;
          live_at: string | null;
          position: number;
          is_free_preview: boolean;
        };
        Insert: {
          id?: string;
          section_id: string;
          title: string;
          type: Database["public"]["Enums"]["lesson_type"];
          bunny_video_id?: string | null;
          file_path?: string | null;
          live_url?: string | null;
          live_at?: string | null;
          position?: number;
          is_free_preview?: boolean;
        };
        Update: {
          id?: string;
          section_id?: string;
          title?: string;
          type?: Database["public"]["Enums"]["lesson_type"];
          bunny_video_id?: string | null;
          file_path?: string | null;
          live_url?: string | null;
          live_at?: string | null;
          position?: number;
          is_free_preview?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "lessons_section_id_fkey";
            columns: ["section_id"];
            isOneToOne: false;
            referencedRelation: "sections";
            referencedColumns: ["id"];
          },
        ];
      };
      enrollments: {
        Row: {
          id: string;
          user_id: string;
          course_id: string;
          status: Database["public"]["Enums"]["enrollment_status"];
          expires_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          course_id: string;
          status?: Database["public"]["Enums"]["enrollment_status"];
          expires_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          course_id?: string;
          status?: Database["public"]["Enums"]["enrollment_status"];
          expires_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "enrollments_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "enrollments_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
      payments: {
        Row: {
          id: string;
          user_id: string;
          course_id: string;
          amount_lkr: number;
          method: Database["public"]["Enums"]["payment_method"];
          slip_path: string | null;
          status: Database["public"]["Enums"]["payment_status"];
          admin_note: string | null;
          /** Course short code + student number, set by the database. */
          reference_code: string;
          deposit_date: string | null;
          deposited_amount_lkr: number | null;
          deposit_method: Database["public"]["Enums"]["deposit_method"] | null;
          student_note: string | null;
          submitted_at: string | null;
          reject_reason: string | null;
          reviewed_by: string | null;
          reviewed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          course_id: string;
          /** Overwritten with the course price for student inserts. */
          amount_lkr: number;
          method: Database["public"]["Enums"]["payment_method"];
          slip_path?: string | null;
          status?: Database["public"]["Enums"]["payment_status"];
          admin_note?: string | null;
          /** Always derived by the database on insert. */
          reference_code?: string;
          deposit_date?: string | null;
          deposited_amount_lkr?: number | null;
          deposit_method?: Database["public"]["Enums"]["deposit_method"] | null;
          student_note?: string | null;
          submitted_at?: string | null;
          reject_reason?: string | null;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          course_id?: string;
          amount_lkr?: number;
          method?: Database["public"]["Enums"]["payment_method"];
          slip_path?: string | null;
          status?: Database["public"]["Enums"]["payment_status"];
          admin_note?: string | null;
          /** Always derived by the database on insert. */
          reference_code?: string;
          deposit_date?: string | null;
          deposited_amount_lkr?: number | null;
          deposit_method?: Database["public"]["Enums"]["deposit_method"] | null;
          student_note?: string | null;
          submitted_at?: string | null;
          reject_reason?: string | null;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "payments_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payments_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payments_reviewed_by_fkey";
            columns: ["reviewed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      lesson_progress: {
        Row: {
          user_id: string;
          lesson_id: string;
          completed_at: string;
        };
        Insert: {
          user_id: string;
          lesson_id: string;
          /** Set by the database (students have no insert grant on it). */
          completed_at?: never;
        };
        Update: {
          [_ in never]: never;
        };
        Relationships: [
          {
            foreignKeyName: "lesson_progress_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
        ];
      };
      announcements: {
        Row: {
          id: string;
          course_id: string | null;
          title: string;
          message: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          course_id?: string | null;
          title: string;
          message: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          course_id?: string | null;
          title?: string;
          message?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "announcements_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
      /** Signed-in sessions (device limit). Written only by register_session(). */
      site_settings: {
        Row: {
          key: string;
          value: Json;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          key: string;
          value: Json;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          key?: string;
          value?: Json;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      leads: {
        Row: {
          id: string;
          name: string;
          phone: string;
          email: string | null;
          university: string;
          resource: string;
          consent: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          phone: string;
          email?: string | null;
          university: string;
          resource: string;
          consent: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          phone?: string;
          email?: string | null;
          university?: string;
          resource?: string;
          consent?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      user_sessions: {
        Row: {
          session_id: string;
          user_id: string;
          user_agent: string | null;
          ip: string | null;
          created_at: string;
          last_seen_at: string;
          revoked_at: string | null;
          revoked_reason: "device_limit" | "ended" | null;
        };
        Insert: {
          [_ in never]: never;
        };
        Update: {
          [_ in never]: never;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      register_session: {
        Args: { p_user_agent?: string; p_ip?: string };
        Returns: boolean;
      };
      session_is_active: {
        Args: never;
        Returns: boolean;
      };
      /** Service role only. */
      check_rate_limit: {
        Args: { p_key: string; p_limit: number; p_window_seconds: number };
        Returns: boolean;
      };
      is_admin: {
        Args: never;
        Returns: boolean;
      };
      is_enrolled: {
        Args: { p_course_id: string };
        Returns: boolean;
      };
      is_end_user_request: {
        Args: never;
        Returns: boolean;
      };
      reorder_sections: {
        Args: { p_course_id: string; p_section_ids: string[] };
        Returns: undefined;
      };
      reorder_lessons: {
        Args: { p_section_id: string; p_lesson_ids: string[] };
        Returns: undefined;
      };
      lesson_course_id: {
        Args: { p_lesson_id: string };
        Returns: string | null;
      };
      /** Approves a pending payment; returns the enrollment expiry. */
      approve_payment: {
        Args: { p_payment_id: string };
        Returns: string;
      };
      reject_payment: {
        Args: { p_payment_id: string; p_reason: string };
        Returns: undefined;
      };
      can_read_lesson_file: {
        Args: { p_object_name: string };
        Returns: boolean;
      };
      /** Public parts of future live lessons on published courses (no links). */
      get_upcoming_live_classes: {
        Args: { p_limit?: number };
        Returns: {
          lesson_id: string;
          lesson_title: string;
          live_at: string;
          course_title: string;
          course_code: string | null;
          course_slug: string;
          university: string;
        }[];
      };
      get_course_outline: {
        Args: { p_course_id: string };
        Returns: {
          section_id: string;
          section_title: string;
          section_position: number;
          lesson_id: string | null;
          lesson_title: string | null;
          lesson_type: Database["public"]["Enums"]["lesson_type"] | null;
          live_at: string | null;
          lesson_position: number | null;
          is_free_preview: boolean | null;
        }[];
      };
    };
    Enums: {
      user_role: "student" | "admin";
      lesson_type: "video" | "pdf" | "live";
      enrollment_status: "pending" | "active" | "expired";
      payment_method: "bank_transfer" | "payhere";
      payment_status: "pending" | "approved" | "rejected";
      deposit_method: "cash_deposit" | "online_transfer" | "cdm";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
