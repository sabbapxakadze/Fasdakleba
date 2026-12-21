CREATE TABLE "offer_eligibility" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"offer_id" uuid NOT NULL,
	"rule_type" text NOT NULL,
	"card_product_id" uuid,
	"network" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "offer_eligibility_unique" UNIQUE NULLS NOT DISTINCT("offer_id","rule_type","card_product_id","network"),
	CONSTRAINT "offer_eligibility_rule_type_check" CHECK ("offer_eligibility"."rule_type" in ('card_product','bank_cards','network')),
	CONSTRAINT "offer_eligibility_shape_check" CHECK (("offer_eligibility"."rule_type" = 'card_product' and "offer_eligibility"."card_product_id" is not null and "offer_eligibility"."network" is null) or ("offer_eligibility"."rule_type" = 'bank_cards' and "offer_eligibility"."card_product_id" is null and "offer_eligibility"."network" is null) or ("offer_eligibility"."rule_type" = 'network' and "offer_eligibility"."network" is not null and "offer_eligibility"."card_product_id" is null)),
	CONSTRAINT "offer_eligibility_network_check" CHECK ("offer_eligibility"."network" is null or "offer_eligibility"."network" in ('visa','mastercard','other'))
);
--> statement-breakpoint
CREATE TABLE "offer" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"bank_id" uuid NOT NULL,
	"merchant_id" uuid NOT NULL,
	"title_ka" text NOT NULL,
	"title_en" text,
	"conditions_ka" text,
	"conditions_en" text,
	"benefit_type" text NOT NULL,
	"benefit_value" numeric(5, 2),
	"max_benefit_gel" numeric(10, 2),
	"min_spend_gel" numeric(10, 2),
	"channel" text NOT NULL,
	"valid_from" date,
	"valid_to" date,
	"source_url" text NOT NULL,
	"last_verified_at" timestamp with time zone NOT NULL,
	"is_sample" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "offer_slug_unique" UNIQUE("slug"),
	CONSTRAINT "offer_benefit_type_check" CHECK ("offer"."benefit_type" in ('cashback_percent','discount_percent','other')),
	CONSTRAINT "offer_channel_check" CHECK ("offer"."channel" in ('in_store','online','both','unknown')),
	CONSTRAINT "offer_benefit_value_check" CHECK (("offer"."benefit_type" = 'other' and "offer"."benefit_value" is null) or ("offer"."benefit_type" in ('cashback_percent', 'discount_percent') and "offer"."benefit_value" is not null and "offer"."benefit_value" > 0 and "offer"."benefit_value" <= 100)),
	CONSTRAINT "offer_max_benefit_check" CHECK ("offer"."max_benefit_gel" is null or "offer"."max_benefit_gel" > 0),
	CONSTRAINT "offer_min_spend_check" CHECK ("offer"."min_spend_gel" is null or "offer"."min_spend_gel" >= 0),
	CONSTRAINT "offer_valid_range_check" CHECK ("offer"."valid_from" is null or "offer"."valid_to" is null or "offer"."valid_to" >= "offer"."valid_from"),
	CONSTRAINT "offer_source_url_check" CHECK ("offer"."source_url" ~ '^https?://')
);
--> statement-breakpoint
ALTER TABLE "offer_eligibility" ADD CONSTRAINT "offer_eligibility_offer_id_offer_id_fk" FOREIGN KEY ("offer_id") REFERENCES "public"."offer"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offer_eligibility" ADD CONSTRAINT "offer_eligibility_card_product_id_card_product_id_fk" FOREIGN KEY ("card_product_id") REFERENCES "public"."card_product"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offer" ADD CONSTRAINT "offer_bank_id_bank_id_fk" FOREIGN KEY ("bank_id") REFERENCES "public"."bank"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offer" ADD CONSTRAINT "offer_merchant_id_merchant_id_fk" FOREIGN KEY ("merchant_id") REFERENCES "public"."merchant"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "offer_eligibility_card_product_id_idx" ON "offer_eligibility" USING btree ("card_product_id");--> statement-breakpoint
CREATE INDEX "offer_bank_id_idx" ON "offer" USING btree ("bank_id");--> statement-breakpoint
CREATE INDEX "offer_merchant_id_idx" ON "offer" USING btree ("merchant_id");