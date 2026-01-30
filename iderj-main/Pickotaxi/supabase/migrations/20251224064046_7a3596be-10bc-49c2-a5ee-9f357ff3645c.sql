-- Create enum for payment methods
CREATE TYPE public.payment_method AS ENUM ('cash', 'online');

-- Create enum for payment status
CREATE TYPE public.payment_status AS ENUM ('pending', 'collected');

-- Create enum for trip status
CREATE TYPE public.trip_status AS ENUM ('booked', 'ongoing', 'completed', 'cancelled');

-- Create profiles table for driver info
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT DEFAULT '',
  vehicle_type TEXT DEFAULT '',
  vehicle_number TEXT DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Create fare_settings table
CREATE TABLE public.fare_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  base_fare DECIMAL(10,2) DEFAULT 0,
  per_km_charge DECIMAL(10,2) DEFAULT 12,
  extra_km_threshold DECIMAL(10,2) DEFAULT 0,
  extra_km_charge DECIMAL(10,2) DEFAULT 0,
  waiting_charge_per_min DECIMAL(10,2) DEFAULT 2,
  night_charge_enabled BOOLEAN DEFAULT false,
  night_charge_multiplier DECIMAL(3,2) DEFAULT 1.5,
  night_start_hour INTEGER DEFAULT 22,
  night_end_hour INTEGER DEFAULT 5,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS on fare_settings
ALTER TABLE public.fare_settings ENABLE ROW LEVEL SECURITY;

-- Fare settings policies
CREATE POLICY "Users can view own fare settings" ON public.fare_settings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own fare settings" ON public.fare_settings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own fare settings" ON public.fare_settings
  FOR UPDATE USING (auth.uid() = user_id);

-- Create trips table
CREATE TABLE public.trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  customer_name TEXT NOT NULL,
  pickup_location TEXT NOT NULL,
  drop_location TEXT NOT NULL,
  booking_notes TEXT DEFAULT '',
  status trip_status NOT NULL DEFAULT 'booked',
  start_time TIMESTAMP WITH TIME ZONE,
  end_time TIMESTAMP WITH TIME ZONE,
  start_odo INTEGER,
  end_odo INTEGER,
  total_km DECIMAL(10,2),
  waiting_minutes INTEGER DEFAULT 0,
  base_fare DECIMAL(10,2) DEFAULT 0,
  km_fare DECIMAL(10,2) DEFAULT 0,
  extra_km_fare DECIMAL(10,2) DEFAULT 0,
  waiting_fare DECIMAL(10,2) DEFAULT 0,
  night_fare DECIMAL(10,2) DEFAULT 0,
  total_fare DECIMAL(10,2) DEFAULT 0,
  payment_method payment_method,
  payment_status payment_status DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on trips
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;

-- Trips policies
CREATE POLICY "Users can view own trips" ON public.trips
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own trips" ON public.trips
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own trips" ON public.trips
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own trips" ON public.trips
  FOR DELETE USING (auth.uid() = user_id);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_fare_settings_updated_at
  BEFORE UPDATE ON public.fare_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_trips_updated_at
  BEFORE UPDATE ON public.trips
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.email));
  
  INSERT INTO public.fare_settings (user_id)
  VALUES (NEW.id);
  
  RETURN NEW;
END;
$$;

-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();