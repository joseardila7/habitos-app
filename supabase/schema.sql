-- ============================================================
-- Esquema de Supabase para Hábitos App
-- Local-first con sincronización remota
-- ============================================================

-- Habilitar UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------
-- Tabla: profiles
-- Almacena configuración y preferencias del usuario
-- ------------------------------------------------------------
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- Tabla: habits
-- Almacena todos los hábitos del usuario
-- ------------------------------------------------------------
CREATE TABLE habits (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_habits_user_id ON habits(user_id);

-- ------------------------------------------------------------
-- Tabla: goals
-- Almacena metas/progreso del usuario
-- ------------------------------------------------------------
CREATE TABLE goals (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_goals_user_id ON goals(user_id);

-- ------------------------------------------------------------
-- Tabla: goal_achievements
-- IDs de logros de metas desbloqueados por el usuario
-- ------------------------------------------------------------
CREATE TABLE goal_achievements (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_id TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, achievement_id)
);

-- ------------------------------------------------------------
-- Tabla: achievements
-- Logros globales desbloqueados por el usuario
-- ------------------------------------------------------------
CREATE TABLE achievements (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  data JSONB NOT NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_achievements_user_id ON achievements(user_id);

-- ------------------------------------------------------------
-- Tabla: categories
-- Categorías personalizadas del usuario
-- ------------------------------------------------------------
CREATE TABLE categories (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_categories_user_id ON categories(user_id);

-- ------------------------------------------------------------
-- Tabla: activity_entries
-- Registro de actividad del usuario
-- ------------------------------------------------------------
CREATE TABLE activity_entries (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_activity_entries_user_id ON activity_entries(user_id);
CREATE INDEX idx_activity_entries_created ON activity_entries(created_at DESC);

-- ------------------------------------------------------------
-- Tabla: dashboard_config
-- Configuración del dashboard del usuario (una fila por user)
-- ------------------------------------------------------------
CREATE TABLE dashboard_config (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- Tabla: templates
-- Plantillas de hábitos personalizadas del usuario
-- ------------------------------------------------------------
CREATE TABLE templates (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_templates_user_id ON templates(user_id);

-- ------------------------------------------------------------
-- Tabla: template_favorites
-- IDs de plantillas favoritas del usuario
-- ------------------------------------------------------------
CREATE TABLE favorite_templates (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  template_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, template_id)
);

-- ------------------------------------------------------------
-- Tabla: settings
-- Configuración clave/valor del usuario (tema, versión de storage, etc.)
-- ------------------------------------------------------------
CREATE TABLE settings (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  key TEXT NOT NULL,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, key)
);

-- ------------------------------------------------------------
-- Tabla: reviews
-- Resúmenes semanales y mensuales generados
-- ------------------------------------------------------------
CREATE TABLE reviews (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_reviews_user_id ON reviews(user_id);

-- ------------------------------------------------------------
-- Tabla: challenges
-- Instancias de desafíos activos/completados del usuario
-- ------------------------------------------------------------
CREATE TABLE challenges (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_challenges_user_id ON challenges(user_id);

-- ============================================================
-- Row Level Security (RLS)
-- Cada usuario solo ve y modifica sus propios datos
-- ============================================================

-- profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- habits
ALTER TABLE habits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own habits"
  ON habits FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own habits"
  ON habits FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own habits"
  ON habits FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own habits"
  ON habits FOR DELETE USING (auth.uid() = user_id);

-- goals
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own goals"
  ON goals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own goals"
  ON goals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own goals"
  ON goals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own goals"
  ON goals FOR DELETE USING (auth.uid() = user_id);

-- goal_achievements
ALTER TABLE goal_achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own goal achievements"
  ON goal_achievements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own goal achievements"
  ON goal_achievements FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own goal achievements"
  ON goal_achievements FOR DELETE USING (auth.uid() = user_id);

-- achievements
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own achievements"
  ON achievements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own achievements"
  ON achievements FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own achievements"
  ON achievements FOR DELETE USING (auth.uid() = user_id);

-- categories
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own categories"
  ON categories FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own categories"
  ON categories FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own categories"
  ON categories FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own categories"
  ON categories FOR DELETE USING (auth.uid() = user_id);

-- activity_entries
ALTER TABLE activity_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own activity"
  ON activity_entries FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own activity"
  ON activity_entries FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own activity"
  ON activity_entries FOR DELETE USING (auth.uid() = user_id);

-- dashboard_config
ALTER TABLE dashboard_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own dashboard config"
  ON dashboard_config FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own dashboard config"
  ON dashboard_config FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own dashboard config"
  ON dashboard_config FOR UPDATE USING (auth.uid() = user_id);

-- templates
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own templates"
  ON templates FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own templates"
  ON templates FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own templates"
  ON templates FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own templates"
  ON templates FOR DELETE USING (auth.uid() = user_id);

-- favorite_templates
ALTER TABLE favorite_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own favorite templates"
  ON favorite_templates FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own favorite templates"
  ON favorite_templates FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own favorite templates"
  ON favorite_templates FOR DELETE USING (auth.uid() = user_id);

-- settings
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own settings"
  ON settings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own settings"
  ON settings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own settings"
  ON settings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own settings"
  ON settings FOR DELETE USING (auth.uid() = user_id);

-- reviews
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own reviews"
  ON reviews FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own reviews"
  ON reviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own reviews"
  ON reviews FOR DELETE USING (auth.uid() = user_id);

-- challenges
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own challenges"
  ON challenges FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own challenges"
  ON challenges FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own challenges"
  ON challenges FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own challenges"
  ON challenges FOR DELETE USING (auth.uid() = user_id);

-- ============================================================
-- Triggers para actualizar updated_at automáticamente
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_habits_updated_at
  BEFORE UPDATE ON habits FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_goals_updated_at
  BEFORE UPDATE ON goals FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_categories_updated_at
  BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_templates_updated_at
  BEFORE UPDATE ON templates FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_challenges_updated_at
  BEFORE UPDATE ON challenges FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_dashboard_config_updated_at
  BEFORE UPDATE ON dashboard_config FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_settings_updated_at
  BEFORE UPDATE ON settings FOR EACH ROW EXECUTE FUNCTION update_updated_at();
