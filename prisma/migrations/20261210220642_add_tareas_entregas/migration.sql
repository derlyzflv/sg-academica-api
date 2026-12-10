-- CreateTable
CREATE TABLE "tareas" (
    "id" SERIAL NOT NULL,
    "id_grupo" INTEGER NOT NULL,
    "titulo" TEXT NOT NULL,
    "instrucciones" TEXT NOT NULL,
    "puntaje_maximo" DECIMAL(5,2) NOT NULL,
    "fecha_publicacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_limite" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tareas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "entregas" (
    "id" SERIAL NOT NULL,
    "id_tarea" INTEGER NOT NULL,
    "id_estudiante" INTEGER NOT NULL,
    "contenido_texto" TEXT,
    "archivo_url" TEXT,
    "fecha_entrega" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "calificacion" DECIMAL(5,2),
    "comentario_docente" TEXT,
    "fecha_calificacion" TIMESTAMP(3),

    CONSTRAINT "entregas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "entregas_id_tarea_id_estudiante_key" ON "entregas"("id_tarea", "id_estudiante");

-- AddForeignKey
ALTER TABLE "tareas" ADD CONSTRAINT "tareas_id_grupo_fkey" FOREIGN KEY ("id_grupo") REFERENCES "grupos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entregas" ADD CONSTRAINT "entregas_id_tarea_fkey" FOREIGN KEY ("id_tarea") REFERENCES "tareas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entregas" ADD CONSTRAINT "entregas_id_estudiante_fkey" FOREIGN KEY ("id_estudiante") REFERENCES "estudiantes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
