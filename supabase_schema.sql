-- ====================================================================
-- COOPERATIVE GIG SERVICES PLATFORM FOR HOUSEHOLD & COMMUNITY SERVICES
-- Smart India Hackathon (SIH) Prototype - Supabase PostgreSQL Schema
-- ====================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUMS
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('CUSTOMER', 'WORKER', 'ADMIN');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE booking_status AS ENUM (
        'REQUESTED',
        'MATCHED',
        'ACCEPTED',
        'IN_PROGRESS',
        'COMPLETED',
        'CANCELLED',
        'DECLINED'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE booking_priority AS ENUM ('NORMAL', 'EMERGENCY');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE backup_status AS ENUM ('STANDBY', 'ASSIGNED', 'ACCEPTED', 'EXPIRED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE split_status AS ENUM ('PENDING', 'PARTIAL', 'SETTLED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. PROFILES TABLE (Linked with Supabase Auth or Standalone)
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    role user_role NOT NULL DEFAULT 'CUSTOMER',
    address TEXT,
    neighborhood VARCHAR(100) DEFAULT 'Pimpri',
    latitude DECIMAL(10, 7) NOT NULL DEFAULT 18.6279,
    longitude DECIMAL(10, 7) NOT NULL DEFAULT 73.8010,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. WORKERS TABLE (Worker profile extension)
CREATE TABLE IF NOT EXISTS workers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    skills TEXT[] NOT NULL DEFAULT '{}',
    experience_years INTEGER NOT NULL DEFAULT 3,
    rating DECIMAL(3, 2) NOT NULL DEFAULT 4.80,
    total_ratings_count INTEGER NOT NULL DEFAULT 15,
    hourly_rate DECIMAL(10, 2) NOT NULL DEFAULT 450.00,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    is_verified BOOLEAN NOT NULL DEFAULT TRUE,
    current_workload INTEGER NOT NULL DEFAULT 2, -- active jobs assigned today
    total_completed_jobs INTEGER NOT NULL DEFAULT 42,
    cooperative_score DECIMAL(5, 2) NOT NULL DEFAULT 94.00, -- dynamic fairness & reliability score
    emergency_eligible BOOLEAN NOT NULL DEFAULT TRUE,
    latitude DECIMAL(10, 7) NOT NULL DEFAULT 18.6295,
    longitude DECIMAL(10, 7) NOT NULL DEFAULT 73.8115,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. SERVICES CATALOG
CREATE TABLE IF NOT EXISTS services (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    base_price DECIMAL(10, 2) NOT NULL,
    estimated_duration_min INTEGER NOT NULL DEFAULT 60,
    icon_name VARCHAR(50) DEFAULT 'Wrench',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. BOOKINGS TABLE
CREATE TABLE IF NOT EXISTS bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    worker_id UUID REFERENCES workers(id) ON DELETE SET NULL,
    service_id UUID NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
    problem_description TEXT NOT NULL,
    location_address TEXT NOT NULL,
    neighborhood VARCHAR(100) NOT NULL DEFAULT 'Pimpri',
    latitude DECIMAL(10, 7) NOT NULL,
    longitude DECIMAL(10, 7) NOT NULL,
    booking_date DATE NOT NULL DEFAULT CURRENT_DATE,
    booking_time TIME NOT NULL DEFAULT CURRENT_TIME,
    priority booking_priority NOT NULL DEFAULT 'NORMAL',
    status booking_status NOT NULL DEFAULT 'REQUESTED',
    estimated_price DECIMAL(10, 2) NOT NULL,
    final_price DECIMAL(10, 2),
    matching_score DECIMAL(5, 2),
    cancellation_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. BACKUP WORKER ASSIGNMENTS (Failover mechanism)
CREATE TABLE IF NOT EXISTS backup_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    primary_worker_id UUID NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
    backup_worker_id UUID NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
    status backup_status NOT NULL DEFAULT 'STANDBY',
    reassigned_at TIMESTAMPTZ,
    reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. SERVICE PROOFS (Before/After Work Verification)
CREATE TABLE IF NOT EXISTS service_proofs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    before_image_url TEXT NOT NULL,
    after_image_url TEXT NOT NULL,
    materials_used TEXT,
    worker_notes TEXT,
    customer_signed_off BOOLEAN NOT NULL DEFAULT FALSE,
    geostamp_lat DECIMAL(10, 7),
    geostamp_lon DECIMAL(10, 7),
    uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. RATINGS & REVIEWS
CREATE TABLE IF NOT EXISTS ratings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    worker_id UUID NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    cooperative_tag VARCHAR(50) DEFAULT 'Fair & Punctual',
    review_comment TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. PREVENTIVE MAINTENANCE REMINDERS
CREATE TABLE IF NOT EXISTS maintenance_reminders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    interval_months INTEGER NOT NULL DEFAULT 3,
    last_serviced_date DATE NOT NULL,
    next_due_date DATE NOT NULL,
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    alert_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. COOPERATIVE BILL SPLITTING
CREATE TABLE IF NOT EXISTS bill_splits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    initiated_by UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    total_amount DECIMAL(10, 2) NOT NULL,
    split_count INTEGER NOT NULL DEFAULT 2,
    status split_status NOT NULL DEFAULT 'PENDING',
    split_details JSONB NOT NULL DEFAULT '[]', -- Array of { name, share, status, upi_ref }
    upi_payment_link TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================================================
-- TRIGGERS & BUSINESS LOGIC
-- ====================================================================

-- Trigger: Automatically update worker average rating & count upon new review
CREATE OR REPLACE FUNCTION recalculate_worker_rating()
RETURNS TRIGGER AS $$
DECLARE
    avg_r DECIMAL(3, 2);
    cnt INTEGER;
BEGIN
    SELECT AVG(rating), COUNT(id)
    INTO avg_r, cnt
    FROM ratings
    WHERE worker_id = NEW.worker_id;

    UPDATE workers
    SET rating = COALESCE(avg_r, 5.0),
        total_ratings_count = cnt,
        total_completed_jobs = total_completed_jobs + 1,
        current_workload = GREATEST(0, current_workload - 1)
    WHERE id = NEW.worker_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_recalculate_rating ON ratings;
CREATE TRIGGER trigger_recalculate_rating
AFTER INSERT ON ratings
FOR EACH ROW
EXECUTE FUNCTION recalculate_worker_rating();

-- ====================================================================
-- SEED DATA (Demo Persona for SIH Presentation)
-- ====================================================================

-- 1. Profiles
INSERT INTO profiles (id, name, email, phone, role, address, neighborhood, latitude, longitude)
VALUES
    ('c1111111-1111-1111-1111-111111111111', 'Krishna Patel', 'krishna@sih.gov.in', '+91 98230 11223', 'CUSTOMER', 'Flat 402, Green Meadows, Pimpri Colony', 'Pimpri', 18.6279, 73.8010),
    ('w1111111-1111-1111-1111-111111111111', 'Rahul Kumar', 'rahul.worker@coop.org', '+91 98765 43210', 'WORKER', 'Sector 24, Pradhikaran, Nigdi', 'Pimpri', 18.6295, 73.8115),
    ('w2222222-2222-2222-2222-222222222222', 'Amit Sharma', 'amit.worker@coop.org', '+91 98765 43211', 'WORKER', 'Phase 1, Hinjewadi IT Park Road', 'Hinjewadi', 18.5912, 73.7389),
    ('w3333333-3333-3333-3333-333333333333', 'Sameer Joshi', 'sameer.worker@coop.org', '+91 98765 43212', 'WORKER', 'Baner Road near High Street', 'Baner', 18.5590, 73.7868),
    ('a1111111-1111-1111-1111-111111111111', 'Cooperative Admin', 'admin@coopgig.gov.in', '+91 99999 88888', 'ADMIN', 'Pimpri Chinchwad Municipal Corp Complex', 'Pimpri', 18.6280, 73.8050)
ON CONFLICT (id) DO NOTHING;

-- 2. Workers
INSERT INTO workers (id, profile_id, skills, experience_years, rating, total_ratings_count, hourly_rate, is_available, is_verified, current_workload, total_completed_jobs, cooperative_score, emergency_eligible, latitude, longitude)
VALUES
    ('w1111111-1111-1111-1111-111111111111', 'w1111111-1111-1111-1111-111111111111', ARRAY['Electrical', 'Appliance Repair', 'Wiring'], 6, 4.85, 48, 450.00, TRUE, TRUE, 2, 48, 94.00, TRUE, 18.6295, 73.8115),
    ('w2222222-2222-2222-2222-222222222222', 'w2222222-2222-2222-2222-222222222222', ARRAY['Electrical', 'Plumbing'], 4, 4.65, 32, 400.00, TRUE, TRUE, 1, 32, 82.00, TRUE, 18.5912, 73.7389),
    ('w3333333-3333-3333-3333-333333333333', 'w3333333-3333-3333-3333-333333333333', ARRAY['Electrical', 'Gardening'], 3, 4.50, 19, 380.00, TRUE, TRUE, 4, 19, 75.00, FALSE, 18.5590, 73.7868)
ON CONFLICT (id) DO NOTHING;

-- 3. Services
INSERT INTO services (id, name, category, description, base_price, estimated_duration_min, icon_name)
VALUES
    ('s1111111-1111-1111-1111-111111111111', 'Electrical Repair', 'Electrical', 'Short circuits, faulty switchboards, power outlet repairs and MCB trip diagnosis', 450.00, 45, 'Zap'),
    ('s2222222-2222-2222-2222-222222222222', 'Plumbing Service', 'Plumbing', 'Pipe leaks, tap fixtures, drain unblocking, sink repair and flush tank installation', 400.00, 60, 'Wrench'),
    ('s3333333-3333-3333-3333-333333333333', 'Deep Home Cleaning', 'Cleaning', 'Kitchen degreasing, bathroom sanitation, floor scrubbing and sofa vacuuming', 799.00, 120, 'Sparkles'),
    ('s4444444-4444-4444-4444-444444444444', 'AC Servicing & Gas Check', 'Appliance Repair', 'Filter deep wash, condenser coil cleaning, pressure check and cooling tune-up', 650.00, 60, 'Wind'),
    ('s5555555-5555-5555-5555-555555555555', 'Community Gardening', 'Gardening', 'Lawn mowing, hedge trimming, organic fertilizing and soil pest control', 499.00, 90, 'Sprout'),
    ('s6666666-6666-6666-6666-666666666666', 'Home Chef & Cooking', 'Cooking', 'Fresh home meals preparation for families and housing gatherings', 550.00, 90, 'Utensils')
ON CONFLICT (id) DO NOTHING;

-- 4. Sample Maintenance Reminders
INSERT INTO maintenance_reminders (customer_id, service_id, title, interval_months, last_serviced_date, next_due_date, alert_notes)
VALUES
    ('c1111111-1111-1111-1111-111111111111', 's4444444-4444-4444-4444-444444444444', 'Quarterly AC Coil & Filter Cleaning', 3, '2026-06-10', '2026-09-10', 'High summer cooling efficiency checkup recommended in 7 days'),
    ('c1111111-1111-1111-1111-111111111111', 's2222222-2222-2222-2222-222222222222', 'RO Water Purifier Membrane & Sediment Check', 6, '2026-03-20', '2026-09-20', 'Routine membrane flush and water TDS balancing');
