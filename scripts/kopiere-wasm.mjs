// Kopiert die Barcode-Erkennung (WebAssembly) nach public/, damit sie von unserer
// eigenen Adresse geladen wird und nicht von einem fremden Server (Datenschutz).
import { copyFileSync, mkdirSync, existsSync } from "node:fs";

const quelle = "node_modules/zxing-wasm/dist/reader/zxing_reader.wasm";
if (existsSync(quelle)) {
  mkdirSync("public/zxing", { recursive: true });
  copyFileSync(quelle, "public/zxing/zxing_reader.wasm");
}
