import type { PageLoad } from './$types';

export interface ArticoloContent {
  tag: string;
  _uid: string;
  titolo: string;
  sottotitolo?: string;
  abstract: string;
  galleria: Immagine[];
  immagine: Immagine;
  component: string;
  descrizione: any;
  video?: Immagine | null; // campo asset Storyblok: l'URL è in `filename`
  _editable?: string;
}

export interface Immagine {
  id: number;
  alt: string;
  name: string;
  focus: string;
  title: string;
  source: string;
  filename: string;
  copyright: string;
  fieldtype: string;
  meta_data: any;
  is_external_url: boolean;
}

export const load: PageLoad = async ({ parent }) => {
  const { storyblokAPI } = await parent();

  interface ArticoloStory {
    name: string;
    slug: string;
    content: ArticoloContent;
  }

  const [response, accessoriResponse, usatoResponse] = await Promise.all([
    storyblokAPI.get('cdn/stories', {
      version: 'draft',
      per_page: 40,
      filter_query: {
        component: {
          in: 'articolo',
        },
      },
    }),
    storyblokAPI.get('cdn/stories', {
      version: 'draft',
      per_page: 4,
      sort_by: 'published_at:desc',
      filter_query: {
        component: {
          in: 'Accessori',
        },
        attivo: {
          is: true,
        },
      },
    }),
    storyblokAPI.get('cdn/stories', {
      version: 'draft',
      per_page: 4,
      sort_by: 'published_at:desc',
      filter_query: {
        component: {
          in: 'Usato',
        },
        attivo: {
          is: true,
        },
      },
    }),
  ]);

  return {
    stories: response.data.stories as ArticoloStory[],
    latestAccessori: accessoriResponse.data.stories,
    latestUsato: usatoResponse.data.stories,
  };
};
