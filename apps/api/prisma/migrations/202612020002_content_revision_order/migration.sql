-- Keep draft ordering separate from the published ordering.
ALTER TABLE "ContentRevision" ADD COLUMN "sort_order" INTEGER NOT NULL DEFAULT 0;
