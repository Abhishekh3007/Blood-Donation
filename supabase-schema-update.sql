-- Add locations table (only run this if profiles table already exists)
-- Skip the profiles table creation since it already exists

-- Create a table for donor locations
create table if not exists locations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  latitude double precision not null,
  longitude double precision not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Add RLS to locations table
alter table locations enable row level security;

-- Drop existing policies if they exist (to avoid conflicts)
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

-- Create indexes (these are safe to run even if they exist)
create index if not exists idx_locations_user_id on locations(user_id);
create index if not exists idx_locations_updated_at on locations(updated_at);

-- Check if the trigger function exists, if not create it
do $$
begin
  if not exists (select 1 from pg_proc where proname = 'handle_new_user') then
    -- Function to create a profile for a new user.
    create function public.handle_new_user()
    returns trigger as $function$
    begin
      insert into public.profiles (id, full_name, blood_group, phone_number)
      values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'blood_group', new.phone);
      return new;
    end;
    $function$ language plpgsql security definer;

    -- Trigger to run the function after a new user is created.
    create trigger on_auth_user_created
      after insert on auth.users
      for each row execute procedure public.handle_new_user();
  end if;
end
$$;
