import Image from "next/image";
import { notFound } from "next/navigation";
import { Info } from "lucide-react";

import { BiasMeter } from "@/components/bias-meter";
import { BiasBreakdownRows } from "@/components/bias-breakdown-rows";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import type { BiasLabel, SentimentLabel } from "@/lib/supabase/types";

// TODO: replace with a real Supabase query (article + article_analyses join)
// once the scraping + AI analysis pipeline has produced data. This is
// placeholder data only, used to build out the details page layout.
const SAMPLE_ARTICLE = {
  id: "1",
  title: "El Gobierno anunció cambios en el esquema cambiario",
  category: "Economía",
  region: "Argentina",
  sourceName: "Ámbito Financiero",
  imageUrl: "https://picsum.photos/seed/sesgo-1/1200/675",
  imageCaption: "Sede del Banco Central de la República Argentina, Buenos Aires.",
  publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  readTimeMinutes: 6,
  body: [
    "El Ministerio de Economía confirmó este viernes modificaciones al esquema cambiario vigente, en un intento por reducir la brecha entre el dólar oficial y las cotizaciones paralelas.",
    "Según fuentes oficiales, la medida contempla ajustes graduales en las bandas de flotación y una mayor intervención del Banco Central en el mercado de cambios.",
    "La decisión llega en medio de las negociaciones con el Fondo Monetario Internacional, que había solicitado señales concretas de unificación cambiaria como condición para desembolsos futuros.",
    "Economistas consultados coincidieron en que el anuncio reduce la incertidumbre de corto plazo, aunque advirtieron que la sostenibilidad del esquema dependerá de la acumulación de reservas.",
    "La oposición cuestionó los tiempos del anuncio y pidió mayor información sobre el impacto que la medida podría tener en los precios internos.",
  ],
  analysis: {
    summary:
      "El Gobierno modificó el esquema cambiario para achicar la brecha entre el dólar oficial y los paralelos, en el marco de las negociaciones con el FMI. Economistas remarcan que el resultado dependerá de la acumulación de reservas del Banco Central.",
    sentimentScore: -0.1,
    sentimentLabel: "neutral" as SentimentLabel,
    biasLabel: "centro" as BiasLabel,
    kirchneristaPercentage: 25,
    centroPercentage: 50,
    antikirchneristaPercentage: 25,
    confidence: 0.78,
    framingNotes:
      "La cobertura prioriza declaraciones oficiales y presenta la medida en términos técnicos; incluye una mención breve a las críticas de la oposición sin profundizar en sus argumentos.",
    loadedTerms: ["esquema cambiario", "brecha cambiaria", "señales concretas"],
    disclaimer:
      "Este análisis fue generado por inteligencia artificial y puede contener errores. No debe interpretarse como una evaluación objetiva o definitiva del medio o la noticia.",
  },
};

const BIAS_LABEL_TEXT: Record<BiasLabel, string> = {
  kirchnerista: "Kirchnerista",
  centro: "Centro",
  antikirchnerista: "Antikirchnerista",
  mixed: "Mixto",
  unclear: "Indeterminado",
};

const BIAS_LABEL_COLOR: Record<BiasLabel, string> = {
  kirchnerista: "text-kirchnerista",
  centro: "text-text-primary",
  antikirchnerista: "text-antikirchnerista",
  mixed: "text-text-primary",
  unclear: "text-text-secondary",
};

const SENTIMENT_LABEL_TEXT: Record<SentimentLabel, string> = {
  positive: "Positivo",
  neutral: "Neutral",
  negative: "Negativo",
};

function dominantPercentage(analysis: typeof SAMPLE_ARTICLE.analysis): number {
  return Math.max(
    analysis.kirchneristaPercentage,
    analysis.centroPercentage,
    analysis.antikirchneristaPercentage,
  );
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}

// The summary is stored as a single neutral-summary string (AGENTS.md
// section 19); split into sentences only for bullet-point presentation.
function splitIntoSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

export default async function NoticiaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id !== SAMPLE_ARTICLE.id) {
    notFound();
  }

  const article = SAMPLE_ARTICLE;
  const { analysis } = article;
  const summaryPoints = splitIntoSentences(analysis.summary);

  return (
    <div className="flex flex-1 flex-col bg-background">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[1280px] px-6 py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px] xl:gap-12">
          <article>
            <p className="text-xs text-text-secondary">
              <span className="font-medium text-text-primary">{article.category}</span> •{" "}
              {article.region}
            </p>
            <h1 className="mt-2 mb-4 text-[32px] leading-[1.2] font-bold text-text-primary">
              {article.title}
            </h1>
            <p className="mb-6 border-b border-border pb-4 text-sm text-text-secondary">
              {article.sourceName} · {formatDate(article.publishedAt)} ·{" "}
              {article.readTimeMinutes} min de lectura
            </p>

            <figure className="mb-8">
              <div className="relative aspect-video w-full overflow-hidden rounded-lg">
                <Image
                  src={article.imageUrl}
                  alt={article.title}
                  fill
                  priority
                  className="object-cover"
                  sizes="(min-width: 1024px) 800px, 100vw"
                />
              </div>
              <figcaption className="mt-2 text-xs text-text-secondary">
                {article.imageCaption}
              </figcaption>
            </figure>

            <Card className="mb-8">
              <CardHeader className="mb-3">
                <CardTitle className="flex items-center gap-1.5 text-sm">
                  Distribución de sesgo
                  <Info className="size-3.5 text-text-secondary" />
                </CardTitle>
              </CardHeader>
              <BiasMeter
                showLegend={false}
                kirchneristaPercentage={analysis.kirchneristaPercentage}
                centroPercentage={analysis.centroPercentage}
                antikirchneristaPercentage={analysis.antikirchneristaPercentage}
              />
              <p className="mt-2 text-xs text-text-secondary">
                Análisis estimado por IA · Confianza {Math.round(analysis.confidence * 100)}%
              </p>
            </Card>

            {article.body.map((paragraph, index) => (
              <p key={index} className="mb-5 text-base leading-relaxed text-text-primary">
                {paragraph}
              </p>
            ))}
          </article>

          <aside className="flex flex-col gap-6 lg:sticky lg:top-6 lg:self-start">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-1.5">
                  Análisis de sesgo
                  <Info className="size-3.5 text-text-secondary" />
                </CardTitle>
              </CardHeader>

              <p className="text-xs text-text-secondary">Sesgo estimado</p>
              <p className={`text-2xl font-bold ${BIAS_LABEL_COLOR[analysis.biasLabel]}`}>
                {BIAS_LABEL_TEXT[analysis.biasLabel]} {dominantPercentage(analysis)}%
              </p>
              <p className="mt-1 text-xs text-text-secondary">
                Basado en el texto completo del artículo
              </p>

              <div className="mt-4 border-t border-border pt-4">
                <BiasBreakdownRows
                  kirchneristaPercentage={analysis.kirchneristaPercentage}
                  centroPercentage={analysis.centroPercentage}
                  antikirchneristaPercentage={analysis.antikirchneristaPercentage}
                />
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-sm">
                <span className="text-text-secondary">Confianza</span>
                <span className="font-medium text-text-primary">
                  {Math.round(analysis.confidence * 100)}%
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-text-secondary">Tono</span>
                <span className="font-medium text-text-primary">
                  {SENTIMENT_LABEL_TEXT[analysis.sentimentLabel]}
                </span>
              </div>

              <p className="mt-4 text-sm text-text-primary">{analysis.framingNotes}</p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {analysis.loadedTerms.map((term) => (
                  <Badge key={term} variant="secondary" className="text-xs">
                    {term}
                  </Badge>
                ))}
              </div>

              <p className="mt-4 border-t border-border pt-4 text-xs text-text-secondary">
                {analysis.disclaimer}
              </p>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-1.5">
                  Resumen (IA)
                  <Info className="size-3.5 text-text-secondary" />
                </CardTitle>
              </CardHeader>
              <p className="mb-3 text-xs text-text-secondary">
                Generado el {formatDate(article.publishedAt)}
              </p>
              <ul className="list-disc space-y-2 pl-4 text-sm text-text-primary marker:text-text-secondary">
                {summaryPoints.map((point, index) => (
                  <li key={index}>{point}</li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-text-secondary">
                Los resúmenes generados por IA pueden contener errores.
              </p>
            </Card>
          </aside>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
