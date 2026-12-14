--
-- PostgreSQL database dump
--

\restrict HiteA7pd5DYOTqnakxsYaq95X3TKAKf65cbUZqhNtskJZEwPW0V83aHcx95BkqU

-- Dumped from database version 18.4
-- Dumped by pg_dump version 18.4

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.usuarios DROP CONSTRAINT IF EXISTS usuarios_id_aprobado_por_fkey;
ALTER TABLE IF EXISTS ONLY public.tareas DROP CONSTRAINT IF EXISTS tareas_id_grupo_fkey;
ALTER TABLE IF EXISTS ONLY public.pagos DROP CONSTRAINT IF EXISTS pagos_id_validado_por_fkey;
ALTER TABLE IF EXISTS ONLY public.pagos DROP CONSTRAINT IF EXISTS pagos_id_obligacion_fkey;
ALTER TABLE IF EXISTS ONLY public.obligaciones DROP CONSTRAINT IF EXISTS obligaciones_id_inscripcion_fkey;
ALTER TABLE IF EXISTS ONLY public.obligaciones DROP CONSTRAINT IF EXISTS obligaciones_id_estudiante_fkey;
ALTER TABLE IF EXISTS ONLY public.matriculas DROP CONSTRAINT IF EXISTS matriculas_id_periodo_fkey;
ALTER TABLE IF EXISTS ONLY public.matriculas DROP CONSTRAINT IF EXISTS matriculas_id_estudiante_fkey;
ALTER TABLE IF EXISTS ONLY public.inscripciones DROP CONSTRAINT IF EXISTS inscripciones_id_matricula_fkey;
ALTER TABLE IF EXISTS ONLY public.inscripciones DROP CONSTRAINT IF EXISTS inscripciones_id_grupo_fkey;
ALTER TABLE IF EXISTS ONLY public.horarios DROP CONSTRAINT IF EXISTS horarios_id_grupo_fkey;
ALTER TABLE IF EXISTS ONLY public.grupos DROP CONSTRAINT IF EXISTS grupos_id_periodo_fkey;
ALTER TABLE IF EXISTS ONLY public.grupos DROP CONSTRAINT IF EXISTS grupos_id_materia_fkey;
ALTER TABLE IF EXISTS ONLY public.grupos DROP CONSTRAINT IF EXISTS grupos_id_docente_fkey;
ALTER TABLE IF EXISTS ONLY public.estudiantes DROP CONSTRAINT IF EXISTS estudiantes_id_tutor_fkey;
ALTER TABLE IF EXISTS ONLY public.estudiantes DROP CONSTRAINT IF EXISTS estudiantes_id_fkey;
ALTER TABLE IF EXISTS ONLY public.entregas DROP CONSTRAINT IF EXISTS entregas_id_tarea_fkey;
ALTER TABLE IF EXISTS ONLY public.entregas DROP CONSTRAINT IF EXISTS entregas_id_estudiante_fkey;
ALTER TABLE IF EXISTS ONLY public.docentes DROP CONSTRAINT IF EXISTS docentes_id_fkey;
DROP INDEX IF EXISTS public.usuarios_email_key;
DROP INDEX IF EXISTS public.pagos_id_obligacion_key;
DROP INDEX IF EXISTS public.matriculas_id_estudiante_id_periodo_key;
DROP INDEX IF EXISTS public.estudiantes_codigo_matricula_key;
DROP INDEX IF EXISTS public.entregas_id_tarea_id_estudiante_key;
ALTER TABLE IF EXISTS ONLY public.usuarios DROP CONSTRAINT IF EXISTS usuarios_pkey;
ALTER TABLE IF EXISTS ONLY public.tutores DROP CONSTRAINT IF EXISTS tutores_pkey;
ALTER TABLE IF EXISTS ONLY public.tareas DROP CONSTRAINT IF EXISTS tareas_pkey;
ALTER TABLE IF EXISTS ONLY public.periodos DROP CONSTRAINT IF EXISTS periodos_pkey;
ALTER TABLE IF EXISTS ONLY public.pagos DROP CONSTRAINT IF EXISTS pagos_pkey;
ALTER TABLE IF EXISTS ONLY public.obligaciones DROP CONSTRAINT IF EXISTS obligaciones_pkey;
ALTER TABLE IF EXISTS ONLY public.matriculas DROP CONSTRAINT IF EXISTS matriculas_pkey;
ALTER TABLE IF EXISTS ONLY public.materias DROP CONSTRAINT IF EXISTS materias_pkey;
ALTER TABLE IF EXISTS ONLY public.inscripciones DROP CONSTRAINT IF EXISTS inscripciones_pkey;
ALTER TABLE IF EXISTS ONLY public.horarios DROP CONSTRAINT IF EXISTS horarios_pkey;
ALTER TABLE IF EXISTS ONLY public.grupos DROP CONSTRAINT IF EXISTS grupos_pkey;
ALTER TABLE IF EXISTS ONLY public.estudiantes DROP CONSTRAINT IF EXISTS estudiantes_pkey;
ALTER TABLE IF EXISTS ONLY public.entregas DROP CONSTRAINT IF EXISTS entregas_pkey;
ALTER TABLE IF EXISTS ONLY public.docentes DROP CONSTRAINT IF EXISTS docentes_pkey;
ALTER TABLE IF EXISTS ONLY public._prisma_migrations DROP CONSTRAINT IF EXISTS _prisma_migrations_pkey;
ALTER TABLE IF EXISTS public.usuarios ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.tutores ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.tareas ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.periodos ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.pagos ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.obligaciones ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.matriculas ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.materias ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.inscripciones ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.horarios ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.grupos ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.entregas ALTER COLUMN id DROP DEFAULT;
DROP SEQUENCE IF EXISTS public.usuarios_id_seq;
DROP TABLE IF EXISTS public.usuarios;
DROP SEQUENCE IF EXISTS public.tutores_id_seq;
DROP TABLE IF EXISTS public.tutores;
DROP SEQUENCE IF EXISTS public.tareas_id_seq;
DROP TABLE IF EXISTS public.tareas;
DROP SEQUENCE IF EXISTS public.periodos_id_seq;
DROP TABLE IF EXISTS public.periodos;
DROP SEQUENCE IF EXISTS public.pagos_id_seq;
DROP TABLE IF EXISTS public.pagos;
DROP SEQUENCE IF EXISTS public.obligaciones_id_seq;
DROP TABLE IF EXISTS public.obligaciones;
DROP SEQUENCE IF EXISTS public.matriculas_id_seq;
DROP TABLE IF EXISTS public.matriculas;
DROP SEQUENCE IF EXISTS public.materias_id_seq;
DROP TABLE IF EXISTS public.materias;
DROP SEQUENCE IF EXISTS public.inscripciones_id_seq;
DROP TABLE IF EXISTS public.inscripciones;
DROP SEQUENCE IF EXISTS public.horarios_id_seq;
DROP TABLE IF EXISTS public.horarios;
DROP SEQUENCE IF EXISTS public.grupos_id_seq;
DROP TABLE IF EXISTS public.grupos;
DROP TABLE IF EXISTS public.estudiantes;
DROP SEQUENCE IF EXISTS public.entregas_id_seq;
DROP TABLE IF EXISTS public.entregas;
DROP TABLE IF EXISTS public.docentes;
DROP TABLE IF EXISTS public._prisma_migrations;
DROP TYPE IF EXISTS public."Rol";
DROP TYPE IF EXISTS public."MetodoPago";
DROP TYPE IF EXISTS public."EstadoValidacionPago";
DROP TYPE IF EXISTS public."EstadoUsuario";
DROP TYPE IF EXISTS public."EstadoObligacion";
DROP TYPE IF EXISTS public."EstadoInscripcion";
DROP TYPE IF EXISTS public."DiaSemana";
DROP TYPE IF EXISTS public."ConceptoObligacion";
-- *not* dropping schema, since initdb creates it
--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

-- *not* creating schema, since initdb creates it


--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA public IS '';


--
-- Name: ConceptoObligacion; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."ConceptoObligacion" AS ENUM (
    'MATRICULA',
    'INSCRIPCION',
    'MENSUALIDAD',
    'OTRO'
);


--
-- Name: DiaSemana; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."DiaSemana" AS ENUM (
    'LUNES',
    'MARTES',
    'MIERCOLES',
    'JUEVES',
    'VIERNES',
    'SABADO'
);


--
-- Name: EstadoInscripcion; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."EstadoInscripcion" AS ENUM (
    'ACTIVA',
    'ANULADA'
);


--
-- Name: EstadoObligacion; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."EstadoObligacion" AS ENUM (
    'PENDIENTE',
    'PAGADO',
    'VENCIDO',
    'ANULADO'
);


--
-- Name: EstadoUsuario; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."EstadoUsuario" AS ENUM (
    'PENDIENTE',
    'ACTIVO',
    'SUSPENDIDO_MORA',
    'INACTIVO'
);


--
-- Name: EstadoValidacionPago; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."EstadoValidacionPago" AS ENUM (
    'PENDIENTE',
    'APROBADO',
    'RECHAZADO'
);


--
-- Name: MetodoPago; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."MetodoPago" AS ENUM (
    'PASARELA',
    'EFECTIVO',
    'TRANSFERENCIA'
);


--
-- Name: Rol; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."Rol" AS ENUM (
    'ADMINISTRADOR',
    'RECEPCIONISTA',
    'DOCENTE',
    'ESTUDIANTE'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


--
-- Name: docentes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.docentes (
    id integer NOT NULL,
    especialidad text NOT NULL,
    fecha_contratacion timestamp(3) without time zone NOT NULL
);


--
-- Name: entregas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.entregas (
    id integer NOT NULL,
    id_tarea integer NOT NULL,
    id_estudiante integer NOT NULL,
    contenido_texto text,
    archivo_url text,
    fecha_entrega timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    calificacion numeric(5,2),
    comentario_docente text,
    fecha_calificacion timestamp(3) without time zone
);


--
-- Name: entregas_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.entregas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: entregas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.entregas_id_seq OWNED BY public.entregas.id;


--
-- Name: estudiantes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.estudiantes (
    id integer NOT NULL,
    id_tutor integer NOT NULL,
    codigo_matricula text NOT NULL
);


--
-- Name: grupos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.grupos (
    id integer NOT NULL,
    id_materia integer NOT NULL,
    id_periodo integer NOT NULL,
    id_docente integer NOT NULL,
    codigo text NOT NULL,
    aula text NOT NULL,
    cupo_maximo integer NOT NULL
);


--
-- Name: grupos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.grupos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: grupos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.grupos_id_seq OWNED BY public.grupos.id;


--
-- Name: horarios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.horarios (
    id integer NOT NULL,
    id_grupo integer NOT NULL,
    dia_semana public."DiaSemana" NOT NULL,
    hora_inicio time without time zone NOT NULL,
    hora_fin time without time zone NOT NULL
);


--
-- Name: horarios_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.horarios_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: horarios_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.horarios_id_seq OWNED BY public.horarios.id;


--
-- Name: inscripciones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inscripciones (
    id integer NOT NULL,
    id_matricula integer NOT NULL,
    id_grupo integer NOT NULL,
    fecha_inscripcion timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    estado public."EstadoInscripcion" DEFAULT 'ACTIVA'::public."EstadoInscripcion" NOT NULL
);


--
-- Name: inscripciones_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.inscripciones_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: inscripciones_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.inscripciones_id_seq OWNED BY public.inscripciones.id;


--
-- Name: materias; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.materias (
    id integer NOT NULL,
    nombre text NOT NULL,
    creditos integer NOT NULL,
    costo_inscripcion numeric(10,2) NOT NULL,
    costo_mensualidad numeric(10,2) NOT NULL
);


--
-- Name: materias_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.materias_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: materias_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.materias_id_seq OWNED BY public.materias.id;


--
-- Name: matriculas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.matriculas (
    id integer NOT NULL,
    id_estudiante integer NOT NULL,
    id_periodo integer NOT NULL,
    fecha_matricula timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    estado boolean DEFAULT true NOT NULL
);


--
-- Name: matriculas_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.matriculas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: matriculas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.matriculas_id_seq OWNED BY public.matriculas.id;


--
-- Name: obligaciones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.obligaciones (
    id integer NOT NULL,
    id_estudiante integer NOT NULL,
    concepto public."ConceptoObligacion" NOT NULL,
    descripcion text NOT NULL,
    monto numeric(10,2) NOT NULL,
    fecha_emision date DEFAULT CURRENT_TIMESTAMP NOT NULL,
    fecha_vencimiento date NOT NULL,
    estado public."EstadoObligacion" DEFAULT 'PENDIENTE'::public."EstadoObligacion" NOT NULL,
    id_inscripcion integer
);


--
-- Name: obligaciones_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.obligaciones_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: obligaciones_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.obligaciones_id_seq OWNED BY public.obligaciones.id;


--
-- Name: pagos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pagos (
    id integer NOT NULL,
    id_obligacion integer NOT NULL,
    monto numeric(10,2) NOT NULL,
    metodo_pago public."MetodoPago" NOT NULL,
    estado_validacion public."EstadoValidacionPago" DEFAULT 'PENDIENTE'::public."EstadoValidacionPago" NOT NULL,
    fecha_pago timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    id_validado_por integer,
    fecha_validacion timestamp(3) without time zone,
    referencia text
);


--
-- Name: pagos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.pagos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: pagos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.pagos_id_seq OWNED BY public.pagos.id;


--
-- Name: periodos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.periodos (
    id integer NOT NULL,
    nombre text NOT NULL,
    fecha_inicio date NOT NULL,
    fecha_fin date NOT NULL,
    limite_creditos integer NOT NULL,
    estado boolean DEFAULT true NOT NULL
);


--
-- Name: periodos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.periodos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: periodos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.periodos_id_seq OWNED BY public.periodos.id;


--
-- Name: tareas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tareas (
    id integer NOT NULL,
    id_grupo integer NOT NULL,
    titulo text NOT NULL,
    instrucciones text NOT NULL,
    fecha_publicacion timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    fecha_limite timestamp(3) without time zone NOT NULL
);


--
-- Name: tareas_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.tareas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: tareas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.tareas_id_seq OWNED BY public.tareas.id;


--
-- Name: tutores; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tutores (
    id integer NOT NULL,
    nombre_completo text NOT NULL
);


--
-- Name: tutores_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.tutores_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: tutores_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.tutores_id_seq OWNED BY public.tutores.id;


--
-- Name: usuarios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.usuarios (
    id integer NOT NULL,
    rol public."Rol" NOT NULL,
    id_aprobado_por integer,
    email text NOT NULL,
    password text NOT NULL,
    nombre_completo text NOT NULL,
    estado_operativo public."EstadoUsuario" DEFAULT 'PENDIENTE'::public."EstadoUsuario" NOT NULL,
    fecha_creacion timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    fecha_aprobacion timestamp(3) without time zone,
    fecha_eliminacion timestamp(3) without time zone
);


--
-- Name: usuarios_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.usuarios_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: usuarios_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.usuarios_id_seq OWNED BY public.usuarios.id;


--
-- Name: entregas id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.entregas ALTER COLUMN id SET DEFAULT nextval('public.entregas_id_seq'::regclass);


--
-- Name: grupos id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.grupos ALTER COLUMN id SET DEFAULT nextval('public.grupos_id_seq'::regclass);


--
-- Name: horarios id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.horarios ALTER COLUMN id SET DEFAULT nextval('public.horarios_id_seq'::regclass);


--
-- Name: inscripciones id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inscripciones ALTER COLUMN id SET DEFAULT nextval('public.inscripciones_id_seq'::regclass);


--
-- Name: materias id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.materias ALTER COLUMN id SET DEFAULT nextval('public.materias_id_seq'::regclass);


--
-- Name: matriculas id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.matriculas ALTER COLUMN id SET DEFAULT nextval('public.matriculas_id_seq'::regclass);


--
-- Name: obligaciones id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.obligaciones ALTER COLUMN id SET DEFAULT nextval('public.obligaciones_id_seq'::regclass);


--
-- Name: pagos id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pagos ALTER COLUMN id SET DEFAULT nextval('public.pagos_id_seq'::regclass);


--
-- Name: periodos id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.periodos ALTER COLUMN id SET DEFAULT nextval('public.periodos_id_seq'::regclass);


--
-- Name: tareas id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tareas ALTER COLUMN id SET DEFAULT nextval('public.tareas_id_seq'::regclass);


--
-- Name: tutores id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tutores ALTER COLUMN id SET DEFAULT nextval('public.tutores_id_seq'::regclass);


--
-- Name: usuarios id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios ALTER COLUMN id SET DEFAULT nextval('public.usuarios_id_seq'::regclass);


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
925d8155-2822-477e-b07d-fa573e9a7ae0	fea0eb287e3b95f4332ce4f3c8c4cb65facdfe75e8e3c47d39944f41c31440cd	2026-12-08 10:58:15.528031-05	20261207202156_init	\N	\N	2026-12-08 10:58:15.45444-05	1
1e61ebb3-4f53-4198-a47d-04bec0b8bed0	5ccd9c94c74fdf3c9ebdd3e6282693c0b98660479b974c712514838e080ebbb8	2026-12-08 10:58:26.404175-05	20261208155826_agregar_periodos_matriculas	\N	\N	2026-12-08 10:58:26.270736-05	1
46745df6-7d14-41ee-a4fb-a6dd1cf9ad2a	53506b236f1c3c436e6f841d9ff497bace07e6b04ba17c4a1781de158a3c9175	2026-12-08 13:02:43.176974-05	20261208180243_agregar_obligacion_pago	\N	\N	2026-12-08 13:02:43.098308-05	1
1557e589-43b9-4442-8c15-55fb81745986	17be67c1f9befa092ded39856fc5861d8c67dae5886f25238206b47b01f959d0	2026-12-09 20:55:52.966753-05	20261210015552_add_materias_grupos_horarios_inscripciones	\N	\N	2026-12-09 20:55:52.853959-05	1
b195f523-065d-43b3-a2f1-7c36f8827181	43e2d4b230a9ec31de810f01da63f7cbaf52f99e7981f8d2a3e359ed99928804	2026-12-10 17:06:43.023185-05	20261210220642_add_tareas_entregas	\N	\N	2026-12-10 17:06:42.894796-05	1
fc621b98-26a7-40ee-9433-e86b09c30165	6a66db482048b662b1592011a82dd063626ce70561b110569853b5e32903802a	2026-12-10 17:40:05.218421-05	20261210224005_delete_tareas_puntaje_maximo	\N	\N	2026-12-10 17:40:05.210653-05	1
\.


--
-- Data for Name: docentes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.docentes (id, especialidad, fecha_contratacion) FROM stdin;
3	Ciencias	2026-01-15 00:00:00
\.


--
-- Data for Name: entregas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.entregas (id, id_tarea, id_estudiante, contenido_texto, archivo_url, fecha_entrega, calificacion, comentario_docente, fecha_calificacion) FROM stdin;
\.


--
-- Data for Name: estudiantes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.estudiantes (id, id_tutor, codigo_matricula) FROM stdin;
4	1	EST-2026-0001
5	1	EST-2026-0002
6	1	EST-2026-0003
7	1	EST-2026-0004
\.


--
-- Data for Name: grupos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.grupos (id, id_materia, id_periodo, id_docente, codigo, aula, cupo_maximo) FROM stdin;
1	1	1	3	MAT-INACT	A-100	20
2	1	2	3	MAT-A	A-101	20
3	1	2	3	MAT-B	A-102	20
4	2	2	3	FIS-A	B-201	20
5	2	2	3	FIS-B	B-202	20
6	3	2	3	PRO-A	LAB-1	20
7	4	2	3	ING-A	C-301	1
\.


--
-- Data for Name: horarios; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.horarios (id, id_grupo, dia_semana, hora_inicio, hora_fin) FROM stdin;
1	1	LUNES	08:00:00	10:00:00
2	2	LUNES	08:00:00	10:00:00
3	3	MARTES	08:00:00	10:00:00
4	4	LUNES	09:00:00	11:00:00
5	5	LUNES	10:00:00	12:00:00
6	6	MIERCOLES	08:00:00	10:00:00
7	7	JUEVES	08:00:00	10:00:00
\.


--
-- Data for Name: inscripciones; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.inscripciones (id, id_matricula, id_grupo, fecha_inscripcion, estado) FROM stdin;
1	1	7	2026-12-14 21:20:11.881	ACTIVA
\.


--
-- Data for Name: materias; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.materias (id, nombre, creditos, costo_inscripcion, costo_mensualidad) FROM stdin;
1	Cálculo I	4	50.00	100.00
2	Física I	4	50.00	100.00
3	Programación I	4	60.00	120.00
4	Inglés I	2	30.00	80.00
\.


--
-- Data for Name: matriculas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.matriculas (id, id_estudiante, id_periodo, fecha_matricula, estado) FROM stdin;
1	7	2	2026-12-14 21:20:11.877	t
\.


--
-- Data for Name: obligaciones; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.obligaciones (id, id_estudiante, concepto, descripcion, monto, fecha_emision, fecha_vencimiento, estado, id_inscripcion) FROM stdin;
\.


--
-- Data for Name: pagos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.pagos (id, id_obligacion, monto, metodo_pago, estado_validacion, fecha_pago, id_validado_por, fecha_validacion, referencia) FROM stdin;
\.


--
-- Data for Name: periodos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.periodos (id, nombre, fecha_inicio, fecha_fin, limite_creditos, estado) FROM stdin;
1	2026-I (Inactivo)	2026-03-01	2026-06-30	20	f
2	2026-II (Activo)	2026-08-01	2026-11-30	10	t
\.


--
-- Data for Name: tareas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.tareas (id, id_grupo, titulo, instrucciones, fecha_publicacion, fecha_limite) FROM stdin;
\.


--
-- Data for Name: tutores; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.tutores (id, nombre_completo) FROM stdin;
1	Tutor General
\.


--
-- Data for Name: usuarios; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.usuarios (id, rol, id_aprobado_por, email, password, nombre_completo, estado_operativo, fecha_creacion, fecha_aprobacion, fecha_eliminacion) FROM stdin;
1	ADMINISTRADOR	\N	admin@sgaf.com	$2b$10$6UEcz/V0daoSnM7yG11/NuvqLxh65AaZmyo3j3ZS8D4D.qe3mphUa	Administrador Prueba	ACTIVO	2026-12-14 21:20:11.789	\N	\N
2	RECEPCIONISTA	\N	recepcion@sgaf.com	$2b$10$6UEcz/V0daoSnM7yG11/NuvqLxh65AaZmyo3j3ZS8D4D.qe3mphUa	Recepcionista Prueba	ACTIVO	2026-12-14 21:20:11.8	\N	\N
3	DOCENTE	\N	docente@sgaf.com	$2b$10$6UEcz/V0daoSnM7yG11/NuvqLxh65AaZmyo3j3ZS8D4D.qe3mphUa	Docente Prueba	ACTIVO	2026-12-14 21:20:11.803	\N	\N
4	ESTUDIANTE	\N	est.activo@sgaf.com	$2b$10$6UEcz/V0daoSnM7yG11/NuvqLxh65AaZmyo3j3ZS8D4D.qe3mphUa	Estudiante Activo	ACTIVO	2026-12-14 21:20:11.804	\N	\N
5	ESTUDIANTE	\N	est.pendiente@sgaf.com	$2b$10$6UEcz/V0daoSnM7yG11/NuvqLxh65AaZmyo3j3ZS8D4D.qe3mphUa	Estudiante Pendiente	PENDIENTE	2026-12-14 21:20:11.805	\N	\N
6	ESTUDIANTE	\N	est.mora@sgaf.com	$2b$10$6UEcz/V0daoSnM7yG11/NuvqLxh65AaZmyo3j3ZS8D4D.qe3mphUa	Estudiante Mora	SUSPENDIDO_MORA	2026-12-14 21:20:11.807	\N	\N
7	ESTUDIANTE	\N	est.ocupante@sgaf.com	$2b$10$6UEcz/V0daoSnM7yG11/NuvqLxh65AaZmyo3j3ZS8D4D.qe3mphUa	Estudiante Ocupante Cupo	ACTIVO	2026-12-14 21:20:11.808	\N	\N
\.


--
-- Name: entregas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.entregas_id_seq', 1, false);


--
-- Name: grupos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.grupos_id_seq', 7, true);


--
-- Name: horarios_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.horarios_id_seq', 7, true);


--
-- Name: inscripciones_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.inscripciones_id_seq', 1, true);


--
-- Name: materias_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.materias_id_seq', 4, true);


--
-- Name: matriculas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.matriculas_id_seq', 1, true);


--
-- Name: obligaciones_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.obligaciones_id_seq', 1, false);


--
-- Name: pagos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.pagos_id_seq', 1, false);


--
-- Name: periodos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.periodos_id_seq', 2, true);


--
-- Name: tareas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.tareas_id_seq', 1, false);


--
-- Name: tutores_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.tutores_id_seq', 1, true);


--
-- Name: usuarios_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.usuarios_id_seq', 7, true);


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: docentes docentes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.docentes
    ADD CONSTRAINT docentes_pkey PRIMARY KEY (id);


--
-- Name: entregas entregas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.entregas
    ADD CONSTRAINT entregas_pkey PRIMARY KEY (id);


--
-- Name: estudiantes estudiantes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.estudiantes
    ADD CONSTRAINT estudiantes_pkey PRIMARY KEY (id);


--
-- Name: grupos grupos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.grupos
    ADD CONSTRAINT grupos_pkey PRIMARY KEY (id);


--
-- Name: horarios horarios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.horarios
    ADD CONSTRAINT horarios_pkey PRIMARY KEY (id);


--
-- Name: inscripciones inscripciones_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inscripciones
    ADD CONSTRAINT inscripciones_pkey PRIMARY KEY (id);


--
-- Name: materias materias_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.materias
    ADD CONSTRAINT materias_pkey PRIMARY KEY (id);


--
-- Name: matriculas matriculas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.matriculas
    ADD CONSTRAINT matriculas_pkey PRIMARY KEY (id);


--
-- Name: obligaciones obligaciones_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.obligaciones
    ADD CONSTRAINT obligaciones_pkey PRIMARY KEY (id);


--
-- Name: pagos pagos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pagos
    ADD CONSTRAINT pagos_pkey PRIMARY KEY (id);


--
-- Name: periodos periodos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.periodos
    ADD CONSTRAINT periodos_pkey PRIMARY KEY (id);


--
-- Name: tareas tareas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tareas
    ADD CONSTRAINT tareas_pkey PRIMARY KEY (id);


--
-- Name: tutores tutores_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tutores
    ADD CONSTRAINT tutores_pkey PRIMARY KEY (id);


--
-- Name: usuarios usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_pkey PRIMARY KEY (id);


--
-- Name: entregas_id_tarea_id_estudiante_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX entregas_id_tarea_id_estudiante_key ON public.entregas USING btree (id_tarea, id_estudiante);


--
-- Name: estudiantes_codigo_matricula_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX estudiantes_codigo_matricula_key ON public.estudiantes USING btree (codigo_matricula);


--
-- Name: matriculas_id_estudiante_id_periodo_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX matriculas_id_estudiante_id_periodo_key ON public.matriculas USING btree (id_estudiante, id_periodo);


--
-- Name: pagos_id_obligacion_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX pagos_id_obligacion_key ON public.pagos USING btree (id_obligacion);


--
-- Name: usuarios_email_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX usuarios_email_key ON public.usuarios USING btree (email);


--
-- Name: docentes docentes_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.docentes
    ADD CONSTRAINT docentes_id_fkey FOREIGN KEY (id) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: entregas entregas_id_estudiante_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.entregas
    ADD CONSTRAINT entregas_id_estudiante_fkey FOREIGN KEY (id_estudiante) REFERENCES public.estudiantes(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: entregas entregas_id_tarea_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.entregas
    ADD CONSTRAINT entregas_id_tarea_fkey FOREIGN KEY (id_tarea) REFERENCES public.tareas(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: estudiantes estudiantes_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.estudiantes
    ADD CONSTRAINT estudiantes_id_fkey FOREIGN KEY (id) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: estudiantes estudiantes_id_tutor_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.estudiantes
    ADD CONSTRAINT estudiantes_id_tutor_fkey FOREIGN KEY (id_tutor) REFERENCES public.tutores(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: grupos grupos_id_docente_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.grupos
    ADD CONSTRAINT grupos_id_docente_fkey FOREIGN KEY (id_docente) REFERENCES public.docentes(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: grupos grupos_id_materia_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.grupos
    ADD CONSTRAINT grupos_id_materia_fkey FOREIGN KEY (id_materia) REFERENCES public.materias(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: grupos grupos_id_periodo_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.grupos
    ADD CONSTRAINT grupos_id_periodo_fkey FOREIGN KEY (id_periodo) REFERENCES public.periodos(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: horarios horarios_id_grupo_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.horarios
    ADD CONSTRAINT horarios_id_grupo_fkey FOREIGN KEY (id_grupo) REFERENCES public.grupos(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: inscripciones inscripciones_id_grupo_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inscripciones
    ADD CONSTRAINT inscripciones_id_grupo_fkey FOREIGN KEY (id_grupo) REFERENCES public.grupos(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: inscripciones inscripciones_id_matricula_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inscripciones
    ADD CONSTRAINT inscripciones_id_matricula_fkey FOREIGN KEY (id_matricula) REFERENCES public.matriculas(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: matriculas matriculas_id_estudiante_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.matriculas
    ADD CONSTRAINT matriculas_id_estudiante_fkey FOREIGN KEY (id_estudiante) REFERENCES public.estudiantes(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: matriculas matriculas_id_periodo_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.matriculas
    ADD CONSTRAINT matriculas_id_periodo_fkey FOREIGN KEY (id_periodo) REFERENCES public.periodos(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: obligaciones obligaciones_id_estudiante_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.obligaciones
    ADD CONSTRAINT obligaciones_id_estudiante_fkey FOREIGN KEY (id_estudiante) REFERENCES public.estudiantes(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: obligaciones obligaciones_id_inscripcion_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.obligaciones
    ADD CONSTRAINT obligaciones_id_inscripcion_fkey FOREIGN KEY (id_inscripcion) REFERENCES public.inscripciones(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: pagos pagos_id_obligacion_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pagos
    ADD CONSTRAINT pagos_id_obligacion_fkey FOREIGN KEY (id_obligacion) REFERENCES public.obligaciones(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: pagos pagos_id_validado_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pagos
    ADD CONSTRAINT pagos_id_validado_por_fkey FOREIGN KEY (id_validado_por) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: tareas tareas_id_grupo_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tareas
    ADD CONSTRAINT tareas_id_grupo_fkey FOREIGN KEY (id_grupo) REFERENCES public.grupos(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: usuarios usuarios_id_aprobado_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_id_aprobado_por_fkey FOREIGN KEY (id_aprobado_por) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- PostgreSQL database dump complete
--

\unrestrict HiteA7pd5DYOTqnakxsYaq95X3TKAKf65cbUZqhNtskJZEwPW0V83aHcx95BkqU

