CREATE TABLE `productImages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`productId` integer NOT NULL,
	`imageUrl` text NOT NULL,
	`isMain` integer DEFAULT false NOT NULL,
	`order` integer DEFAULT 0 NOT NULL,
	`createdAt` integer NOT NULL
);
