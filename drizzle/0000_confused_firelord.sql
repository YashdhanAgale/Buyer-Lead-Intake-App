CREATE TABLE "buyer_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"buyerId" uuid NOT NULL,
	"changedBy" uuid NOT NULL,
	"changedAt" timestamp DEFAULT now() NOT NULL,
	"diff" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "buyers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"fullName" varchar(80) NOT NULL,
	"email" varchar(120),
	"phone" varchar(15) NOT NULL,
	"city" varchar(20) NOT NULL,
	"propertyType" varchar(20) NOT NULL,
	"bhk" varchar(10),
	"purpose" varchar(10) NOT NULL,
	"budgetMin" integer,
	"budgetMax" integer,
	"timeline" varchar(10) NOT NULL,
	"source" varchar(20) NOT NULL,
	"status" varchar(20) DEFAULT 'New',
	"notes" text,
	"tags" text[],
	"ownerId" uuid NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
