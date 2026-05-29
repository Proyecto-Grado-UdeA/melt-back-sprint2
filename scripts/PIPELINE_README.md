# AI-MELT N0 Pipeline — Refactoring Modular

## Descripción General

Este es el pipeline refactorizado de ingesta y preprocesamiento de corpus (N0) del proyecto AI-MELT. El código original monolítico en `ingest.py` ha sido modularizado en pasos independientes (`step1_*.py` hasta `step7_*.py`), cada uno con responsabilidades bien definidas y especializadas.

**Ventajas del diseño modular:**
- ✅ Cada paso es **independiente y reutilizable**
- ✅ Fácil de **testear** y **debuguear**
- ✅ Permite **paralelización** de pasos
- ✅ Output JSON intermedio para **inspección** y **recuperación**
- ✅ Compatible con **orquestadores** (Airflow, Prefect, etc.)

---

## Arquitectura del Pipeline

```
PDF Entrada
    ↓
[PASO 3] step1_extract.py       → Extracción de texto y detección de capítulos
    ↓
[PASO 3B] step2_clean.py         → Limpieza de texto (encabezados, pies, TOC)
    ↓
[PASO 3C] Limpieza inspeccionada  (incluida en step2)
    ↓
[PASO 4] step4_segment.py        → Segmentación en oraciones (spaCy)
    ↓
[PASO 5] step5_nlp.py            → Preprocesamiento lingüístico (tokens, POS, NER, lemas)
    ↓
[PASO 6] step6_generate.py       → Generación del DataFrame N0 (normalización, stats)
    ↓
[PASO 7] step7_export.py         → Exportación final (JSON enriquecido + metadatos)
    ↓
JSON Salida (stdout o archivo)
```

---

## Uso del Pipeline

### Opción 1: Ejecución Manual Paso a Paso

```bash
# PASO 3: Extracción de texto y detección de capítulos
python scripts/step1_extract.py \
  --pdf /ruta/a/documento.pdf \
  > output/step1_extract.json

# PASO 3B: Limpieza del texto
python scripts/step2_clean.py \
  --step1-json output/step1_extract.json \
  > output/step2_clean.json

# PASO 4: Segmentación en oraciones
python scripts/step4_segment.py \
  --step2-json output/step2_clean.json \
  > output/step4_segment.json

# PASO 5: Preprocesamiento lingüístico (NLP)
python scripts/step5_nlp.py \
  --step4-json output/step4_segment.json \
  > output/step5_nlp.json

# PASO 6: Generación del DataFrame N0
python scripts/step6_generate.py \
  --step5-json output/step5_nlp.json \
  --title "Mi Documento" \
  > output/step6_generate.json

# PASO 7: Exportación final
python scripts/step7_export.py \
  --step6-json output/step6_generate.json \
  --title "Mi Documento" \
  --author "Comisión de la Verdad" \
  --output-file output/final_N0.json
```

### Opción 2: Pipeline Completo (Monolítico)

Si prefieres ejecutar todo de una vez (como el antiguo `ingest.py`):

```bash
# TODO: Crear wrapper orchestrator (ej: pipeline.py o Makefile)
python scripts/ingest.py \
  --pdf /ruta/a/documento.pdf \
  --title "Documento" \
  --author "Comisión de la Verdad"
```

---

## Archivos y Módulos

### Módulos Principales

| Archivo | Descripción | Entrada | Salida |
|---------|-------------|---------|--------|
| `step1_extract.py` | Extrae texto del PDF y detecta capítulos (TOC + fuentes) | PDF | JSON con páginas, texto, capítulos |
| `step2_clean.py` | Limpia texto: encabezados, pies, patrones regex, líneas cortas | JSON (step1) | JSON con texto limpio + estadísticas |
| `step4_segment.py` | Segmenta en oraciones usando spaCy | JSON (step2) | JSON con oraciones tokenizadas |
| `step5_nlp.py` | Preprocesa: tokens, POS tags, NER, lemas (spaCy + Spanish) | JSON (step4) | JSON con análisis lingüístico completo |
| `step6_generate.py` | Genera DataFrame N0 normalizado + estadísticas por capítulo | JSON (step5) | JSON con estructura final de N0 |
| `step7_export.py` | Enriquece metadatos y exporta JSON final | JSON (step6) | JSON final con metadata completa |

### Módulos Auxiliares

| Archivo | Descripción |
|---------|-------------|
| `shared_utils.py` | Utilidades compartidas: logging, config, funciones de limpieza |
| `ingest.py` | **ANTIGUO** - Monolítico. Mantener por referencia. |

---

## Especificación de Entrada/Salida

### Paso 1 (Extracción)

**Entrada:** Ruta a PDF

**Salida JSON:**
```json
{
  "filename": "documento.pdf",
  "chapter_detection_method": "toc|fonts|hybrid",
  "pages": [
    {
      "pagina": 1,
      "texto": "Contenido de la página...",
      "capitulo": "Nombre del Capítulo"
    }
  ]
}
```

### Paso 2 (Limpieza)

**Entrada:** JSON de paso 1

**Salida JSON:**
```json
{
  "pages_raw": 350,
  "pages_excluded": 10,
  "pages_clean": 340,
  "pages": [
    {
      "pagina": 1,
      "texto": "Texto limpio sin encabezados...",
      "capitulo": "Nombre del Capítulo",
      "n_lineas_originales": 45,
      "n_lineas_limpias": 32
    }
  ]
}
```

### Paso 4 (Segmentación)

**Entrada:** JSON de paso 2

**Salida JSON:**
```json
{
  "sentences": [
    {
      "ID_oracion": "ORF001_001",
      "pagina": 1,
      "capitulo": "Nombre del Capítulo",
      "oracion_texto": "Esta es la primera oración.",
      "n_palabras": 6,
      "n_caracteres": 30
    }
  ]
}
```

### Paso 5 (NLP)

**Entrada:** JSON de paso 4

**Salida JSON:**
```json
{
  "sentences": [
    {
      "ID_oracion": "ORF001_001",
      "pagina": 1,
      "capitulo": "Nombre del Capítulo",
      "oracion_texto": "Esta es la primera oración.",
      "n_palabras": 6,
      "n_caracteres": 30,
      "tokens": ["Esta", "es", "la", "primera", "oración", "."],
      "lemas": ["este", "ser", "la", "primero", "oración", "."],
      "pos_tags": ["DET", "AUX", "DET", "ADJ", "NOUN", "PUNCT"],
      "entidades_NER": [
        {"texto": "oración", "start": 20, "end": 27, "label": "NOUN"}
      ]
    }
  ]
}
```

### Paso 6 (DataFrame N0)

**Entrada:** JSON de paso 5

**Salida JSON:**
```json
{
  "title": "Documento Procesado",
  "author": "Comisión de la Verdad",
  "processed_at": "2026-05-27T21:47:47Z",
  "sentences": [ ... ∑ todas las oraciones con preprocesamiento ... ],
  "chapters": [
    {
      "name": "Capítulo 1",
      "start_page": 1,
      "end_page": 50,
      "n_pages": 50,
      "n_sentences": 450,
      "n_words": 8500,
      "n_tokens": 10200,
      "n_ner_entities": 156
    }
  ],
  "stats": {
    "total_sentences": 5000,
    "total_chapters": 7,
    "total_pages": 350,
    "total_words": 95000,
    "total_chars": 520000,
    "total_tokens": 125000,
    "total_ner_entities": 2300
  }
}
```

### Paso 7 (Exportación)

**Entrada:** JSON de paso 6

**Salida JSON:**
```json
{
  "metadata": {
    "title": "Documento Procesado",
    "author": "Comisión de la Verdad",
    "language": "es",
    "processed_at": "2026-05-27T21:47:47Z",
    "source_file": "documento.pdf"
  },
  "statistics": {
    "total_pages": 350,
    "total_sentences": 5000,
    "total_words": 95000,
    "total_tokens": 125000,
    "total_characters": 520000,
    "total_chapters": 7,
    "total_ner_entities": 2300,
    "density": {
      "avg_words_per_sentence": 19.0,
      "avg_sentences_per_page": 14.29,
      "avg_tokens_per_word": 1.32,
      "avg_entities_per_sentence": 0.46
    }
  },
  "chapters": [ ... capítulos con metadata enriquecida ... ],
  "sentences": [ ... todas las oraciones ... ],
  "execution": {
    "step6_source": "output/step6_generate.json",
    "pipeline_version": "N0-v9.0",
    "language_model": "es_core_news_sm"
  }
}
```

---

## Configuración y Personalización

### Variables Globales (shared_utils.py)

```python
HEADERS_FOOTERS          # Encabezados/pies predefinidos (case-insensitive)
PAGES_TO_EXCLUDE         # Rangos de páginas a excluir por PDF
MIN_LINE_LENGTH          # Longitud mínima de línea (defecto: 30)
REGEX_PATTERNS_TO_REMOVE # Patrones regex para limpiar (números de página, etc.)
BATCH_SIZE_NLP           # Tamaño de lote en step 5 (defecto: 500 oraciones)
```

### Argumentos de Línea de Comandos

Cada paso tiene argumentos personalizables. Ejemplo:

```bash
python scripts/step1_extract.py --help
python scripts/step2_clean.py --help
# etc.
```

---

## Requerimientos

```
pymupdf        # Lectura de PDFs
spacy          # Procesamiento NLP
numpy          # Computación numérica
```

Instalar con:
```bash
pip install -r requirements.txt
python -m spacy download es_core_news_sm
```

---

## Ejemplo Completo: Pipeline Local

**Script auxiliar** (`run_pipeline.sh` o similar):

```bash
#!/bin/bash
set -e

PDF="$1"
OUTDIR="output"
mkdir -p "$OUTDIR"

echo "▶ Pipeline N0 — Inicio..."

# Paso 1
echo "▶ Paso 1: Extracción..."
python scripts/step1_extract.py --pdf "$PDF" > "$OUTDIR/step1.json"

# Paso 2
echo "▶ Paso 2: Limpieza..."
python scripts/step2_clean.py --step1-json "$OUTDIR/step1.json" > "$OUTDIR/step2.json"

# Paso 4
echo "▶ Paso 4: Segmentación..."
python scripts/step4_segment.py --step2-json "$OUTDIR/step2.json" > "$OUTDIR/step4.json"

# Paso 5
echo "▶ Paso 5: NLP..."
python scripts/step5_nlp.py --step4-json "$OUTDIR/step4.json" > "$OUTDIR/step5.json"

# Paso 6
echo "▶ Paso 6: DataFrame N0..."
python scripts/step6_generate.py --step5-json "$OUTDIR/step5.json" > "$OUTDIR/step6.json"

# Paso 7
echo "▶ Paso 7: Exportación..."
python scripts/step7_export.py \
  --step6-json "$OUTDIR/step6.json" \
  --title "Documento Procesado" \
  --output-file "$OUTDIR/N0_final.json"

echo "✓ Pipeline completado!"
echo "  Salida: $OUTDIR/N0_final.json"
```

---

## Debugging y Troubleshooting

### Ver la salida JSON intermedia

```bash
# Ver paso 1 (primeras 1000 caracteres)
cat output/step1.json | head -c 1000

# Contar oraciones en paso 5
python -c "import json; d=json.load(open('output/step5.json')); print(len(d['sentences']))"
```

### Capturar errores

```bash
# stderr va a console, stdout a archivo
python scripts/step1_extract.py --pdf doc.pdf > output.json 2>error.log
```

---

## Próximos Pasos

- [ ] Crear orquestador (Airflow DAG o Prefect Flow)
- [ ] Agregar tests unitarios para cada paso
- [ ] Documentar cómo integrar con API backend
- [ ] Agregar validación de esquemas JSON
- [ ] Implementar caché para PDFs ya procesados

---

## Cambios Respecto a `ingest.py` Original

| Aspecto | Original | Nuevo |
|--------|----------|-------|
| Estructura | Monolítico (1 archivo) | Modular (7 pasos) |
| Input/Output | Solo PDF → stdout | JSON intermedios + stdout |
| Debugging | Difícil aislar paso | Cada paso inspeccionalbe |
| Reutilización | No (todo combinado) | Sí (importar funciones) |
| Testing | Difícil | Fácil por paso |
| Paralelización | No posible | Potencialmente posible |

---

## Licencia

Proyecto AI-MELT / Comisión de la Verdad

---

## Contacto / Soporte

Para preguntas o issues, abrir un ticket en el repositorio del proyecto.
