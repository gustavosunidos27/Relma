#!/bin/sh
# Monta o site como o GitHub faz (sem o modelo, se a internet bloquear) em _site/
set -e
cd "$(dirname "$0")/.."
rm -rf _site && mkdir -p _site/vendor/mediapipe _site/vendor/models
cp -r index.html estilo.css manifest.webmanifest sw.js js icons _site/
[ -d node_modules ] || npm ci
cp node_modules/@mediapipe/tasks-vision/vision_bundle.mjs _site/vendor/mediapipe/
cp -r node_modules/@mediapipe/tasks-vision/wasm _site/vendor/mediapipe/
curl -fsSL -o _site/vendor/models/face_landmarker.task https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task || echo "(modelo não baixado)"
sed -i "s/__VERSAO__/${1:-teste1}/" _site/sw.js
