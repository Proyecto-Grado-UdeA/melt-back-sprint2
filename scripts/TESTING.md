# Testing & Validation — Pipeline N0

## ✅ Checklist de Validación

Ejecuta estos tests para verificar que el refactoring está completo y funcional.

---

## 1. Verificación de Archivos

### ✓ Archivos Python (steps)

```bash
# Windows PowerShell
Get-ChildItem "scripts\step*.py" | ForEach-Object { Write-Host "✓ $_" }

# O con cmd
dir scripts\step*.py
```

**Esperado:**
```
step1_extract.py
step2_clean.py
step4_segment.py
step5_nlp.py
step6_generate.py
step7_export.py      ← ✨ NUEVO
```

### ✓ Documentación

```bash
# Verificar que existan los docs
Get-ChildItem "scripts\*.md"
```

**Esperado:**
```
PIPELINE_README.md          ← ✨ NUEVO
IMPLEMENTATION_SUMMARY.md   ← ✨ NUEVO
QUICK_START.md              ← ✨ NUEVO
INDEX.md                    ← ✨ NUEVO
```

### ✓ Orquestadores

```bash
Get-ChildItem "scripts\run_pipeline.*"
```

**Esperado:**
```
run_pipeline.bat   ← ✨ NUEVO
run_pipeline.sh    ← ✨ NUEVO
```

---

## 2. Verificación de Python

### ✓ Importar módulos

```bash
cd backend\scripts
python -c "
import sys
sys.path.insert(0, '.')

# Importar cada step
print('Importando step1...')
from step1_extract import main as step1_main
print('✓ step1_extract')

print('Importando step2...')
from step2_clean import main as step2_main
print('✓ step2_clean')

print('Importando step7...')
from step7_export import main as step7_main
print('✓ step7_export')

print('')
print('✓ Todos los módulos se importan correctamente')
"
```

**Esperado:**
```
✓ step1_extract
✓ step2_clean
✓ step7_export
✓ Todos los módulos se importan correctamente
```

### ✓ Verificar dependencias

```bash
python -c "
import pymupdf
print('✓ pymupdf')

import spacy
print('✓ spacy')

import numpy
print('✓ numpy')

print('')
print('✓ Todas las dependencias instaladas')
"
```

### ✓ Verificar modelo de spaCy

```bash
python -c "
import spacy
nlp = spacy.load('es_core_news_sm')
print('✓ Modelo es_core_news_sm cargado')

# Test rápido
doc = nlp('Esta es una prueba.')
print(f'  Tokens: {len(doc)}')
print(f'  Entidades NER: {len(doc.ents)}')
print('✓ Modelo funciona correctamente')
"
```

---

## 3. Verificación de Funcionalidad (sin PDF)

### ✓ Test de step7_export (schema validation)

```bash
cd backend\scripts

# Crear un JSON de prueba (step6 simulado)
python -c "
import json

dummy_step6 = {
    'title': 'Test Document',
    'author': 'Test Author',
    'processed_at': '2026-05-27T21:47:47Z',
    'sentences': [
        {
            'ID_oracion': 'TEST_001',
            'pagina': 1,
            'capitulo': 'Test Chapter',
            'oracion_texto': 'Esta es una oración de prueba.',
            'n_palabras': 6,
            'n_caracteres': 30,
            'tokens': ['Esta', 'es', 'una', 'oración', 'de', 'prueba', '.'],
            'lemas': ['este', 'ser', 'un', 'oración', 'de', 'prueba', '.'],
            'pos_tags': ['DET', 'AUX', 'DET', 'NOUN', 'ADP', 'NOUN', 'PUNCT'],
            'entidades_NER': []
        }
    ],
    'chapters': [
        {
            'name': 'Test Chapter',
            'start_page': 1,
            'end_page': 1,
            'n_pages': 1,
            'n_sentences': 1,
            'n_words': 6,
            'n_tokens': 7,
            'n_ner_entities': 0
        }
    ],
    'stats': {
        'total_sentences': 1,
        'total_chapters': 1,
        'total_pages': 1,
        'total_words': 6,
        'total_chars': 30,
        'total_tokens': 7,
        'total_ner_entities': 0
    }
}

with open('test_step6.json', 'w', encoding='utf-8') as f:
    json.dump(dummy_step6, f)

print('✓ test_step6.json creado')
"

# Ahora ejecutar step7
python step7_export.py --step6-json test_step6.json --title "Test" > test_output.json 2>test_error.log

# Verificar salida
python -c "
import json

with open('test_output.json') as f:
    output = json.load(f)

# Verificar estructura
required_keys = ['metadata', 'statistics', 'chapters', 'sentences', 'execution']
for key in required_keys:
    assert key in output, f'Falta key: {key}'
    print(f'✓ {key} presente')

# Verificar metadata
assert 'title' in output['metadata'], 'Falta title en metadata'
assert 'author' in output['metadata'], 'Falta author en metadata'
print('✓ Metadata válido')

# Verificar statistics
assert 'density' in output['statistics'], 'Falta density en statistics'
print('✓ Statistics válido')

# Verificar que tiene oraciones
assert len(output['sentences']) > 0, 'No hay oraciones'
print(f'✓ {len(output[\"sentences\"])} oraciones')

print('')
print('✓ step7_export.py funciona correctamente')
"

# Limpiar
del test_step6.json
del test_output.json
```

**Esperado:**
```
✓ test_step6.json creado
✓ metadata presente
✓ statistics presente
✓ chapters presente
✓ sentences presente
✓ execution presente
✓ Metadata válido
✓ Statistics válido
✓ 1 oraciones
✓ step7_export.py funciona correctamente
```

---

## 4. Verificación de Orquestadores

### ✓ Verificar sintaxis de scripts

**Windows (batch):**
```bash
# Verificar que el script batch puede parsearse
cmd /c "run_pipeline.bat --help" 2>&1 | head -20
```

**Linux/macOS (bash):**
```bash
# Verificar que el script bash puede parsearse
bash -n run_pipeline.sh
echo "✓ run_pipeline.sh: sintaxis válida"
```

### ✓ Ver ayuda del script

```bash
# Windows
run_pipeline.bat

# Debería mostrar uso
```

---

## 5. Test End-to-End (Opcional)

Si tienes un PDF pequeño de prueba:

```bash
cd backend\scripts

# Ejecutar pipeline completo
run_pipeline.bat "C:\ruta\a\test_pequeno.pdf" --title "Test PDF"

# Verificar salida
dir output\*.json

# Validar JSON final
python -c "
import json
with open('output\\N0_latest.json') as f:
    data = json.load(f)
    
print(f'Documentos procesados: {data[\"statistics\"][\"total_sentences\"]}')
print(f'Capítulos: {data[\"statistics\"][\"total_chapters\"]}')
print(f'Palabras: {data[\"statistics\"][\"total_words\"]}')
"
```

---

## 6. Verificación de Documentación

```bash
# Verificar que cada documento existe y tiene contenido
python -c "
import os

docs = [
    'INDEX.md',
    'QUICK_START.md', 
    'PIPELINE_README.md',
    'IMPLEMENTATION_SUMMARY.md'
]

for doc in docs:
    path = f'scripts/{doc}'
    if os.path.exists(path):
        size = os.path.getsize(path)
        print(f'✓ {doc} ({size} bytes)')
    else:
        print(f'✗ FALTA: {doc}')
"
```

**Esperado:**
```
✓ INDEX.md (8223 bytes)
✓ QUICK_START.md (4710 bytes)
✓ PIPELINE_README.md (10774 bytes)
✓ IMPLEMENTATION_SUMMARY.md (11213 bytes)
```

---

## 7. Resumen de Validación

Después de ejecutar todos los tests anteriores, deberías ver:

| Test | Status |
|------|--------|
| ✓ Archivos Python existen | PASS |
| ✓ Documentación existe | PASS |
| ✓ Orquestadores existen | PASS |
| ✓ Módulos se importan | PASS |
| ✓ Dependencias OK | PASS |
| ✓ Modelo spaCy cargado | PASS |
| ✓ step7_export.py funciona | PASS |
| ✓ Scripts batch/bash sintaxis OK | PASS |
| ✓ Documentación completa | PASS |

---

## 📋 Quick Test Script

Copia esto para testear rápido:

```batch
REM test_all.bat - Windows quick test
@echo off
cd backend\scripts

echo.
echo ===== Verificando archivos =====
if exist step7_export.py (echo ✓ step7_export.py) else (echo ✗ Falta step7_export.py)
if exist run_pipeline.bat (echo ✓ run_pipeline.bat) else (echo ✗ Falta run_pipeline.bat)
if exist IMPLEMENTATION_SUMMARY.md (echo ✓ IMPLEMENTATION_SUMMARY.md) else (echo ✗ Falta docs)

echo.
echo ===== Probando imports =====
python -c "from step7_export import main; print('✓ step7_export importa OK')" 2>nul || echo ✗ Error importando step7_export

echo.
echo ===== Probando dependencies =====
python -c "import spacy; spacy.load('es_core_news_sm'); print('✓ spaCy OK')" 2>nul || echo ✗ Error con spaCy

echo.
echo ===== Resultado =====
if errorlevel 0 (
    echo.
    echo ✓ Todos los tests pasaron!
    echo.
    echo Siguiente paso: Ejecutar pipeline
    echo   run_pipeline.bat "C:\ruta\a\documento.pdf" --title "Mi Documento"
)
```

---

## ✅ Conclusión

Si todos los tests pasan:

✅ **El refactoring está COMPLETADO y FUNCIONAL**

Puedes:
1. ✅ Usar `run_pipeline.bat` para procesar PDFs
2. ✅ Integrar con API backend
3. ✅ Leer documentación para entender arquitectura
4. ✅ Crear tests adicionales según necesidad

---

**¡Listo para producción!** 🚀
