-- Publishing a product puts every variant in that save on the public catalogue.
-- The shop reads published_catalogue with the anon key, so the view must bypass
-- row level security and stay granted to anon.

create or replace function public.save_variant_draft(payload jsonb, do_publish boolean)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  pid uuid;
  expected int;
  current_rev int;
  new_rev int;
  variant jsonb;
  flavour uuid;
  target_sku text;
begin
  if not public.is_cms_admin() then
    raise exception 'not authorised';
  end if;

  pid := nullif(payload->>'id', '')::uuid;
  expected := coalesce((payload->>'expectedRevision')::int, 0);
  target_sku := payload->>'sku';

  if pid is null then
    insert into public.products (
      category_id, slug, name, short_description, full_description,
      ingredients, allergens, badge, image_url, featured, available,
      allows_mixed_flavours, show_in_box_builder, status, has_unpublished_changes
    )
    select
      c.id,
      payload->>'slug',
      payload->>'name',
      coalesce(payload->>'shortDescription', ''),
      coalesce(payload->>'fullDescription', ''),
      coalesce(payload->>'ingredients', ''),
      coalesce(payload->>'allergens', ''),
      coalesce(payload->>'badge', ''),
      coalesce(payload->>'imageUrl', ''),
      coalesce((payload->>'featured')::boolean, false),
      coalesce((payload->>'available')::boolean, true),
      coalesce((payload->>'allowsMixedFlavours')::boolean, false),
      coalesce((payload->>'showInBoxBuilder')::boolean, false),
      'draft',
      true
    from public.categories c
    where c.slug = payload->>'categorySlug'
    returning id, revision into pid, new_rev;
  else
    select revision into current_rev
    from public.products
    where id = pid
    for update;

    if current_rev is null then
      raise exception 'missing product';
    end if;
    if current_rev <> expected then
      raise exception 'revision conflict';
    end if;
    if (select status from public.products where id = pid) = 'archived' then
      raise exception 'archived';
    end if;

    new_rev := current_rev + 1;
    update public.products
    set
      name = payload->>'name',
      short_description = coalesce(payload->>'shortDescription', ''),
      full_description = coalesce(payload->>'fullDescription', ''),
      ingredients = coalesce(payload->>'ingredients', ''),
      allergens = coalesce(payload->>'allergens', ''),
      badge = coalesce(payload->>'badge', ''),
      image_url = coalesce(payload->>'imageUrl', ''),
      featured = coalesce((payload->>'featured')::boolean, false),
      available = coalesce((payload->>'available')::boolean, true),
      allows_mixed_flavours = coalesce((payload->>'allowsMixedFlavours')::boolean, false),
      show_in_box_builder = coalesce((payload->>'showInBoxBuilder')::boolean, false),
      has_unpublished_changes = true,
      revision = new_rev,
      updated_at = now()
    where id = pid;
  end if;

  for variant in
    select * from jsonb_array_elements(coalesce(payload->'variants', '[]'::jsonb))
  loop
    flavour := null;
    if nullif(variant->>'flavourSlug', '') is not null then
      insert into public.product_flavours (product_id, slug, name)
      values (pid, variant->>'flavourSlug', coalesce(variant->>'flavourName', variant->>'flavourSlug'))
      on conflict (product_id, slug) do update
      set name = excluded.name
      returning id into flavour;
    end if;

    insert into public.product_variants (
      product_id, flavour_id, sku, label, display_name, pack_size,
      price_cents, available, storefront_category, status
    )
    values (
      pid,
      flavour,
      variant->>'sku',
      variant->>'label',
      variant->>'displayName',
      coalesce((variant->>'packSize')::int, 1),
      (variant->>'priceCents')::int,
      coalesce((variant->>'available')::boolean, true),
      variant->>'storefrontCategory',
      'draft'
    )
    on conflict (sku) do update
    set
      display_name = excluded.display_name,
      label = excluded.label,
      pack_size = excluded.pack_size,
      price_cents = excluded.price_cents,
      available = excluded.available,
      storefront_category = excluded.storefront_category,
      flavour_id = coalesce(excluded.flavour_id, public.product_variants.flavour_id)
    where public.product_variants.product_id = pid
      and public.product_variants.status <> 'archived';
  end loop;

  if do_publish then
    update public.product_variants v
    set
      published_price_cents = v.price_cents,
      published_available = v.available,
      published_display_name = v.display_name,
      status = 'published'
    where v.product_id = pid
      and v.status <> 'archived'
      and exists (
        select 1
        from jsonb_array_elements(coalesce(payload->'variants', '[]'::jsonb)) item
        where item->>'sku' = v.sku
      );

    if not exists (
      select 1
      from public.product_variants
      where product_id = pid
        and sku = target_sku
        and status = 'published'
    ) then
      raise exception 'missing variant';
    end if;

    update public.products
    set
      status = 'published',
      published_at = now(),
      published_payload = jsonb_build_object(
        'name', name,
        'shortDescription', short_description,
        'fullDescription', full_description,
        'ingredients', ingredients,
        'allergens', allergens,
        'badge', badge,
        'image', image_url,
        'featured', featured,
        'showInBoxBuilder', show_in_box_builder,
        'allowsMixedFlavours', allows_mixed_flavours
      ),
      has_unpublished_changes = true,
      updated_at = now()
    where id = pid;

    insert into public.content_revisions (entity_type, entity_id, revision_number, payload)
    values (
      'product',
      pid,
      new_rev,
      jsonb_build_object('sku', target_sku, 'payload', payload)
    );
  end if;

  update public.products
  set has_unpublished_changes = exists (
    select 1
    from public.product_variants v
    where v.product_id = pid
      and v.status <> 'archived'
      and (
        v.status <> 'published'
        or v.price_cents is distinct from v.published_price_cents
        or v.display_name is distinct from v.published_display_name
        or v.available is distinct from v.published_available
      )
  )
  where id = pid;

  return jsonb_build_object('id', pid, 'revision', new_rev);
end;
$$;

revoke all on function public.save_variant_draft(jsonb, boolean) from public;
grant execute on function public.save_variant_draft(jsonb, boolean) to authenticated;

drop view if exists public.published_catalogue;
create view public.published_catalogue
with (security_invoker = false) as
select
  v.sku,
  v.published_display_name as display_name,
  v.label as variant_label,
  v.pack_size,
  v.published_price_cents as price_cents,
  v.published_available as available,
  v.storefront_category,
  v.sort_order as variant_sort,
  p.slug as product_slug,
  p.allows_mixed_flavours,
  p.display_order,
  p.show_in_box_builder,
  p.published_payload
from public.product_variants v
join public.products p on p.id = v.product_id
where p.status = 'published'
  and v.status = 'published'
  and v.published_price_cents is not null
  and v.published_display_name is not null
  and p.published_payload is not null;

drop view if exists public.published_website;
create view public.published_website
with (security_invoker = false) as
select key, published_payload, published_at
from public.website_content
where status = 'published'
  and published_payload is not null;

grant select on public.published_catalogue to anon, authenticated;
grant select on public.published_website to anon, authenticated;

notify pgrst, 'reload schema';
