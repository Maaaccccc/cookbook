--
-- PostgreSQL database dump
--

\restrict IPfHXy3q6dxqV093B2timdmbTdb9fWnwxuE383Lpuq4W0YOlZpIN1NXrcKxCNN8

-- Dumped from database version 16.16
-- Dumped by pg_dump version 16.16

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.notes DROP CONSTRAINT IF EXISTS notes_recipe_id_fkey;
ALTER TABLE IF EXISTS ONLY public.shopping_items DROP CONSTRAINT IF EXISTS shopping_items_pkey;
ALTER TABLE IF EXISTS ONLY public.recipes DROP CONSTRAINT IF EXISTS recipes_pkey;
ALTER TABLE IF EXISTS ONLY public.pantry_items DROP CONSTRAINT IF EXISTS pantry_items_pkey;
ALTER TABLE IF EXISTS ONLY public.notes DROP CONSTRAINT IF EXISTS notes_pkey;
ALTER TABLE IF EXISTS ONLY public.ingredient_prices DROP CONSTRAINT IF EXISTS ingredient_prices_pkey;
ALTER TABLE IF EXISTS public.shopping_items ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.recipes ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.pantry_items ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.notes ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.ingredient_prices ALTER COLUMN id DROP DEFAULT;
DROP SEQUENCE IF EXISTS public.shopping_items_id_seq;
DROP TABLE IF EXISTS public.shopping_items;
DROP SEQUENCE IF EXISTS public.recipes_id_seq;
DROP TABLE IF EXISTS public.recipes;
DROP SEQUENCE IF EXISTS public.pantry_items_id_seq;
DROP TABLE IF EXISTS public.pantry_items;
DROP SEQUENCE IF EXISTS public.notes_id_seq;
DROP TABLE IF EXISTS public.notes;
DROP SEQUENCE IF EXISTS public.ingredient_prices_id_seq;
DROP TABLE IF EXISTS public.ingredient_prices;
SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: ingredient_prices; Type: TABLE; Schema: public; Owner: cookbook
--

CREATE TABLE public.ingredient_prices (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    amount double precision NOT NULL,
    unit character varying(20) NOT NULL,
    price double precision NOT NULL,
    source character varying(20) DEFAULT 'Supermarket'::character varying NOT NULL,
    note text DEFAULT ''::text NOT NULL
);


ALTER TABLE public.ingredient_prices OWNER TO cookbook;

--
-- Name: ingredient_prices_id_seq; Type: SEQUENCE; Schema: public; Owner: cookbook
--

CREATE SEQUENCE public.ingredient_prices_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ingredient_prices_id_seq OWNER TO cookbook;

--
-- Name: ingredient_prices_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: cookbook
--

ALTER SEQUENCE public.ingredient_prices_id_seq OWNED BY public.ingredient_prices.id;


--
-- Name: notes; Type: TABLE; Schema: public; Owner: cookbook
--

CREATE TABLE public.notes (
    id integer NOT NULL,
    recipe_id integer NOT NULL,
    body text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.notes OWNER TO cookbook;

--
-- Name: notes_id_seq; Type: SEQUENCE; Schema: public; Owner: cookbook
--

CREATE SEQUENCE public.notes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.notes_id_seq OWNER TO cookbook;

--
-- Name: notes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: cookbook
--

ALTER SEQUENCE public.notes_id_seq OWNED BY public.notes.id;


--
-- Name: pantry_items; Type: TABLE; Schema: public; Owner: cookbook
--

CREATE TABLE public.pantry_items (
    id integer NOT NULL,
    name character varying(100) NOT NULL
);


ALTER TABLE public.pantry_items OWNER TO cookbook;

--
-- Name: pantry_items_id_seq; Type: SEQUENCE; Schema: public; Owner: cookbook
--

CREATE SEQUENCE public.pantry_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.pantry_items_id_seq OWNER TO cookbook;

--
-- Name: pantry_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: cookbook
--

ALTER SEQUENCE public.pantry_items_id_seq OWNED BY public.pantry_items.id;


--
-- Name: recipes; Type: TABLE; Schema: public; Owner: cookbook
--

CREATE TABLE public.recipes (
    id integer NOT NULL,
    title character varying(200) NOT NULL,
    description text NOT NULL,
    servings integer NOT NULL,
    prep_minutes integer NOT NULL,
    cook_minutes integer NOT NULL,
    rating integer NOT NULL,
    tags json NOT NULL,
    ingredients json NOT NULL,
    steps json NOT NULL,
    photo character varying(100),
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.recipes OWNER TO cookbook;

--
-- Name: recipes_id_seq; Type: SEQUENCE; Schema: public; Owner: cookbook
--

CREATE SEQUENCE public.recipes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.recipes_id_seq OWNER TO cookbook;

--
-- Name: recipes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: cookbook
--

ALTER SEQUENCE public.recipes_id_seq OWNED BY public.recipes.id;


--
-- Name: shopping_items; Type: TABLE; Schema: public; Owner: cookbook
--

CREATE TABLE public.shopping_items (
    id integer NOT NULL,
    text character varying(300) NOT NULL,
    checked boolean NOT NULL,
    recipe_id integer,
    recipe_title character varying(200) NOT NULL
);


ALTER TABLE public.shopping_items OWNER TO cookbook;

--
-- Name: shopping_items_id_seq; Type: SEQUENCE; Schema: public; Owner: cookbook
--

CREATE SEQUENCE public.shopping_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.shopping_items_id_seq OWNER TO cookbook;

--
-- Name: shopping_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: cookbook
--

ALTER SEQUENCE public.shopping_items_id_seq OWNED BY public.shopping_items.id;


--
-- Name: ingredient_prices id; Type: DEFAULT; Schema: public; Owner: cookbook
--

ALTER TABLE ONLY public.ingredient_prices ALTER COLUMN id SET DEFAULT nextval('public.ingredient_prices_id_seq'::regclass);


--
-- Name: notes id; Type: DEFAULT; Schema: public; Owner: cookbook
--

ALTER TABLE ONLY public.notes ALTER COLUMN id SET DEFAULT nextval('public.notes_id_seq'::regclass);


--
-- Name: pantry_items id; Type: DEFAULT; Schema: public; Owner: cookbook
--

ALTER TABLE ONLY public.pantry_items ALTER COLUMN id SET DEFAULT nextval('public.pantry_items_id_seq'::regclass);


--
-- Name: recipes id; Type: DEFAULT; Schema: public; Owner: cookbook
--

ALTER TABLE ONLY public.recipes ALTER COLUMN id SET DEFAULT nextval('public.recipes_id_seq'::regclass);


--
-- Name: shopping_items id; Type: DEFAULT; Schema: public; Owner: cookbook
--

ALTER TABLE ONLY public.shopping_items ALTER COLUMN id SET DEFAULT nextval('public.shopping_items_id_seq'::regclass);


--
-- Data for Name: ingredient_prices; Type: TABLE DATA; Schema: public; Owner: cookbook
--

COPY public.ingredient_prices (id, name, amount, unit, price, source, note) FROM stdin;
4	Gata	200	ml	1	Supermarket	Coco Mama Fresh Gata
\.


--
-- Data for Name: notes; Type: TABLE DATA; Schema: public; Owner: cookbook
--

COPY public.notes (id, recipe_id, body, created_at) FROM stdin;
\.


--
-- Data for Name: pantry_items; Type: TABLE DATA; Schema: public; Owner: cookbook
--

COPY public.pantry_items (id, name) FROM stdin;
7	Onion
8	Cooking oil
\.


--
-- Data for Name: recipes; Type: TABLE DATA; Schema: public; Owner: cookbook
--

COPY public.recipes (id, title, description, servings, prep_minutes, cook_minutes, rating, tags, ingredients, steps, photo, created_at, updated_at) FROM stdin;
3	Bicol Express	Fried Baboy	2	0	0	4	["Ulam"]	["2 pcs garlic", "1 pc onion", "2 pcs green chili", "2 pcs tomato", "500 g pork", "200 ml gata", "Pepper", "4 tbsp cooking oil", "1 1/2 Bagoong", "1tbsp fish sauce"]	["Fry Pork first", "After frying, set aside pork", "Using the same oil, saut\\u00e9 onion, then garlic", "Once garlic is almost cooked, add the Bagoong and tomato", "After 2-3mins of saut\\u00e9, add 100ml of gata, fish sauce and pepper", "Mix until gata turns color brown (dont forget to scrape the fried pork from the pan", "Add the green chili and let it cook for 2-3mins", "Add the rest of the gata and let it cook for another 3-5mins.", "Done"]	b21219c8f1f54f868ae320f6d2f0ab79.jpg	2026-11-27 10:46:57.150536	2026-11-27 11:42:12.122631
4	Binagoongang Baboy		2	0	0	0	["Ulam", "To Test"]	["2 pcs garlic", "1 pc onion", "2 pcs green chili", "2 pcs tomato", "500 g pork", "Pepper", "4 tbsp cooking oil", "1 1/2 Bagoong", "1tbsp fish sauce"]	["Pork first", "After frying, set aside pork", "Using the same oil, saut\\u00e9 onion, then garlic", "Once garlic is almost cooked, add the Bagoong and tomato", "After 2-3mins of saut\\u00e9, add fish sauce and pepper, green chili and let it cook for 3-5mins", "Done"]	\N	2026-11-27 11:43:31.774136	2026-11-27 11:45:47.691791
\.


--
-- Data for Name: shopping_items; Type: TABLE DATA; Schema: public; Owner: cookbook
--

COPY public.shopping_items (id, text, checked, recipe_id, recipe_title) FROM stdin;
12	2 pcs garlic	f	3	Bicol Express
13	1 pc onion	f	3	Bicol Express
14	2 pcs green chili	f	3	Bicol Express
15	2 pcs tomato	f	3	Bicol Express
16	500 g pork	f	3	Bicol Express
17	200 ml gata	f	3	Bicol Express
18	Pepper	f	3	Bicol Express
19	4 tbsp cooking oil	f	3	Bicol Express
20	1 1/2 Bagoong	f	3	Bicol Express
21	1tbsp fish sauce	f	3	Bicol Express
\.


--
-- Name: ingredient_prices_id_seq; Type: SEQUENCE SET; Schema: public; Owner: cookbook
--

SELECT pg_catalog.setval('public.ingredient_prices_id_seq', 4, true);


--
-- Name: notes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: cookbook
--

SELECT pg_catalog.setval('public.notes_id_seq', 2, true);


--
-- Name: pantry_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: cookbook
--

SELECT pg_catalog.setval('public.pantry_items_id_seq', 8, true);


--
-- Name: recipes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: cookbook
--

SELECT pg_catalog.setval('public.recipes_id_seq', 4, true);


--
-- Name: shopping_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: cookbook
--

SELECT pg_catalog.setval('public.shopping_items_id_seq', 21, true);


--
-- Name: ingredient_prices ingredient_prices_pkey; Type: CONSTRAINT; Schema: public; Owner: cookbook
--

ALTER TABLE ONLY public.ingredient_prices
    ADD CONSTRAINT ingredient_prices_pkey PRIMARY KEY (id);


--
-- Name: notes notes_pkey; Type: CONSTRAINT; Schema: public; Owner: cookbook
--

ALTER TABLE ONLY public.notes
    ADD CONSTRAINT notes_pkey PRIMARY KEY (id);


--
-- Name: pantry_items pantry_items_pkey; Type: CONSTRAINT; Schema: public; Owner: cookbook
--

ALTER TABLE ONLY public.pantry_items
    ADD CONSTRAINT pantry_items_pkey PRIMARY KEY (id);


--
-- Name: recipes recipes_pkey; Type: CONSTRAINT; Schema: public; Owner: cookbook
--

ALTER TABLE ONLY public.recipes
    ADD CONSTRAINT recipes_pkey PRIMARY KEY (id);


--
-- Name: shopping_items shopping_items_pkey; Type: CONSTRAINT; Schema: public; Owner: cookbook
--

ALTER TABLE ONLY public.shopping_items
    ADD CONSTRAINT shopping_items_pkey PRIMARY KEY (id);


--
-- Name: notes notes_recipe_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: cookbook
--

ALTER TABLE ONLY public.notes
    ADD CONSTRAINT notes_recipe_id_fkey FOREIGN KEY (recipe_id) REFERENCES public.recipes(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict IPfHXy3q6dxqV093B2timdmbTdb9fWnwxuE383Lpuq4W0YOlZpIN1NXrcKxCNN8

