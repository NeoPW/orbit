ALTER TABLE `exercises` ADD `equipment` text;--> statement-breakpoint
ALTER TABLE `exercises` ADD `bar_kg` real;--> statement-breakpoint
ALTER TABLE `session_exercises` ADD `plan` text;--> statement-breakpoint
ALTER TABLE `session_sets` ADD `warmup` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `workouts` ADD `plan` text;--> statement-breakpoint
ALTER TABLE `workouts` ADD `days` text;