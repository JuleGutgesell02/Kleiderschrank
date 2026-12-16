// Kopiert WebAssembly-Dateien nach public/, damit sie von unserer eigenen Adresse
// geladen werden und nicht von einem fremden Server (Datenschutz).
//  - Barcode-Erkennung (zxing)
//  - Freistellen von Kleidungsfotos (onnxruntime-web)
import { copyFileSync, mkdirSync, existsSync } from "node:fs";

function kopiere(quelle, ziel) {
  if (!existsSync(quelle)) return;
  mkdirSync(ziel.slice(0, ziel.lastIndexOf("/")), { recursive: true });
  copyFileSync(quelle, ziel);
}

kopiere("node_modules/zxing-wasm/dist/reader/zxing_reader.wasm", "public/zxing/zxing_reader.wasm");
for (const datei of ["ort-wasm-simd-threaded.wasm", "ort-wasm-simd-threaded.mjs"]) {
  kopiere(`node_modules/onnxruntime-web/dist/${datei}`, `public/ort/${datei}`);
}
