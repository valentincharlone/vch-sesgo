import { Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { NewsCard } from "@/components/news-card";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const CATEGORIES = ["Política", "Economía", "Deportes", "Más"];

// TODO: replace with a real Supabase query (analyzed articles) once the
// scraping + AI analysis pipeline has produced data. This is placeholder
// data only, used to build out the design system's card layout.
const SAMPLE_ARTICLES = [
  {
    id: "1",
    title: "El Gobierno anunció cambios en el esquema cambiario",
    imageUrl: "https://picsum.photos/seed/sesgo-1/640/480",
    category: "Economía",
    region: "Argentina",
    description:
      "La medida busca contener la brecha entre el dólar oficial y los paralelos en medio de la negociación con el FMI.",
    publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    readTimeMinutes: 6,
    kirchneristaPercentage: 25,
    centroPercentage: 50,
    antikirchneristaPercentage: 25,
  },
  {
    id: "2",
    title: "Diputados debate el proyecto de reforma laboral",
    imageUrl: "https://picsum.photos/seed/sesgo-2/640/480",
    category: "Política",
    region: "Argentina",
    description:
      "El oficialismo busca los votos necesarios mientras la oposición presenta modificaciones al texto original.",
    publishedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    readTimeMinutes: 8,
    kirchneristaPercentage: 40,
    centroPercentage: 30,
    antikirchneristaPercentage: 30,
  },
  {
    id: "3",
    title: "La Selección se prepara para las Eliminatorias",
    imageUrl: "https://picsum.photos/seed/sesgo-3/640/480",
    category: "Deportes",
    region: "Argentina",
    description:
      "El cuerpo técnico confirmó la lista de convocados para los próximos partidos en Sudamérica.",
    publishedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    readTimeMinutes: 4,
    kirchneristaPercentage: 10,
    centroPercentage: 80,
    antikirchneristaPercentage: 10,
  },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-background">
      <SiteHeader />

      <div className="mx-auto flex w-full max-w-[1280px] flex-wrap gap-2 px-6">
        {CATEGORIES.map((category) => (
          <Badge key={category} variant="secondary" className="h-7 gap-1 px-3 text-sm">
            {category}
            <Plus className="size-3.5" />
          </Badge>
        ))}
      </div>

      <main className="mx-auto w-full max-w-[1280px] px-6 py-8">
        <h2 className="mb-4 text-2xl font-semibold text-text-primary">Noticias principales</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SAMPLE_ARTICLES.map((article) => (
            <NewsCard key={article.id} {...article} />
          ))}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
