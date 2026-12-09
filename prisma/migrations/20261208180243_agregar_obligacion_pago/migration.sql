-- CreateEnum
CREATE TYPE "ConceptoObligacion" AS ENUM ('MATRICULA', 'INSCRIPCION', 'MENSUALIDAD', 'OTRO');

-- CreateEnum
CREATE TYPE "EstadoObligacion" AS ENUM ('PENDIENTE', 'PAGADO', 'VENCIDO', 'ANULADO');

-- CreateEnum
CREATE TYPE "MetodoPago" AS ENUM ('PASARELA', 'EFECTIVO', 'TRANSFERENCIA');

-- CreateEnum
CREATE TYPE "EstadoValidacionPago" AS ENUM ('PENDIENTE', 'APROBADO', 'RECHAZADO');

-- CreateTable
CREATE TABLE "obligaciones" (
    "id" SERIAL NOT NULL,
    "id_estudiante" INTEGER NOT NULL,
    "concepto" "ConceptoObligacion" NOT NULL,
    "descripcion" TEXT NOT NULL,
    "monto" DECIMAL(10,2) NOT NULL,
    "fecha_emision" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_vencimiento" DATE NOT NULL,
    "estado" "EstadoObligacion" NOT NULL DEFAULT 'PENDIENTE',

    CONSTRAINT "obligaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pagos" (
    "id" SERIAL NOT NULL,
    "id_obligacion" INTEGER NOT NULL,
    "monto" DECIMAL(10,2) NOT NULL,
    "metodo_pago" "MetodoPago" NOT NULL,
    "estado_validacion" "EstadoValidacionPago" NOT NULL DEFAULT 'PENDIENTE',
    "fecha_pago" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_validado_por" INTEGER,
    "fecha_validacion" TIMESTAMP(3),
    "referencia" TEXT,

    CONSTRAINT "pagos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pagos_id_obligacion_key" ON "pagos"("id_obligacion");

-- AddForeignKey
ALTER TABLE "obligaciones" ADD CONSTRAINT "obligaciones_id_estudiante_fkey" FOREIGN KEY ("id_estudiante") REFERENCES "estudiantes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagos" ADD CONSTRAINT "pagos_id_obligacion_fkey" FOREIGN KEY ("id_obligacion") REFERENCES "obligaciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagos" ADD CONSTRAINT "pagos_id_validado_por_fkey" FOREIGN KEY ("id_validado_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;
