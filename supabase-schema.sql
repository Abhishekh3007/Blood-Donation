-- Create a table for public user profiles
create table profiles (
  id uuid references auth.users not null primary key,
  full_name text,
  blood_group text,
  phone_number text,
  status text default 'INACTIVE' -- Can be 'ACTIVE' or 'INACTIVE'
);

-- Set up Row Level Security (RLS)
alter table profiles enable row level security;

create policy "Public profiles are viewable by everyone." on profiles
  for select using (true);

create policy "Users can insert their own profile." on profiles
  for insert with check (auth.uid() = id);

create policy "Users can update their own profile." on profiles
  for update using (auth.uid() = id);

-- Create a table for donor locations
create table locations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  latitude double precision not null,
  longitude double precision not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Add RLS to locations table
alter table locations enable row level security;

create policy "Users can view their own locations." on locations
  for select using (auth.uid() = user_id);

create policy "Users can insert their own locations." on locations
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own locations." on locations
  for update using (auth.uid() = user_id);

-- Create index for better query performance
create index idx_locations_user_id on locations(user_id);
create index idx_locations_updated_at on locations(updated_at);

-- Function to create a profile for a new user.
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, blood_group, phone_number)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'blood_group', new.phone);
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to run the function after a new user is created.
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
