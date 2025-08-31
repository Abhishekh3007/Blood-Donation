-- Enable PostGIS extension for geospatial queries
create extension if not exists postgis;

-- Update the locations table to use geography type (if it exists)
-- First, let's check if we need to migrate data
do $$
begin
  -- If the locations table exists with separate lat/lng columns, we'll create a new structure
  if exists (select 1 from information_schema.tables where table_name = 'locations') then
    -- Rename existing table
    alter table locations rename to locations_old;

    -- Create new table with geography type
    create table locations (
      id uuid default gen_random_uuid() primary key,
      user_id uuid references auth.users not null,
      location geography(Point, 4326) not null,
      created_at timestamp with time zone default timezone('utc'::text, now()) not null,
      updated_at timestamp with time zone default timezone('utc'::text, now()) not null
    );

    -- Migrate data from old table
    insert into locations (user_id, location, created_at, updated_at)
    select user_id, ST_MakePoint(longitude, latitude)::geography, created_at, updated_at
    from locations_old;

    -- Drop old table
    drop table locations_old;
  else
    -- Create new table with geography type
    create table if not exists locations (
      id uuid default gen_random_uuid() primary key,
      user_id uuid references auth.users not null,
      location geography(Point, 4326) not null,
      created_at timestamp with time zone default timezone('utc'::text, now()) not null,
      updated_at timestamp with time zone default timezone('utc'::text, now()) not null
    );
  end if;
end
$$;

-- Add RLS to locations table
alter table locations enable row level security;

-- Drop existing policies if they exist
drop policy if exists "Users can view their own locations." on locations;
drop policy if exists "Users can insert their own locations." on locations;
drop policy if exists "Users can update their own locations." on locations;

-- Create new policies
create policy "Users can view their own locations." on locations
  for select using (auth.uid() = user_id);

create policy "Users can insert their own locations." on locations
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own locations." on locations
  for update using (auth.uid() = user_id);

-- Create indexes for better performance
create index if not exists idx_locations_user_id on locations(user_id);
create index if not exists idx_locations_updated_at on locations(updated_at);
create index if not exists idx_locations_location on locations using gist(location);

-- Create the search function for finding nearby donors
create or replace function find_nearby_donors (
  user_lat float,
  user_long float,
  search_radius_meters float default 50000
)
returns table (
  user_id uuid,
  full_name text,
  blood_group text,
  phone_number text,
  distance_meters float
) as $$
begin
  return query
  select
    p.id as user_id,
    p.full_name,
    p.blood_group,
    p.phone_number,
    ST_Distance(l.location, ST_MakePoint(user_long, user_lat)::geography) as distance_meters
  from profiles p
  join locations l on p.id = l.user_id
  where p.status = 'ACTIVE'
  and ST_DWithin(l.location, ST_MakePoint(user_long, user_lat)::geography, search_radius_meters)
  order by distance_meters;
end;
$$ language plpgsql security definer;
