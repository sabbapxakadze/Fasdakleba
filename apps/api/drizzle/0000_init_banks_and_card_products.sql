CREATE TABLE "bank" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name_ka" text NOT NULL,
	"name_en" text NOT NULL,
	"data_permission" text DEFAULT 'none' NOT NULL,
	"is_sample" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bank_slug_unique" UNIQUE("slug"),
	CONSTRAINT "bank_data_permission_check" CHECK ("bank"."data_permission" in ('none','asked','granted','refused'))
);
--> statement-breakpoint
CREATE TABLE "card_product" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"bank_id" uuid NOT NULL,
	"name_ka" text NOT NULL,
	"name_en" text NOT NULL,
	"network" text NOT NULL,
	"kind" text NOT NULL,
	"tier_rank" smallint NOT NULL,
	"is_sample" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "card_product_slug_unique" UNIQUE("slug"),
	CONSTRAINT "card_product_network_check" CHECK ("card_product"."network" in ('visa','mastercard','other')),
	CONSTRAINT "card_product_kind_check" CHECK ("card_product"."kind" in ('debit','credit')),
	CONSTRAINT "card_product_tier_rank_check" CHECK ("card_product"."tier_rank" >= 1)
);
--> statement-breakpoint
ALTER TABLE "card_product" ADD CONSTRAINT "card_product_bank_id_bank_id_fk" FOREIGN KEY ("bank_id") REFERENCES "public"."bank"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "card_product_bank_id_idx" ON "card_product" USING btree ("bank_id");