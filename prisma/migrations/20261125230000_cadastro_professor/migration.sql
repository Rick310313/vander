-- Cadastro de professores pelo link: foto, graduação informada e login por CPF.
ALTER TABLE "User" ADD COLUMN "photoUrl" TEXT;
ALTER TABLE "User" ADD COLUMN "graduationTitle" TEXT;

-- CPF passa a ser guardado só com números e não pode repetir.
UPDATE "User" SET "cpf" = NULLIF(regexp_replace("cpf", '\D', '', 'g'), '') WHERE "cpf" IS NOT NULL;
-- Se houver CPF repetido, mantém no cadastro mais antigo.
UPDATE "User" u SET "cpf" = NULL WHERE u."cpf" IS NOT NULL AND EXISTS (
  SELECT 1 FROM "User" o WHERE o."cpf" = u."cpf" AND (o."createdAt" < u."createdAt" OR (o."createdAt" = u."createdAt" AND o."id" < u."id")));
CREATE UNIQUE INDEX "User_cpf_key" ON "User"("cpf");
