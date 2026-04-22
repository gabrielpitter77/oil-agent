-- CreateTable
CREATE TABLE "reports" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "filename" TEXT NOT NULL,
    "chassi" TEXT,
    "frota" TEXT,
    "unidade" TEXT,
    "equipamento" TEXT NOT NULL,
    "dataAmostra" TEXT,
    "laboratorio" TEXT,
    "statusGeral" TEXT NOT NULL,
    "resumo" TEXT NOT NULL,
    "resultJson" JSONB NOT NULL,

    CONSTRAINT "reports_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "reports_chassi_idx" ON "reports"("chassi");
CREATE INDEX "reports_frota_idx"  ON "reports"("frota");
CREATE INDEX "reports_unidade_idx" ON "reports"("unidade");
