import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  buildCrackReportMetadata,
  getGameCrackReportData,
  GameCrackStatusReport,
} from 'src/components/games/crack-status-report';

export const revalidate = 300;

interface Props {
  params: Promise<{ slug: string }> | { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return buildCrackReportMetadata(slug, 'crack-status');
}

export default async function GameCrackStatusPage({ params }: Props) {
  const { slug } = await params;
  const game = await getGameCrackReportData(slug);

  if (!game) {
    notFound();
  }

  return <GameCrackStatusReport game={game} routeType="crack-status" />;
}
