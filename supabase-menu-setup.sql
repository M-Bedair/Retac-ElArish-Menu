-- ============================================================
-- RETAC El Arish menu — Supabase setup (run ONCE in SQL Editor)
-- Project: create on the HOTEL account (retac.elarish90@gmail.com).
-- Admin (only writer): retac.elarish90@gmail.com
-- Guests (anon) can only SELECT visible categories/items and
-- read images. Re-running is safe: seeds use ON CONFLICT DO
-- NOTHING so panel edits are never overwritten.
-- ============================================================

create extension if not exists pgcrypto;

create table if not exists public.menu_categories (
  id          text primary key,
  name_en     text not null,
  name_ar     text not null,
  note_en     text,
  note_ar     text,
  sort_order  integer not null default 0,
  is_visible  boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.menu_items (
  id             uuid primary key default gen_random_uuid(),
  category_id    text not null references public.menu_categories(id) on delete restrict,
  name_en        text not null,
  name_ar        text not null,
  desc_en        text not null default '',
  desc_ar        text not null default '',
  price_single   numeric(10,2),
  price_size1    numeric(10,2),
  price_size2    numeric(10,2),
  size1_label_en text,
  size1_label_ar text,
  size2_label_en text,
  size2_label_ar text,
  image_key      text,   -- embedded photo key in the guest menu (fallback)
  image_url      text,   -- uploaded photo; overrides image_key when set
  badge          text,
  sort_order     integer not null default 0,
  is_visible     boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint menu_items_price_check check (
    price_single is not null or (price_size1 is not null and price_size2 is not null))
);
create index if not exists menu_items_category_idx
  on public.menu_items (category_id, sort_order);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists menu_categories_touch on public.menu_categories;
create trigger menu_categories_touch before update on public.menu_categories
  for each row execute function public.touch_updated_at();
drop trigger if exists menu_items_touch on public.menu_items;
create trigger menu_items_touch before update on public.menu_items
  for each row execute function public.touch_updated_at();

-- ---------- Row Level Security ----------
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
grant select on public.menu_categories, public.menu_items to anon, authenticated;
grant insert, update, delete on public.menu_categories, public.menu_items to authenticated;

-- Guests: visible rows only
drop policy if exists "public read visible categories" on public.menu_categories;
create policy "public read visible categories" on public.menu_categories
  for select to anon, authenticated using (is_visible = true);
drop policy if exists "public read visible items" on public.menu_items;
create policy "public read visible items" on public.menu_items
  for select to anon, authenticated using (is_visible = true);

-- Admin: full access (incl. hidden rows) — retac.elarish90@gmail.com only
drop policy if exists "admin all categories" on public.menu_categories;
create policy "admin all categories" on public.menu_categories
  for all to authenticated
  using (auth.jwt() ->> 'email' = 'retac.elarish90@gmail.com')
  with check (auth.jwt() ->> 'email' = 'retac.elarish90@gmail.com');
drop policy if exists "admin all items" on public.menu_items;
create policy "admin all items" on public.menu_items
  for all to authenticated
  using (auth.jwt() ->> 'email' = 'retac.elarish90@gmail.com')
  with check (auth.jwt() ->> 'email' = 'retac.elarish90@gmail.com');

-- ---------- Storage: menu-images (public read, admin write) ----------
insert into storage.buckets (id, name, public)
values ('menu-images', 'menu-images', true)
on conflict (id) do update set public = true;

drop policy if exists "public read menu images" on storage.objects;
create policy "public read menu images" on storage.objects
  for select to anon, authenticated using (bucket_id = 'menu-images');
drop policy if exists "admin write menu images" on storage.objects;
create policy "admin write menu images" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'menu-images'
              and auth.jwt() ->> 'email' = 'retac.elarish90@gmail.com');
drop policy if exists "admin update menu images" on storage.objects;
create policy "admin update menu images" on storage.objects
  for update to authenticated
  using (bucket_id = 'menu-images'
         and auth.jwt() ->> 'email' = 'retac.elarish90@gmail.com')
  with check (bucket_id = 'menu-images'
              and auth.jwt() ->> 'email' = 'retac.elarish90@gmail.com');
drop policy if exists "admin delete menu images" on storage.objects;
create policy "admin delete menu images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'menu-images'
         and auth.jwt() ->> 'email' = 'retac.elarish90@gmail.com');

-- ---------- Seed: 13 categories, 102 items (exact copy of data.js) ----------
insert into public.menu_categories (id, name_en, name_ar, note_en, note_ar, sort_order, is_visible) values
  ('appetizers', 'Appetizers & Salads', 'المقبلات والسلطات', null, null, 1, true),
  ('soup', 'Soup', 'الحساء', null, null, 2, true),
  ('main', 'Main Course', 'الأطباق الرئيسية', null, null, 3, true),
  ('pasta', 'Pasta', 'المكرونات', null, null, 4, true),
  ('pizza', 'Pizza', 'البيتزا', null, null, 5, true),
  ('sandwiches', 'Sandwiches & Burgers', 'الساندوتشات والبرجر', 'All sandwiches are served with French fries and pickles', 'جميع الساندوتشات تقدم مع البطاطس المقلية والمخللات', 6, true),
  ('midnight', 'After Midnight', 'قائمة ما بعد منتصف الليل', null, null, 7, true),
  ('children', 'Children''s Menu', 'قائمة الأطفال', null, null, 8, true),
  ('desserts', 'Fruits & Desserts', 'الحلويات', null, null, 9, true),
  ('hot', 'Hot Drinks', 'المشروبات الساخنة', null, null, 10, true),
  ('cold', 'Cold Drinks', 'المشروبات الباردة', null, null, 11, true),
  ('fresh', 'Fresh Juices', 'العصائر الطازجة', null, null, 12, true),
  ('iced', 'Iced Drinks', 'المشروبات المثلجة', null, null, 13, true)
on conflict (id) do nothing;

insert into public.menu_items
  (id, category_id, name_en, name_ar, desc_en, desc_ar,
   price_single, price_size1, price_size2,
   size1_label_en, size1_label_ar, size2_label_en, size2_label_ar,
   image_key, image_url, badge, sort_order, is_visible) values
  ('b5ee2a5b-19d5-4df9-a3d8-a85f77ca6dbf', 'appetizers', 'Tahini Salad', 'سلطة طحينة', 'Classic tahini salad served as a starter.', 'سلطة طحينة شرقية تُقدَّم كمقبلات.', 75.00, null, null, null, null, null, null, 'tahini', null, null, 1, true),
  ('55888a9c-23a1-401e-a189-9e70feb82197', 'appetizers', 'Baba Ghanoush', 'سلطة بابا غنوج', 'Smoky eggplant dip, an oriental classic.', 'بابا غنوج بطعم الشواء، من كلاسيكيات المقبلات الشرقية.', 75.00, null, null, null, null, null, null, 'babaghanoush', null, null, 2, true),
  ('91e48261-6109-4537-a907-d04ba18b5c70', 'appetizers', 'Mutabbal', 'سلطة متبل', 'Creamy eggplant mutabbal, served chilled.', 'متبل باذنجان كريمي يُقدَّم باردًا.', 75.00, null, null, null, null, null, null, 'mutabbal', null, null, 3, true),
  ('1e0ce3eb-d932-444e-a11b-5e091d060cdc', 'appetizers', 'Fattoush', 'سلطة فتوش', 'Fresh chopped salad with toasted bread.', 'سلطة خضار طازجة مع الخبز المحمص.', 75.00, null, null, null, null, null, null, 'fattoush', null, null, 4, true),
  ('60bf978d-231e-4f22-a16b-1f9ef3cc6d64', 'appetizers', 'Tabbouleh', 'سلطة تبولة', 'Parsley and bulgur salad, Levantine style.', 'سلطة بقدونس وبرغل على الطريقة الشامية.', 75.00, null, null, null, null, null, null, 'tabbouleh', null, null, 5, true),
  ('0c95444b-4465-4226-a90c-8089b5e5e1ac', 'appetizers', 'Baladi Salad', 'سلطة بلدي', 'Egyptian-style fresh vegetable salad.', 'سلطة خضار طازجة على الطريقة المصرية.', 75.00, null, null, null, null, null, null, 'baladi', null, null, 6, true),
  ('f6673b49-8056-470b-ad2e-04ea8ef0c068', 'appetizers', 'Greek Style Salad', 'سلطة على الطريقة اليونانية', 'Greek-style salad with feta and olives.', 'سلطة على الطريقة اليونانية بالجبن والزيتون.', 100.00, null, null, null, null, null, null, 'greeksalad', null, null, 7, true),
  ('2cb18a70-e68c-4a11-a804-a04b41aa35dd', 'appetizers', 'Chef Salad', 'سلطة الشيف', 'The chef''s generous mixed salad.', 'سلطة الشيف المشكلة الغنية.', 235.00, null, null, null, null, null, null, 'chefsalad', null, 'chef', 8, true),
  ('6d0e6b47-100e-4398-ac2a-99899f8e21c5', 'appetizers', 'Caesar Salad', 'سلطة السيزر', 'The classic Caesar salad.', 'سلطة السيزر الكلاسيكية.', 150.00, null, null, null, null, null, null, 'caesarsalad', null, null, 9, true),
  ('45066f06-df95-49f5-acbb-5518a9d3d638', 'soup', 'Lentil Soup', 'شوربة العدس', 'Served with toasted bread cubes and lemon.', 'تقدم مع مكعبات الخبز المحمص والليمون.', 75.00, null, null, null, null, null, null, 'lentilsoup', null, null, 1, true),
  ('2b2ca42a-1caf-4698-a969-d333b46d0ec9', 'soup', 'Tomato Soup', 'شوربة الطماطم', 'Prepared with cream, spices and toasted bread cubes.', 'تحضر بالكريمة والتوابل ومكعبات الخبز المحمص.', 75.00, null, null, null, null, null, null, 'tomatosoup', null, null, 2, true),
  ('801d36af-04f2-48e3-aa7d-4760afcdd8a9', 'soup', 'Cream of Chicken Soup', 'شوربة الدجاج بالكريمة', 'Served with chicken pieces.', 'تقدم مع قطع الدجاج.', 75.00, null, null, null, null, null, null, 'chickensoup', null, null, 3, true),
  ('41129d81-3c42-4d52-a82a-f88cb6ea46a9', 'soup', 'Seafood Soup', 'شوربة فواكه البحر', 'Served with calamari, shrimp and fish pieces.', 'تقدم مع الكاليماري والجمبري وقطع السمك.', 220.00, null, null, null, null, null, null, 'seafoodsoup', null, 'seafood', 4, true),
  ('add0628d-9c2a-45ec-a936-4bbb8fc32a73', 'soup', 'Bird Tongue Soup', 'شوربة لسان العصفور', 'In the Egyptian style.', 'على الطريقة المصرية.', 75.00, null, null, null, null, null, null, 'orzosoup', null, null, 5, true),
  ('1a6e7dd5-db62-42d6-a2f0-ac6e32c4d5da', 'main', 'Shrimp', 'جمبري', 'Fresh shrimp, prepared to order.', 'جمبري طازج يُحضَّر عند الطلب.', 850.00, null, null, null, null, null, null, 'shrimp', null, 'seafood', 1, true),
  ('03c4b1c2-96ea-4455-a5b5-5b678f108495', 'main', 'Mullet Fish', 'سمك بوري', 'Whole mullet fish, Mediterranean style.', 'سمك بوري كامل على طريقة البحر المتوسط.', 450.00, null, null, null, null, null, null, 'wholefish', null, 'seafood', 2, true),
  ('aaae0cfe-9451-49f4-a9ef-b283706e328a', 'main', 'Assorted Seafood', 'مأكولات بحرية متنوعة', 'A generous assortment of seafood.', 'تشكيلة غنية من المأكولات البحرية.', 800.00, null, null, null, null, null, null, 'seafoodplatter', null, 'seafood', 3, true),
  ('d7fe6c17-94b6-438f-a615-544a50441e17', 'main', 'Special Seafood', 'مأكولات بحرية خاصة', 'Our special seafood selection.', 'تشكيلة المأكولات البحرية الخاصة بالمنتجع.', 1200.00, null, null, null, null, null, null, 'specialseafood', null, 'special', 4, true),
  ('de7a3a08-ee6d-42be-a9c6-949b0dd2a170', 'main', 'Sea Bream', 'سمك دنيس', 'Whole sea bream, grilled to perfection.', 'سمك دنيس كامل مشوي بإتقان.', 800.00, null, null, null, null, null, null, 'seabream', null, 'seafood', 5, true),
  ('64677e24-6d37-458a-a46e-70d81dae8880', 'main', 'Fish Fillet', 'سمك فيليه', 'Tender fish fillet plate.', 'طبق فيليه سمك طري.', 450.00, null, null, null, null, null, null, 'fishfillet', null, 'seafood', 6, true),
  ('85db5038-6196-4c78-abd1-5411d41fc902', 'main', 'Chicken Piccata', 'دجاج بيكاتا', 'Chicken piccata in a creamy sauce.', 'دجاج بيكاتا بصوص كريمي.', 450.00, null, null, null, null, null, null, 'creamychicken', null, null, 7, true),
  ('98431995-7a1b-47fd-a164-5cab477c57ef', 'main', 'Chicken Cordon Bleu', 'دجاج كوردون بلو', 'Breaded chicken cordon bleu.', 'دجاج كوردون بلو مقرمش.', 550.00, null, null, null, null, null, null, 'cordonbleu', null, null, 8, true),
  ('1bde15fd-4f7f-4d8b-afbd-46611d514130', 'main', 'Shish Tawook', 'شيش طاووك', 'Char-grilled marinated chicken skewers.', 'أسياخ دجاج متبلة مشوية على الفحم.', 450.00, null, null, null, null, null, null, 'shishtawook', null, null, 9, true),
  ('03cb3927-44d0-41c3-a118-5ae5fd9c4701', 'main', 'Grilled Chicken', 'دجاج مشوية', 'Grilled chicken, served hot.', 'دجاج مشوية تُقدَّم ساخنة.', 450.00, null, null, null, null, null, null, 'grilledchicken', null, null, 10, true),
  ('f68a2d67-4d06-49be-ae50-c2916e62db70', 'main', 'Chicken Pane', 'دجاج بانية', 'Crispy breaded chicken pane.', 'دجاج بانية مقرمش.', 450.00, null, null, null, null, null, null, 'breadedchicken', null, null, 11, true),
  ('2471b031-cd6e-4168-a14c-e09608932882', 'main', 'Topkapi', 'توب كابي', 'Topkapi chicken, a house favourite.', 'دجاج توب كابي، من أطباقنا المفضلة.', 450.00, null, null, null, null, null, null, 'topkapi', null, null, 12, true),
  ('255e760b-983e-47c7-ac59-554bb63623dc', 'main', 'Mixed Grill', 'مشويات مشكلة', 'A mixed grill platter for meat lovers.', 'طبق مشويات مشكلة لعشاق اللحوم.', 750.00, null, null, null, null, null, null, 'mixedgrill', null, 'chef', 13, true),
  ('16a87051-b525-496e-a0f4-e89c3c552fa9', 'main', 'Beef Steak', 'لحم بقري استيك', 'Grilled beef steak plate.', 'طبق استيك لحم بقري مشوي.', 600.00, null, null, null, null, null, null, 'steak', null, null, 14, true),
  ('74c652a6-cd94-4d81-ac85-0ce548e0d1fc', 'main', 'Shish and Kofta', 'شيش وكفتة', 'Shish kebab with kofta.', 'شيش مع كفتة مشوية.', 500.00, null, null, null, null, null, null, 'shishkofta', null, null, 15, true),
  ('6fab5b2b-0d0c-473a-aadb-4f641a5181b7', 'main', 'Kofta', 'كفتة', 'Grilled kofta, oriental style.', 'كفتة مشوية على الطريقة الشرقية.', 475.00, null, null, null, null, null, null, 'kofta', null, null, 16, true),
  ('4449a124-72de-489f-afaf-9e38b1c72ee6', 'pasta', 'Spaghetti Bolognese', 'اسباجتي بولونيز', 'Spaghetti with bolognese sauce.', 'اسباجتي بصوص البولونيز.', 160.00, null, null, null, null, null, null, 'bolognese', null, null, 1, true),
  ('b7f72e9f-6e59-4fa0-a387-49d14f27da1e', 'pasta', 'Penne Arrabbiata', 'بينا ارابياتا', 'Penne in a spicy tomato sauce.', 'بينا بصوص الطماطم الحار.', 80.00, null, null, null, null, null, null, 'penne', null, 'spicy', 2, true),
  ('0f81a256-c2b8-471d-a4c4-b06ff86fe54c', 'pasta', 'Pasta Negresco', 'مكرونة نجرسكو', 'Baked pasta negresco with a golden top.', 'مكرونة نجرسكو مخبوزة بوجه ذهبي.', 125.00, null, null, null, null, null, null, 'bakedpasta', null, null, 3, true),
  ('0dda55b8-c4a2-4f8d-aac1-39d9c27f1f64', 'pizza', 'Margherita Pizza', 'بيتزا مارجريتا', 'The classic margherita pizza.', 'بيتزا مارجريتا الكلاسيكية.', null, 200.00, 250.00, 'M', 'وسط', 'L', 'كبير', 'pizza', null, null, 1, true),
  ('baa30534-bbf1-4af5-a85a-3c31949e6521', 'pizza', 'Shrimp Pizza', 'بيتزا جمبري', 'Pizza topped with shrimp.', 'بيتزا بالجمبري.', null, 300.00, 400.00, 'M', 'وسط', 'L', 'كبير', 'shrimppizza', null, 'seafood', 2, true),
  ('4d7932dd-f002-40fc-a9f9-d19157f8695f', 'pizza', 'Chicken Pizza', 'بيتزا بالدجاج', 'Pizza topped with chicken.', 'بيتزا بالدجاج.', null, 250.00, 300.00, 'M', 'وسط', 'L', 'كبير', 'chickenpizza', null, null, 3, true),
  ('244aeb44-a373-4a2b-a000-8832aca6833d', 'pizza', 'Hot Dog Pizza', 'بيتزا هوت دوج', 'Pizza topped with hot dog.', 'بيتزا بالهوت دوج.', null, 250.00, 300.00, 'M', 'وسط', 'L', 'كبير', 'hotdogpizza', null, null, 4, true),
  ('cdd7bed9-173d-4740-a30e-db9498bc33f5', 'pizza', 'Tuna Pizza', 'بيتزا تونة', 'Pizza topped with tuna.', 'بيتزا بالتونة.', null, 300.00, 350.00, 'M', 'وسط', 'L', 'كبير', 'tunapizza', null, 'seafood', 5, true),
  ('b39d838c-3d6a-467e-aa42-ef717aba63b1', 'sandwiches', 'Beef Burger', 'برجر لحمة', 'Beef burger with fries and pickles.', 'برجر لحمة مع البطاطس والمخللات.', 240.00, null, null, null, null, null, null, 'burger', null, null, 1, true),
  ('dd74a7a3-b0ce-4b17-a2b9-fd65a997b903', 'sandwiches', 'Chicken Burger', 'برجر فراخ', 'Chicken burger with fries and pickles.', 'برجر فراخ مع البطاطس والمخللات.', 210.00, null, null, null, null, null, null, 'chickenburger', null, null, 2, true),
  ('b27aa480-1349-4228-a25b-14aa500df351', 'sandwiches', 'Beef Steak', 'شريحة لحمة بقري استيك', 'Beef steak sandwich with fries.', 'ساندوتش استيك لحم بقري مع البطاطس.', 250.00, null, null, null, null, null, null, 'steaksandwich', null, null, 3, true),
  ('e7db12cd-7202-48f2-a60e-b0e2b0dd8fcd', 'sandwiches', 'Kofta', 'كفتة', 'Kofta sandwich with fries and pickles.', 'ساندوتش كفتة مع البطاطس والمخللات.', 200.00, null, null, null, null, null, null, 'koftasandwich', null, null, 4, true),
  ('d2004cda-ea96-4880-aff0-a8746dfb39ef', 'sandwiches', 'Chicken Pane', 'فراخ بانية', 'Crispy chicken pane sandwich.', 'ساندوتش فراخ بانية مقرمش.', 210.00, null, null, null, null, null, null, 'breadedchicken', null, null, 5, true),
  ('b6aee779-8b1d-4e92-a15d-f92444307f13', 'sandwiches', 'Fried Shrimp', 'جمبري مقلي', 'Fried shrimp sandwich.', 'ساندوتش جمبري مقلي.', 290.00, null, null, null, null, null, null, 'shrimpsandwich', null, 'seafood', 6, true),
  ('cce6facd-44ef-4870-a811-e115685a5c32', 'sandwiches', 'Club Sandwich', 'كلوب ساندويتش', 'The classic triple club sandwich.', 'كلوب ساندويتش الكلاسيكي.', 270.00, null, null, null, null, null, null, 'clubsandwich', null, null, 7, true),
  ('861e2b49-fa29-46b6-aedf-21a2526586d7', 'sandwiches', 'Shish Tawook Sandwich', 'شيش طاووك ساندويتش', 'Shish tawook sandwich with fries.', 'ساندوتش شيش طاووك مع البطاطس.', 220.00, null, null, null, null, null, null, 'tawooksandwich', null, null, 8, true),
  ('d202ade5-9cd5-4568-abcd-9e6ede73bc31', 'sandwiches', 'Chicken Shawarma', 'شاورمة فراخ', 'Chicken shawarma sandwich.', 'ساندوتش شاورمة فراخ.', 210.00, null, null, null, null, null, null, 'shawarma', null, null, 9, true),
  ('f7c426c1-0f60-478e-a1c5-716133a754b3', 'sandwiches', 'Beef Shawarma', 'شاورمة لحمة', 'Beef shawarma sandwich.', 'ساندوتش شاورمة لحمة.', 220.00, null, null, null, null, null, null, 'beefshawarma', null, null, 10, true),
  ('53035600-2003-484b-a989-f8517ed78de6', 'midnight', 'Assorted Salad', 'سلطة متنوعة', 'A mixed assorted salad.', 'سلطة مشكلة متنوعة.', 80.00, null, null, null, null, null, null, 'assortedsalad', null, null, 1, true),
  ('007f04d8-833b-415a-a4fc-f946587b4d4a', 'midnight', 'Burger', 'برجر', 'A late-night burger.', 'برجر لوجبة ما بعد منتصف الليل.', 225.00, null, null, null, null, null, null, 'burger', null, null, 2, true),
  ('28ddd289-b240-4f77-aded-636a446723a8', 'midnight', 'Pane', 'بانية', 'Crispy pane plate.', 'طبق بانية مقرمش.', 350.00, null, null, null, null, null, null, 'breadedchicken', null, null, 3, true),
  ('857452d1-c5d0-486d-a722-b18e171a0c25', 'midnight', 'Oriental Salad', 'سلطة شرقية', 'Oriental-style salad.', 'سلطة على الطريقة الشرقية.', 80.00, null, null, null, null, null, null, 'orientalsalad', null, null, 4, true),
  ('ee798e2e-2304-496a-a63e-0c32677c9ab3', 'midnight', 'Assorted Cheese Platter', 'طبق جبن مشكل', 'A platter of assorted cheeses.', 'طبق من تشكيلة الأجبان.', 200.00, null, null, null, null, null, null, 'cheeseplatter', null, null, 5, true),
  ('16bbdfcb-a775-4af9-a293-fecb3105d6c4', 'children', 'French Fries', 'بطاطس مقلية', 'Golden French fries.', 'بطاطس مقلية ذهبية.', null, 40.00, 80.00, 'S', 'صغير', 'L', 'كبير', 'fries', null, null, 1, true),
  ('e28dfca9-5120-4c02-ac8a-3134888d2342', 'children', 'Beef Burger', 'برجر لحم', 'Beef burger for our young guests.', 'برجر لحم لضيوفنا الصغار.', 240.00, null, null, null, null, null, null, 'burger', null, null, 2, true),
  ('215cedff-5e0b-4d9c-a4b9-874a9cc44ee5', 'children', 'Chicken Burger', 'برجر دجاج', 'Chicken burger for our young guests.', 'برجر دجاج لضيوفنا الصغار.', 210.00, null, null, null, null, null, null, 'chickenburger', null, null, 3, true),
  ('28064dcc-c380-41e3-a4d1-fc8cd600e610', 'children', 'Spaghetti', 'اسباجتي', 'Spaghetti for kids.', 'اسباجتي للأطفال.', 100.00, null, null, null, null, null, null, 'bolognese', null, null, 4, true),
  ('bd8a7baf-acd7-49e5-a6a7-d3899a85c7ab', 'children', 'Pasta', 'مكرونة', 'Pasta for kids.', 'مكرونة للأطفال.', 100.00, null, null, null, null, null, null, 'penne', null, null, 5, true),
  ('ca626e58-6dda-45db-a6a4-c90e60c6199b', 'children', 'Small Margherita Pizza', 'بيتزا مارجريتا صغيرة', 'A small margherita pizza.', 'بيتزا مارجريتا صغيرة.', 120.00, null, null, null, null, null, null, 'pizza', null, null, 6, true),
  ('cb7678c1-e68d-4f1c-a428-87125704ac85', 'desserts', 'Om Ali with Nuts', 'ام على مكسرات', 'Om Ali topped with nuts.', 'أم علي بالمكسرات.', 110.00, null, null, null, null, null, null, 'omali', null, 'chef', 1, true),
  ('69d11bd7-9a08-469a-a3d1-82018f54b48a', 'desserts', 'Ice Cream Fruit Salad', 'سلطة فواكه ايس كريم', 'Fruit salad with ice cream.', 'سلطة فواكه مع الآيس كريم.', 100.00, null, null, null, null, null, null, 'icecream', null, null, 2, true),
  ('b3976692-a632-4698-af75-d509beab29ff', 'desserts', 'Crème Caramel', 'كريم كراميل', 'Classic crème caramel.', 'كريم كراميل كلاسيكي.', 100.00, null, null, null, null, null, null, 'caramel', null, null, 3, true),
  ('e622517b-309e-436f-a17d-93f10fb219c7', 'desserts', 'Ice Cream', 'ايس كريم', 'A scoop of ice cream.', 'آيس كريم.', 100.00, null, null, null, null, null, null, 'icecream2', null, null, 4, true),
  ('736d4f6c-6a32-41cb-a293-c541321085ab', 'desserts', 'Gateau', 'جاتوه', 'Two pieces of gateau.', 'قطعتان من الجاتوه.', 100.00, null, null, null, null, null, null, 'cake', null, null, 5, true),
  ('8a881db0-a2f0-40fc-a926-6faa30d718d0', 'desserts', 'Oriental Dessert Plate', 'طبق شرقي', 'An oriental sweets plate.', 'طبق حلويات شرقية.', 100.00, null, null, null, null, null, null, 'baklava', null, null, 6, true),
  ('937213f3-8a51-4444-a6b4-fa33acb28906', 'hot', 'Turkish Coffee', 'قهوة تركي', 'Traditional Turkish coffee.', 'قهوة تركي تقليدية.', 75.00, null, null, null, null, null, null, 'turkishcoffee', null, null, 1, true),
  ('c64bcd44-7c8b-419c-ad94-63a9fa81e643', 'hot', 'French Coffee', 'قهوة فرنساوي', 'French-style coffee.', 'قهوة على الطريقة الفرنسية.', 85.00, null, null, null, null, null, null, 'frenchcoffee', null, null, 2, true),
  ('7c9547d3-271e-42c9-a00a-6aa3ae148642', 'hot', 'Instant Coffee / Nescafé', 'نسكافيه', 'Instant coffee, served hot.', 'نسكافيه ساخن.', 85.00, null, null, null, null, null, null, 'nescafe', null, null, 3, true),
  ('d929e0d7-7a11-4282-a2d8-504975adec47', 'hot', 'Hazelnut Coffee', 'قهوة بندق', 'Coffee with hazelnut flavour.', 'قهوة بنكهة البندق.', 95.00, null, null, null, null, null, null, 'hazelnutcoffee', null, null, 4, true),
  ('14164322-70c5-494e-a12e-3613ab8693ae', 'hot', 'Tea / Mint / Anise', 'شاي - نعناع - ينسون', 'Tea, mint or anise, as you like.', 'شاي أو نعناع أو ينسون حسب اختيارك.', 50.00, null, null, null, null, null, null, 'tea', null, null, 5, true),
  ('e6db6f7a-bb99-4fbd-aa26-60fb7b98f9d9', 'hot', 'Tea with Milk', 'شاي باللبن', 'Tea with milk.', 'شاي باللبن.', 65.00, null, null, null, null, null, null, 'teamilk', null, null, 6, true),
  ('7a010e36-6d83-4b64-a868-7c273bb5698f', 'hot', 'Hot Chocolate', 'مشروب الشوكولا الساخن', 'A warm hot chocolate.', 'مشروب شوكولاتة ساخن.', 95.00, null, null, null, null, null, null, 'hotchocolate', null, null, 7, true),
  ('a1eeb845-bcd3-4d68-acb1-09d64455bf19', 'hot', 'Cappuccino', 'كابتشينو', 'Cappuccino with steamed milk foam.', 'كابتشينو برغوة اللبن.', 95.00, null, null, null, null, null, null, 'cappuccino', null, null, 8, true),
  ('9b5b3083-7668-4c56-a00e-565d605d975b', 'hot', 'Coffee Mix (3-in-1)', 'كوفي ميكس', '3-in-1 coffee mix.', 'كوفي ميكس ٣ في ١.', 65.00, null, null, null, null, null, null, 'coffeemix', null, null, 9, true),
  ('410d74cf-f27c-4d3a-a366-5593925efc5e', 'hot', 'Karak Tea', 'شاي كرك', 'Spiced karak tea.', 'شاي كرك بالتوابل.', 70.00, null, null, null, null, null, null, 'karak', null, null, 10, true),
  ('40c02aa3-93b9-41c6-af51-34229c41f970', 'hot', 'Karak Tea with Extra Milk', 'شاي كرك باللبن', 'Karak tea with extra milk.', 'شاي كرك بلبن إضافي.', 85.00, null, null, null, null, null, null, 'karakmilk', null, null, 11, true),
  ('8448a17a-b109-409b-a8b1-004282b7387a', 'hot', 'Espresso', 'اسبرسو', 'A strong espresso shot.', 'شوت اسبرسو مركز.', 100.00, null, null, null, null, null, null, 'espresso', null, null, 12, true),
  ('d4373563-c97b-4cdd-ab3c-c405da819091', 'cold', 'Small Can', 'كانز صغير', 'A small soft-drink can.', 'كانز مشروب غازي صغير.', 50.00, null, null, null, null, null, null, 'soda', null, null, 1, true),
  ('ba0de691-2fbc-49b6-ae20-6760b1d2782b', 'cold', 'Birell', 'بيريل', 'Birell malt drink.', 'مشروب شعير بيريل.', 50.00, null, null, null, null, null, null, 'birell', null, null, 2, true),
  ('da0778cb-c60f-4a14-a3a6-850dfd395f57', 'cold', 'Fayrouz', 'فيروز', 'Fayrouz malt drink.', 'مشروب شعير فيروز.', 50.00, null, null, null, null, null, null, 'fayrouz', null, null, 3, true),
  ('94cb71db-3a91-4842-ab08-ac8dae546fc9', 'cold', 'Gold', 'جولد', 'Gold soft drink.', 'مشروب جولد الغازي.', 50.00, null, null, null, null, null, null, 'gold', null, null, 4, true),
  ('9fa2f1fd-f092-46f6-a3b7-e97b352d8248', 'cold', 'Small Water', 'مياة صغيرة', 'Small mineral water.', 'مياه معدنية صغيرة.', 30.00, null, null, null, null, null, null, 'water', null, null, 5, true),
  ('a36f86e5-2371-403e-ac20-1f22202182b7', 'cold', 'Large Water', 'مياة كبيرة', 'Large mineral water.', 'مياه معدنية كبيرة.', 40.00, null, null, null, null, null, null, 'water2', null, null, 6, true),
  ('ba439560-1f69-4830-a7bc-f11f65384505', 'cold', 'Red Bull', 'ريدبول', 'Red Bull energy drink.', 'مشروب الطاقة ريدبول.', 220.00, null, null, null, null, null, null, 'energydrink', null, null, 7, true),
  ('7f2a0c62-d361-4b2f-a359-beb3e35c0b40', 'cold', 'Volt', 'فولت', 'Volt energy drink.', 'مشروب الطاقة فولت.', 70.00, null, null, null, null, null, null, 'volt', null, null, 8, true),
  ('2c133a2e-3af4-49a0-ac14-87c8438d5fe9', 'cold', 'Twist', 'تويست', 'Twist soft drink.', 'مشروب تويست الغازي.', 70.00, null, null, null, null, null, null, 'twist', null, null, 9, true),
  ('2fe12213-b973-450b-a336-e3dbcc304b05', 'cold', 'Sunshine', 'صن شاين', 'Sunshine juice drink.', 'مشروب صن شاين.', 80.00, null, null, null, null, null, null, 'sunshine', null, null, 10, true),
  ('7b9d8da9-0f7a-4e38-ab37-5afdc40cc674', 'cold', 'Packaged Juice', 'عصير علب', 'Packaged juice.', 'عصير معلب.', 35.00, null, null, null, null, null, null, 'juicebox', null, null, 11, true),
  ('59cffd0c-28f7-4d7c-a241-17be7fa61879', 'fresh', 'Orange', 'البرتقال', 'Freshly squeezed orange juice.', 'عصير برتقال طازج.', 105.00, null, null, null, null, null, null, 'orangejuice', null, null, 1, true),
  ('0fa10879-f96a-446c-a12a-145bb0acc7d4', 'fresh', 'Lemon', 'ليمون', 'Fresh lemon juice.', 'عصير ليمون طازج.', 105.00, null, null, null, null, null, null, 'lemonade', null, null, 2, true),
  ('73d03838-096b-4aa2-a669-b25aef9b4d9a', 'fresh', 'Guava', 'جوافة', 'Fresh guava juice.', 'عصير جوافة طازج.', 105.00, null, null, null, null, null, null, 'guavajuice', null, null, 3, true),
  ('8a17a33a-9ba3-42ac-a80b-a90dcdc60159', 'fresh', 'Mango', 'مانجو', 'Fresh mango juice.', 'عصير مانجو طازج.', 190.00, null, null, null, null, null, null, 'mangojuice', null, null, 4, true),
  ('44a48dfc-d047-40da-ad0c-eb25ee4bc8d1', 'fresh', 'Strawberry', 'فراولة', 'Fresh strawberry juice.', 'عصير فراولة طازج.', 140.00, null, null, null, null, null, null, 'strawberryjuice', null, null, 5, true),
  ('196be717-6246-4981-ad8a-2c93d01eac8d', 'fresh', 'Banana with Milk', 'موز باللبن', 'Banana blended with milk.', 'موز باللبن.', 105.00, null, null, null, null, null, null, 'bananamilk', null, null, 6, true),
  ('faccadb1-90d4-480c-a2d2-b90daf045242', 'fresh', 'Cocktail', 'كوكتيل', 'A layered fresh-fruit cocktail.', 'كوكتيل فواكه طازجة.', 170.00, null, null, null, null, null, null, 'cocktailjuice', null, null, 7, true),
  ('fab1803a-0ecd-4ccf-ae02-9daf9eb9d18c', 'iced', 'Milkshake', 'ميلك شيك', 'A creamy milkshake.', 'ميلك شيك كريمي.', 130.00, null, null, null, null, null, null, 'milkshake', null, null, 1, true),
  ('59fe6da2-364d-4bdb-a763-b07a13c79149', 'iced', 'Blueberry Milkshake', 'ميلك شيك بلوبيري', 'Blueberry milkshake.', 'ميلك شيك بالتوت الأزرق.', 130.00, null, null, null, null, null, null, 'blueberrymilkshake', null, null, 2, true),
  ('037e86bf-f8c2-4d56-a266-f0f6f48c2b92', 'iced', 'Iced Oreo', 'ايس اوريو', 'Iced Oreo drink.', 'مشروب آيس أوريو.', 155.00, null, null, null, null, null, null, 'icedoreo', null, null, 3, true),
  ('f43e9a04-038f-4928-addb-7b60113311d8', 'iced', 'Iced Mocha', 'ايس موكا', 'Iced mocha coffee.', 'قهوة آيس موكا.', 70.00, null, null, null, null, null, null, 'icedcoffee', null, null, 4, true),
  ('d3c7b012-8e95-4ae0-ad78-8d70b4ee6379', 'iced', 'Frappuccino', 'فرابتشينو', 'Blended frappuccino.', 'فرابتشينو مثلج.', 130.00, null, null, null, null, null, null, 'frappuccino', null, null, 5, true),
  ('78bf0446-d531-41d0-a82d-596db75b4ae1', 'iced', 'Mojito Soda', 'موهيتو صودا', 'Mint and lime mojito soda.', 'موهيتو صودا بالنعناع والليمون.', 130.00, null, null, null, null, null, null, 'mojito', null, null, 6, true),
  ('afa82780-fa0c-490d-a78b-af79e6432a87', 'iced', 'Smoothie', 'سموذي', 'A fresh fruit smoothie.', 'سموذي فواكه طازجة.', 120.00, null, null, null, null, null, null, 'smoothie', null, null, 7, true)
on conflict (id) do nothing;
