<script lang="ts">
  import type { PageData } from './$types';
  import PageHeader from '$lib/components/elements/PageHeader.svelte';
  import { richTextResolver } from '@storyblok/richtext';
  import Gallery from '$lib/components/Gallery.svelte';
  import { sbImg } from '$lib/storyblok';
  import ContactCTA from '$lib/components/elements/ContactCTA.svelte';
  import {
    ORGANIZATION,
    SITE_NAME,
    absoluteUrl,
    breadcrumbJsonLd,
    formatEuro,
    jsonLd,
    parsePrezzo,
    richTextToPlain,
    truncate,
  } from '$lib/seo';

  export let data: PageData;

  const resolver = richTextResolver();

  // Gli usati non attivi rispondono 404 (vedi +page.ts): qui l'annuncio è sempre disponibile.
  $: c = data.usato.content;
  $: prezzo = parsePrezzo(c.prezzo);
  $: canonical = absoluteUrl(`/usato/${data.usato.slug}`);
  $: cover = c.immagine?.filename;
  $: coverAlt = c.immagine?.alt || c.titolo;

  // Titolo pagina (~60 caratteri): nome + anno, poi il brand.
  $: nome = c.anno ? `${c.titolo} (${c.anno})` : c.titolo;
  $: seoTitle = `${nome} – Usato in vendita`;

  // Description (~155 caratteri) dal sottotitolo + testo dell'annuncio.
  $: plainDescription = richTextToPlain(c.descrizione);
  $: seoDescription = truncate(
    [c.sottotitolo, plainDescription]
      .filter(Boolean)
      .join('. ')
      .replace(/\.\s*\./g, '.')
  );

  $: images = [cover, ...(c.galleria ?? []).map((img) => img.filename)].filter(Boolean) as string[];

  $: specs = [
    { label: 'Marca', value: c.marca },
    { label: 'Anno', value: c.anno },
    { label: 'Prezzo', value: prezzo ? formatEuro(prezzo) : null },
  ].filter((s) => s.value);

  $: structuredData = [
    breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Usato', path: '/usato' },
      { name: c.titolo, path: `/usato/${data.usato.slug}` },
    ]),
    // Product + Offer solo con un prezzo: senza, Google segnala l'elemento come non valido.
    ...(prezzo
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: nome,
            description: truncate(plainDescription || c.sottotitolo || c.titolo, 5000),
            image: images,
            url: canonical,
            ...(c.marca ? { brand: { '@type': 'Brand', name: c.marca } } : {}),
            ...(c.anno ? { productionDate: String(c.anno) } : {}),
            offers: {
              '@type': 'Offer',
              url: canonical,
              price: prezzo,
              priceCurrency: 'EUR',
              itemCondition: 'https://schema.org/UsedCondition',
              availability: 'https://schema.org/InStock',
              seller: ORGANIZATION,
            },
          },
        ]
      : []),
  ];
</script>

<svelte:head>
  <title>{seoTitle} | {SITE_NAME}</title>
  <meta name="description" content={seoDescription} />
  <meta name="keywords" content="usato, rimorchi, trasporti, {c.titolo}" />
  <link rel="canonical" href={canonical} />

  <!-- Open Graph (Facebook, WhatsApp, LinkedIn) -->
  <meta property="og:type" content="product" />
  <meta property="og:site_name" content={SITE_NAME} />
  <meta property="og:locale" content="it_IT" />
  <meta property="og:url" content={canonical} />
  <meta property="og:title" content={seoTitle} />
  <meta property="og:description" content={seoDescription} />
  {#if cover}
    <!-- JPEG: alcune app (es. WhatsApp) non mostrano le anteprime WebP. -->
    <meta property="og:image" content={sbImg(cover, 1200, 630, 'jpeg')} />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content={coverAlt} />
  {/if}
  {#if prezzo}
    <meta property="product:price:amount" content={String(prezzo)} />
    <meta property="product:price:currency" content="EUR" />
    <meta property="product:availability" content="in stock" />
    <meta property="product:condition" content="used" />
  {/if}

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={seoTitle} />
  <meta name="twitter:description" content={seoDescription} />
  {#if cover}
    <meta name="twitter:image" content={sbImg(cover, 1200, 630, 'jpeg')} />
    <meta name="twitter:image:alt" content={coverAlt} />
  {/if}

  {@html jsonLd(structuredData)}
</svelte:head>

<PageHeader
  title={data.usato.content.titolo}
  breadcrumbs={[
    { label: 'Home', href: '/' },
    { label: 'Usato', href: '/usato' },
    { label: data.usato.content.titolo },
  ]}
/>

<div class="container mx-auto px-4 pt-8 pb-16 lg:pt-16">
  <div class="grid grid-cols-12 lg:gap-8">
    <main class="col-span-12 min-w-0 overflow-hidden lg:col-span-9">
      {#if cover}
        <div class="overflow-hidden rounded-xl">
          <img
            src={sbImg(cover, 900, 450)}
            srcset="{sbImg(cover, 600, 300)} 600w, {sbImg(cover, 900, 450)} 900w, {sbImg(
              cover,
              1350,
              675
            )} 1350w"
            sizes="(min-width: 1024px) 70vw, 100vw"
            width="900"
            height="450"
            fetchpriority="high"
            alt={coverAlt}
            class="aspect-2/1 h-auto w-full object-cover"
          />
        </div>
      {/if}

      {#if data.usato.content.sottotitolo}
        <h2 class="my-8 px-2 text-2xl font-semibold text-gray-600">
          {data.usato.content.sottotitolo}
        </h2>
      {/if}

      {#if data.usato.content.descrizione}
        <div class=" mb-8 rounded-xl px-2 lg:py-8">
          <div
            class="prose prose-gray html max-w-none overflow-x-auto text-base leading-relaxed text-gray-700 [&_img]:max-w-full [&_pre]:overflow-x-auto [&_table]:w-full"
          >
            {@html resolver.render(data.usato.content.descrizione)}
          </div>
        </div>
      {/if}

      {#if data.usato.content.galleria && data.usato.content.galleria.length > 0}
        <div class="mb-8">
          <Gallery
            images={data.usato.content.galleria.map((img) => ({
              filename: img.filename,
              alt: img.alt || data.usato.content.titolo,
            }))}
          />
        </div>
      {/if}

      <div class="mt-12 mb-12 flex lg:mb-0">
        <a
          href="/usato"
          class="bg-secondary rounded-xl px-8 py-3 font-semibold text-white shadow-xl transition-all duration-300 hover:scale-105"
        >
          ← Torna all'Usato
        </a>
      </div>
    </main>

    <aside class="col-span-12 flex flex-col gap-6 lg:sticky lg:top-32 lg:col-span-3 lg:self-start">
      {#if specs.length > 0}
        <div class="overflow-hidden rounded-xl bg-white shadow-lg">
          <div class="bg-secondary px-5 py-3">
            <h3 class="text-lg font-bold text-white">Caratteristiche</h3>
          </div>
          <div class="divide-y divide-gray-100 p-4">
            {#each specs as spec}
              <div class="flex justify-between py-2 text-sm">
                <span class="text-gray-500">{spec.label}</span>
                <span class="font-semibold text-gray-800">{spec.value}</span>
              </div>
            {/each}
          </div>
        </div>
      {/if}

      {#if data.latestUsato.length > 0}
        <div class="overflow-hidden rounded-xl bg-white shadow-lg">
          <div class="bg-secondary px-5 py-3">
            <h3 class="text-lg font-bold text-white">Altri Usati</h3>
          </div>
          <div class="divide-y divide-gray-100 p-4">
            {#each data.latestUsato as story}
              <a href="/usato/{story.slug}" class="group flex gap-3 py-3">
                {#if story.content.immagine?.filename}
                  <img
                    src={sbImg(story.content.immagine.filename, 120, 80)}
                    width="120"
                    height="80"
                    loading="lazy"
                    decoding="async"
                    alt={story.content.immagine.alt || story.content.titolo}
                    class="h-16 w-20 shrink-0 rounded object-cover"
                  />
                {/if}
                <div>
                  <p
                    class="group-hover:text-secondary line-clamp-2 text-sm font-semibold text-gray-800 transition-colors"
                  >
                    {story.content.titolo}
                  </p>
                  {#if story.content.marca}
                    <span class="mt-1 inline-block text-xs text-gray-400">
                      {story.content.marca}
                    </span>
                  {/if}
                </div>
              </a>
            {/each}
          </div>
        </div>
      {/if}
    </aside>
  </div>
</div>
<ContactCTA />
