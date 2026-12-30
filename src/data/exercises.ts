import type { ExerciseActivity } from '../types';

// MET estimates referenced from the Compendium of Physical Activities (approximate population averages)
export const EXERCISE_ACTIVITIES: ExerciseActivity[] = [
  { id: 'walking', name: 'Walking', category: 'Walking', metLight: 2.8, metModerate: 3.5, metVigorous: 4.8, description: 'Strolling, brisk walking, or incline walking' },
  { id: 'running', name: 'Running / Jogging', category: 'Running', metLight: 7.0, metModerate: 9.8, metVigorous: 11.8, description: 'Easy jog (8 km/h), steady run (9.7 km/h), or fast pace (11.3+ km/h)' },
  { id: 'cycling', name: 'Cycling', category: 'Cycling', metLight: 4.0, metModerate: 6.8, metVigorous: 10.0, description: 'Leisure ride, moderate commuting, or vigorous cycling' },
  { id: 'swimming', name: 'Swimming', category: 'Swimming', metLight: 4.8, metModerate: 7.0, metVigorous: 9.8, description: 'Relaxed laps, freestyle steady effort, or fast lap swimming' },
  { id: 'yoga', name: 'Yoga', category: 'Yoga', metLight: 2.5, metModerate: 3.3, metVigorous: 4.5, description: 'Restorative stretching, Hatha, or active Vinyasa flow' },
  { id: 'strength', name: 'Strength Training', category: 'Strength', metLight: 3.5, metModerate: 5.0, metVigorous: 6.5, description: 'Resistance machines, free weights, or circuit lifting' },
  { id: 'dancing', name: 'Dancing', category: 'Dancing', metLight: 3.0, metModerate: 5.0, metVigorous: 7.3, description: 'Casual social dance, aerobic dance, or energetic choreography' },
  { id: 'hiking', name: 'Hiking', category: 'Hiking', metLight: 4.5, metModerate: 6.0, metVigorous: 8.0, description: 'Flat trail walk, moderate hills, or steep pack hiking' },
  { id: 'badminton', name: 'Badminton / Racket Sports', category: 'Sports', metLight: 4.5, metModerate: 5.5, metVigorous: 7.0, description: 'Casual rally, steady doubles, or competitive singles' },
  { id: 'football', name: 'Football / Basketball', category: 'Sports', metLight: 5.5, metModerate: 7.5, metVigorous: 9.5, description: 'Pickup game or continuous match play' },
  { id: 'jump-rope', name: 'Jump Rope', category: 'Other', metLight: 8.0, metModerate: 10.0, metVigorous: 12.3, description: 'Steady skipping or high-intensity intervals' },
  { id: 'elliptical', name: 'Elliptical / Stair Climber', category: 'Other', metLight: 4.6, metModerate: 6.0, metVigorous: 8.2, description: 'Low-impact cardio machine workouts' },
];
