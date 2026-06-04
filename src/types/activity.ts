export type ActivityType =
  | 'habit_complete'
  | 'habit_uncomplete'
  | 'habit_pause'
  | 'habit_resume'
  | 'habit_archive'
  | 'habit_restore'
  | 'habit_trash'
  | 'habit_delete'
  | 'habit_edit'
  | 'habit_duplicate'
  | 'habit_template'
  | 'xp_earn'
  | 'xp_spend'
  | 'challenge_complete'
  | 'achievement_unlock'
  | 'goal_complete'
  | 'perfect_day';

export interface ActivityEntry {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  icon: string;
  xp?: number;
  createdAt: string;
}
