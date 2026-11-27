CREATE TABLE `attempt_mistakes` (
	`attempt_id` integer NOT NULL,
	`mistake_id` text NOT NULL,
	PRIMARY KEY(`attempt_id`, `mistake_id`),
	FOREIGN KEY (`attempt_id`) REFERENCES `attempts`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `attempt_mistakes_mistake_idx` ON `attempt_mistakes` (`mistake_id`);--> statement-breakpoint
CREATE TABLE `attempts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`problem_id` integer NOT NULL,
	`type` text NOT NULL,
	`outcome` text,
	`date` text NOT NULL,
	`time_taken_min` integer,
	`notes` text DEFAULT '' NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`problem_id`) REFERENCES `problems`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `attempts_problem_date_idx` ON `attempts` (`problem_id`,`date`);--> statement-breakpoint
CREATE INDEX `attempts_date_idx` ON `attempts` (`date`);--> statement-breakpoint
CREATE INDEX `attempts_type_idx` ON `attempts` (`type`);--> statement-breakpoint
CREATE TABLE `contests` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`platform` text NOT NULL,
	`name` text NOT NULL,
	`url` text,
	`date` text NOT NULL,
	`is_rated` integer DEFAULT true NOT NULL,
	`rank` integer,
	`rating_before` integer,
	`rating_after` integer,
	`problems_total` integer,
	`notes_md` text DEFAULT '' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `problem_patterns` (
	`problem_id` integer NOT NULL,
	`pattern_id` text NOT NULL,
	PRIMARY KEY(`problem_id`, `pattern_id`),
	FOREIGN KEY (`problem_id`) REFERENCES `problems`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `problem_patterns_pattern_idx` ON `problem_patterns` (`pattern_id`);--> statement-breakpoint
CREATE TABLE `problem_tags` (
	`problem_id` integer NOT NULL,
	`tag` text NOT NULL,
	PRIMARY KEY(`problem_id`, `tag`),
	FOREIGN KEY (`problem_id`) REFERENCES `problems`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `problem_tags_tag_idx` ON `problem_tags` (`tag`);--> statement-breakpoint
CREATE TABLE `problems` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`url` text,
	`platform` text NOT NULL,
	`external_id` text,
	`difficulty_label` text,
	`rating` integer,
	`source` text DEFAULT 'practice' NOT NULL,
	`contest_id` integer,
	`contest_result` text,
	`revision_status` text DEFAULT 'none' NOT NULL,
	`board_position` real DEFAULT 0 NOT NULL,
	`revision_status_changed_at` text,
	`key_insight` text DEFAULT '' NOT NULL,
	`notes_md` text DEFAULT '' NOT NULL,
	`is_starred` integer DEFAULT false NOT NULL,
	`first_solved_on` text,
	`last_activity_on` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`contest_id`) REFERENCES `contests`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `problems_url_unique` ON `problems` (`url`);--> statement-breakpoint
CREATE INDEX `problems_platform_idx` ON `problems` (`platform`);--> statement-breakpoint
CREATE INDEX `problems_board_idx` ON `problems` (`revision_status`,`board_position`);--> statement-breakpoint
CREATE INDEX `problems_first_solved_idx` ON `problems` (`first_solved_on`);--> statement-breakpoint
CREATE INDEX `problems_last_activity_idx` ON `problems` (`last_activity_on`);--> statement-breakpoint
CREATE INDEX `problems_contest_idx` ON `problems` (`contest_id`);--> statement-breakpoint
CREATE TABLE `solutions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`problem_id` integer NOT NULL,
	`title` text NOT NULL,
	`language` text DEFAULT 'cpp' NOT NULL,
	`time_complexity` text DEFAULT '' NOT NULL,
	`space_complexity` text DEFAULT '' NOT NULL,
	`body_md` text DEFAULT '' NOT NULL,
	`position` integer NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`problem_id`) REFERENCES `problems`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `solutions_problem_idx` ON `solutions` (`problem_id`,`position`);--> statement-breakpoint
CREATE TABLE `todos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`text` text NOT NULL,
	`done` integer DEFAULT false NOT NULL,
	`done_at` text,
	`position` real NOT NULL,
	`problem_id` integer,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`problem_id`) REFERENCES `problems`(`id`) ON UPDATE no action ON DELETE set null
);
