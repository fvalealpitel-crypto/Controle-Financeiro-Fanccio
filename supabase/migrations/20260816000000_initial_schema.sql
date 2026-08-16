-- ==============================================================================
-- LUMINA FINANCIAL - SUPABASE INITIAL DATABASE MIGRATION
-- Migration: 20260816000000_initial_schema.sql
-- Description: Creates full schema for user profiles, transactions, assets, 
--              financial goals, pricing products, and notifications with RLS.
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USER PROFILES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    phone TEXT DEFAULT '',
    role TEXT DEFAULT 'Investidor Principal',
    avatar_url TEXT DEFAULT '',
    investor_profile TEXT DEFAULT 'moderate' CHECK (investor_profile IN ('conservative', 'moderate', 'aggressive')),
    monthly_income NUMERIC(15, 2) DEFAULT 0.00,
    monthly_savings_target NUMERIC(15, 2) DEFAULT 0.00,
    target_net_worth NUMERIC(15, 2) DEFAULT 0.00,
    currency TEXT DEFAULT 'BRL',
    hide_values_by_default BOOLEAN DEFAULT false,
    two_factor_enabled BOOLEAN DEFAULT true,
    notifications_enabled BOOLEAN DEFAULT true,
    theme TEXT DEFAULT 'light' CHECK (theme IN ('light', 'dark')),
    bio TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TRANSACTIONS TABLE (CASHFLOW)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
    amount NUMERIC(15, 2) NOT NULL,
    payment_method TEXT DEFAULT 'PIX',
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'processing', 'pending')),
    icon_type TEXT DEFAULT 'other',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. ASSETS TABLE (PORTFOLIO & EQUITY)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    ticker TEXT,
    type TEXT NOT NULL CHECK (type IN ('fixed', 'stocks', 'fiis', 'crypto')),
    type_name TEXT NOT NULL,
    portfolio_percentage NUMERIC(5, 2) DEFAULT 0.00,
    value NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    change_percentage NUMERIC(6, 2) DEFAULT 0.00,
    icon_type TEXT DEFAULT 'bank',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. FINANCIAL GOALS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.financial_goals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    current_amount NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    target_amount NUMERIC(15, 2) NOT NULL,
    deadline DATE,
    category TEXT NOT NULL DEFAULT 'Geral',
    color TEXT DEFAULT '#10b981',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. PRICING PRODUCTS TABLE (CALCULATOR)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.pricing_products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    unit_cost NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    tax_percent NUMERIC(5, 2) DEFAULT 0.00,
    fixed_cost_percent NUMERIC(5, 2) DEFAULT 0.00,
    margin_percent NUMERIC(5, 2) DEFAULT 0.00,
    suggested_price NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    markup NUMERIC(6, 3) DEFAULT 1.000,
    break_even_units INTEGER DEFAULT 1,
    date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. APP NOTIFICATIONS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    time TEXT DEFAULT 'Agora',
    read BOOLEAN DEFAULT false,
    type TEXT DEFAULT 'info' CHECK (type IN ('success', 'alert', 'info')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- INDEXES FOR PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON public.user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user_id_date ON public.transactions(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_assets_user_id ON public.assets(user_id);
CREATE INDEX IF NOT EXISTS idx_goals_user_id ON public.financial_goals(user_id);
CREATE INDEX IF NOT EXISTS idx_pricing_user_id ON public.pricing_products(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.app_notifications(user_id);

-- ==============================================================================
-- AUTOMATIC updated_at TRIGGER FUNCTION
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_updated_at_user_profiles ON public.user_profiles;
CREATE TRIGGER set_updated_at_user_profiles
    BEFORE UPDATE ON public.user_profiles
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_transactions ON public.transactions;
CREATE TRIGGER set_updated_at_transactions
    BEFORE UPDATE ON public.transactions
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_assets ON public.assets;
CREATE TRIGGER set_updated_at_assets
    BEFORE UPDATE ON public.assets
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_financial_goals ON public.financial_goals;
CREATE TRIGGER set_updated_at_financial_goals
    BEFORE UPDATE ON public.financial_goals
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_pricing_products ON public.pricing_products;
CREATE TRIGGER set_updated_at_pricing_products
    BEFORE UPDATE ON public.pricing_products
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricing_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_notifications ENABLE ROW LEVEL SECURITY;

-- 1. user_profiles policies
CREATE POLICY "Users can view their own profile"
    ON public.user_profiles FOR SELECT
    USING (auth.uid() = user_id OR auth.uid() IS NULL);

CREATE POLICY "Users can insert their own profile"
    ON public.user_profiles FOR INSERT
    WITH CHECK (auth.uid() = user_id OR auth.uid() IS NULL);

CREATE POLICY "Users can update their own profile"
    ON public.user_profiles FOR UPDATE
    USING (auth.uid() = user_id OR auth.uid() IS NULL);

-- 2. transactions policies
CREATE POLICY "Users can view their own transactions"
    ON public.transactions FOR SELECT
    USING (auth.uid() = user_id OR auth.uid() IS NULL);

CREATE POLICY "Users can insert their own transactions"
    ON public.transactions FOR INSERT
    WITH CHECK (auth.uid() = user_id OR auth.uid() IS NULL);

CREATE POLICY "Users can update their own transactions"
    ON public.transactions FOR UPDATE
    USING (auth.uid() = user_id OR auth.uid() IS NULL);

CREATE POLICY "Users can delete their own transactions"
    ON public.transactions FOR DELETE
    USING (auth.uid() = user_id OR auth.uid() IS NULL);

-- 3. assets policies
CREATE POLICY "Users can view their own assets"
    ON public.assets FOR SELECT
    USING (auth.uid() = user_id OR auth.uid() IS NULL);

CREATE POLICY "Users can insert their own assets"
    ON public.assets FOR INSERT
    WITH CHECK (auth.uid() = user_id OR auth.uid() IS NULL);

CREATE POLICY "Users can update their own assets"
    ON public.assets FOR UPDATE
    USING (auth.uid() = user_id OR auth.uid() IS NULL);

CREATE POLICY "Users can delete their own assets"
    ON public.assets FOR DELETE
    USING (auth.uid() = user_id OR auth.uid() IS NULL);

-- 4. financial_goals policies
CREATE POLICY "Users can view their own goals"
    ON public.financial_goals FOR SELECT
    USING (auth.uid() = user_id OR auth.uid() IS NULL);

CREATE POLICY "Users can insert their own goals"
    ON public.financial_goals FOR INSERT
    WITH CHECK (auth.uid() = user_id OR auth.uid() IS NULL);

CREATE POLICY "Users can update their own goals"
    ON public.financial_goals FOR UPDATE
    USING (auth.uid() = user_id OR auth.uid() IS NULL);

CREATE POLICY "Users can delete their own goals"
    ON public.financial_goals FOR DELETE
    USING (auth.uid() = user_id OR auth.uid() IS NULL);

-- 5. pricing_products policies
CREATE POLICY "Users can view their own pricing products"
    ON public.pricing_products FOR SELECT
    USING (auth.uid() = user_id OR auth.uid() IS NULL);

CREATE POLICY "Users can insert their own pricing products"
    ON public.pricing_products FOR INSERT
    WITH CHECK (auth.uid() = user_id OR auth.uid() IS NULL);

CREATE POLICY "Users can update their own pricing products"
    ON public.pricing_products FOR UPDATE
    USING (auth.uid() = user_id OR auth.uid() IS NULL);

CREATE POLICY "Users can delete their own pricing products"
    ON public.pricing_products FOR DELETE
    USING (auth.uid() = user_id OR auth.uid() IS NULL);

-- 6. app_notifications policies
CREATE POLICY "Users can view their own notifications"
    ON public.app_notifications FOR SELECT
    USING (auth.uid() = user_id OR auth.uid() IS NULL);

CREATE POLICY "Users can insert their own notifications"
    ON public.app_notifications FOR INSERT
    WITH CHECK (auth.uid() = user_id OR auth.uid() IS NULL);

CREATE POLICY "Users can update their own notifications"
    ON public.app_notifications FOR UPDATE
    USING (auth.uid() = user_id OR auth.uid() IS NULL);

CREATE POLICY "Users can delete their own notifications"
    ON public.app_notifications FOR DELETE
    USING (auth.uid() = user_id OR auth.uid() IS NULL);
