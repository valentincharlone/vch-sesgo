import Link from "next/link";
import Image from "next/image";
import { Bookmark, Clock, Info } from "lucide-react";

import { BiasMeter } from "@/components/bias-meter";

interface NewsCardProps {
  id: string;
  title: string;
  imageUrl: string;
  category: string;
  region: string;
  description: string;
  publishedAt: string;
  readTimeMinutes: number;
  kirchneristaPercentage: number;
  centroPercentage: number;
  antikirchneristaPercentage: number;
}

function formatRelativeTime(publishedAt: string): string {
  const diffMs = Date.now() - new Date(publishedAt).getTime();
  const hours = Math.max(1, Math.round(diffMs / (1000 * 60 * 60)));
  if (hours < 24) return `hace ${hours}h`;
  return `hace ${Math.round(hours / 24)}d`;
}

export function NewsCard({
  id,
  title,
  imageUrl,
  category,
  region,
  description,
  publishedAt,
  readTimeMinutes,
  kirchneristaPercentage,
  centroPercentage,
  antikirchneristaPercentage,
}: NewsCardProps) {
  return (
    <Link
      href={`/noticia/${id}`}
      className="flex flex-col overflow-hidden rounded-lg border border-border bg-background shadow-sm transition-shadow hover:shadow-md"
    >
      <article className="flex flex-1 flex-col">
        <div className="relative h-44 w-full">
          <Image src={imageUrl} alt={title} fill className="object-cover" />
          <div className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-background/90">
            <Info className="size-3.5 text-text-secondary" />
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4">
          <p className="text-xs text-text-secondary">
            {category} • {region}
          </p>
          <h3 className="line-clamp-2 text-lg font-semibold text-text-primary">{title}</h3>
          <p className="line-clamp-2 text-sm text-text-secondary">{description}</p>
          <BiasMeter
            size="compact"
            kirchneristaPercentage={kirchneristaPercentage}
            centroPercentage={centroPercentage}
            antikirchneristaPercentage={antikirchneristaPercentage}
          />
          <div className="mt-1 flex items-center gap-4 text-xs text-text-secondary">
            <span className="flex items-center gap-1">
              <Clock className="size-3.5" />
              {formatRelativeTime(publishedAt)}
            </span>
            <span className="flex items-center gap-1">
              <Bookmark className="size-3.5" />
              {readTimeMinutes} min de lectura
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
