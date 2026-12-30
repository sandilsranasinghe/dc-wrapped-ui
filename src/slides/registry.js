import { TopTournamentsSlide } from './TopTournamentsSlide';
import { RivalsSlide } from './RivalsSlide';
import { PeopleTab } from './PeopleTab';
import { GrowthSlide } from './GrowthSlide';
import { ClosingSlide, DebaterCardSlide, JudgeCardSlide } from './cards';
import {
  FurthestSlide, MinutesSlide, ProgressSlide, RankSlide, RoundsSlide, WelcomeSlide, WinRateSlide,
} from './debater';
import {
  ThemeSlide, EdgeSlide, LeagueSlide, ScoresheetSlide, SeatSlide, WinsSlide,
} from './insights';
import {
  JudgeActivitySlide, JudgeCategoriesSlide, JudgeDecidesSlide, JudgeFavouriteSlide, JudgeHarshnessSlide,
  JudgePanelSlide, JudgePositionsSlide, JudgeRoundsSlide, JudgeWelcomeSlide,
} from './judge';

// Patterns follow slide types because the available statistics vary by debater.
export const SLIDES = {
  welcome: { Component: WelcomeSlide, pattern: 'dots' },
  rounds: { Component: RoundsSlide, pattern: 'dots' },
  minutes: { Component: MinutesSlide, pattern: 'grid' },
  'win-rate': { Component: WinRateSlide, pattern: 'dither' },
  theme: { Component: ThemeSlide, pattern: 'crosses' },
  furthest: { Component: FurthestSlide, pattern: 'crosses' },
  rank: { Component: RankSlide, pattern: 'scanlines' },
  progress: { Component: ProgressSlide, pattern: 'grid' },
  scoresheet: { Component: ScoresheetSlide, pattern: 'scanlines' },
  edge: { Component: EdgeSlide, pattern: 'dots' },
  wins: { Component: WinsSlide, pattern: 'scanlines' },
  'top-tournaments': { Component: TopTournamentsSlide, pattern: 'scanlines' },
  seat: { Component: SeatSlide, pattern: 'dither' },
  growth: { Component: GrowthSlide, pattern: 'grid' },
  partners: { Component: PeopleTab, pattern: 'dots' },
  opponents: { Component: RivalsSlide, pattern: 'dots' },
  league: { Component: LeagueSlide, pattern: 'crosses' },
  'debater-card': { Component: DebaterCardSlide, pattern: 'dither' },
  closing: { Component: ClosingSlide, pattern: 'dots' },
  'judge-welcome': { Component: JudgeWelcomeSlide, pattern: 'dots' },
  'judge-rounds': { Component: JudgeRoundsSlide },
  'judge-activity': { Component: JudgeActivitySlide },
  'judge-favourite': { Component: JudgeFavouriteSlide },
  'judge-positions': { Component: JudgePositionsSlide },
  'judge-harshness': { Component: JudgeHarshnessSlide },
  'judge-categories': { Component: JudgeCategoriesSlide },
  'judge-decides': { Component: JudgeDecidesSlide, pattern: 'dots' },
  'judge-panel': { Component: JudgePanelSlide },
  'judge-card': { Component: JudgeCardSlide },
};
