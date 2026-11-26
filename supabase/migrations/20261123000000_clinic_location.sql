-- Where a clinic is on the map, for the owner app's clinic map. Both set or both empty.
-- No new table, so the existing RLS on clinics (no public grants) covers these columns.
alter table clinics
  add column latitude double precision check (latitude between -90 and 90),
  add column longitude double precision check (longitude between -180 and 180),
  add constraint clinics_location_pair check ((latitude is null) = (longitude is null));
