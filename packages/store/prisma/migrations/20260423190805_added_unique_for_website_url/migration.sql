/*
  Warnings:

  - A unique constraint covering the columns `[url,user_id]` on the table `Website` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Website_url_user_id_key" ON "Website"("url", "user_id");
