-- 1. Create Profiles (Users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('parent', 'driver', 'admin')),
  phone_number TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Create Vehicles
CREATE TABLE vehicles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  license_plate TEXT UNIQUE NOT NULL,
  capacity INT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create Learners
CREATE TABLE learners (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  parent_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  nfc_tag_id TEXT UNIQUE, -- For the NFC check-in feature
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Create Trips
CREATE TABLE trips (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  driver_id UUID REFERENCES profiles(id),
  vehicle_id UUID REFERENCES vehicles(id),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'completed', 'cancelled')),
  start_time TIMESTAMP WITH TIME ZONE,
  end_time TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Create Event Logs (NFC/QR Check-ins & Emergencies)
CREATE TABLE event_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  trip_id UUID REFERENCES trips(id) ON DELETE CASCADE,
  learner_id UUID REFERENCES learners(id),
  event_type TEXT NOT NULL CHECK (event_type IN ('boarded', 'dropped_off', 'route_deviation', 'emergency')),
  latitude DECIMAL NOT NULL,
  longitude DECIMAL NOT NULL,
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Create Telemetry Logs (Driver Behaviour)
CREATE TABLE telemetry_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  trip_id UUID REFERENCES trips(id) ON DELETE CASCADE,
  speed DECIMAL NOT NULL,
  harsh_braking BOOLEAN DEFAULT false,
  harsh_acceleration BOOLEAN DEFAULT false,
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Create Trip Manifest (The Missing Link)
CREATE TABLE trip_learners (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  trip_id UUID REFERENCES trips(id) ON DELETE CASCADE,
  learner_id UUID REFERENCES learners(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'Pending Pickup' CHECK (status IN ('Pending Pickup', 'Boarded', 'Dropped Off', 'Absent')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(trip_id, learner_id)
);