# Quick Start — Pipeline N0 Modular

## ⚡ Lo Esencial en 5 Minutos

### Instalación

```bash
# 1. Crear virtualenv (si no existe)
cd backend
python -m venv venv
call venv\Scripts\activate  # Windows
source venv/bin/activate    # Linux/macOS

# 2. Instalar dependencias
pip install -r requirements.txt
python -m spacy download es_core_news_sm
```

### Uso Rápido

```bash
# Ir al directorio de scripts
cd backend/scripts

# Ejecutar el pipeline completo (Windows)
run_pipeline.bat "C:\ruta\a\documento.pdf" --title "Mi Documento"

# O (Linux/macOS)
bash run_pipeline.sh /ruta/a/documento.pdf --title "Mi Documento"

# ✓ La salida final estará en: output/N0_latest.json
```

### Verificar Resultado

```bash
# Ver primeras 100 líneas de la salida
python -c "import json; d=json.load(open('output/N0_latest.json')); print(json.dumps({k:d.get(k) for k in ['metadata','statistics']},indent=2))"
```

---

## 📁 Estructura de Archivos

```
scripts/
├── step1_extract.py          ← Extrae texto + detecta capítulos
├── step2_clean.py            ← Limpia encabezados/pies
├── step4_segment.py          ← Divide en oraciones
├── step5_nlp.py              ← Tokeniza, POS, NER, lematiza
├── step6_generate.py         ← Genera DataFrame N0
├── step7_export.py           ← ✨ NUEVO: Exporta JSON final enriquecido
├── shared_utils.py           ← Funciones compartidas
├── run_pipeline.bat          ← ✨ NUEVO: Ejecuta todo (Windows)
├── run_pipeline.sh           ← ✨ NUEVO: Ejecuta todo (Linux/macOS)
├── PIPELINE_README.md        ← ✨ NUEVO: Documentación completa
├── QUICK_START.md            ← ✨ NUEVO: Este archivo (resumen rápido)
└── output/                   ← Salida (auto-creado)
    ├── step1_extract.json
    ├── step2_clean.json
    ├── step4_segment.json
    ├── step5_nlp.json
    ├── step6_generate.json
    ├── N0_20260527_214747.json
    └── N0_latest.json        ← Última salida (enlace)
```

---

## 🔧 Opciones Avanzadas

### Ejecutar un paso individual

```bash
python step1_extract.py --pdf documento.pdf > output/step1.json
```

### Ver ayuda de un paso

```bash
python step7_export.py --help
```

### Ejecutar sin archivo temporal (piping)

```bash
# De step1 a step2 directamente
python step1_extract.py --pdf doc.pdf | python step2_clean.py --step1-json /dev/stdin
```

---

## 📊 Salida Esperada

```json
{
  "metadata": {
    "title": "Mi Documento",
    "author": "Comisión de la Verdad",
    "language": "es",
    "processed_at": "2026-05-27T21:47:47.564-05:00"
  },
  "statistics": {
    "total_sentences": 5000,
    "total_words": 95000,
    "total_tokens": 125000,
    "total_chapters": 7,
    "total_ner_entities": 2300,
    "density": {
      "avg_words_per_sentence": 19.0,
      "avg_sentences_per_page": 14.29,
      "avg_tokens_per_word": 1.32
    }
  },
  "sentences": [
    {
      "ID_oracion": "ORF001_001",
      "pagina": 1,
      "capitulo": "Capítulo 1",
      "oracion_texto": "Esta es la primera oración.",
      "tokens": ["Esta", "es", "la", ...],
      "lemas": ["este", "ser", "la", ...],
      "pos_tags": ["DET", "AUX", "DET", ...],
      "entidades_NER": [...]
    },
    ...
  ]
}
```

---

## ❓ Troubleshooting

### "ModuleNotFoundError: No module named 'spacy'"

```bash
pip install spacy
python -m spacy download es_core_news_sm
```

### "El pipeline se detiene en el paso 5"

Generalmente significa que hay un problema con spaCy. Intenta:

```bash
python -m spacy validate  # Verificar instalación
python -m spacy download es_core_news_sm --upgrade  # Reinstalar
```

### "No se genera el archivo de salida"

Verificar que el directorio `output` existe:

```bash
mkdir output  # Crear si no existe
```

---

## 📚 Documentación Completa

- **PIPELINE_README.md** — Arquitectura, especificación JSON, configuración
- **IMPLEMENTATION_SUMMARY.md** — Cambios, estado del refactoring, próximos pasos
- **QUICK_START.md** — Este archivo (resumen rápido)

---

## ✨ Cambios Respecto a Versión Anterior

| Aspecto | Antes | Ahora |
|--------|-------|-------|
| Pasos | 6 (hasta step6) | 7 (✨ + step7_export) |
| Exportación | Solo JSON básico | ✨ JSON enriquecido con densidad |
| Orquestador | Manual paso a paso | ✨ Scripts automáticos (.bat + .sh) |
| Documentación | Mínima | ✨ Documentación exhaustiva |

---

## 🎯 Próximo Paso

```bash
# Si todo funciona, probar con un PDF real:
run_pipeline.bat "C:\ruta\a\tu\documento.pdf"

# Ver resultado
code output\N0_latest.json  # En VS Code
# o
explorer output             # Abrir carpeta
```

---

¡Listo para producción! 🚀
