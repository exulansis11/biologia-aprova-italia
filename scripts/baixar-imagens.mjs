import { createHash } from "node:crypto";
import {
  access,
  mkdir,
  readFile,
  readdir,
  rename,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const api = "https://commons.wikimedia.org/w/api.php";
const userAgent =
  "BiologiaAprovaItalia/1.0 (educational image downloader; Wikimedia Commons attribution)";
const extensions = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/webp": "webp",
};
const plain = (html = "") =>
  String(html)
    .replace(/<[^>]*>/g, "")
    .replace(/&#(x[0-9a-f]+|\d+);/gi, (_, number) => {
      const code = /^x/i.test(number)
        ? parseInt(number.slice(1), 16)
        : Number(number);
      return code <= 0x10ffff ? String.fromCodePoint(code) : "";
    })
    .replace(
      /&(amp|lt|gt|quot|apos|nbsp);/g,
      (_, key) =>
        ({
          amp: "&",
          lt: "<",
          gt: ">",
          quot: '"',
          apos: "'",
          nbsp: " ",
        })[key],
    )
    .trim();

export function acceptedLicense(info) {
  const meta = info.extmetadata ?? {};
  const licenca = plain(meta.LicenseShortName?.value);
  const publicDomain = /^(public domain|dom[ií]nio p[uú]blico)$/i.test(licenca);
  if (
    !publicDomain &&
    !/^cc(?:0(?:\s+1\.0)?|[ -]by(?:[ -]sa)?(?:\s+\d+(?:\.\d+)?)?)(?:\s+(?:universal|unported|international))?$/i.test(
      licenca,
    )
  )
    return null;
  if (meta.NonFree?.value && meta.NonFree.value !== "false") return null;
  const cc0 = /^cc0\b/i.test(licenca);
  const licenca_url =
    meta.LicenseUrl?.value ||
    (publicDomain
      ? "https://creativecommons.org/publicdomain/mark/1.0/"
      : cc0
        ? "https://creativecommons.org/publicdomain/zero/1.0/"
        : "");
  return /^https?:\/\//i.test(licenca_url) ? { licenca, licenca_url } : null;
}

export async function baixarImagens({
  directory = root,
  fetchImpl = fetch,
  pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  report = console.log,
} = {}) {
  const read = async (file) =>
    JSON.parse(await readFile(path.join(directory, file), "utf8"));
  const manifestFile = "src/data/imagens.json";
  let previous;
  try {
    previous = await read(manifestFile);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    previous = {};
  }
  const manifest = {};
  const guideDir = "src/data/curso/licoes";
  const missing = [];
  let downloaded = 0;
  let reused = 0;
  let networkError;

  async function request(url) {
    await pause(1500);
    for (let retry = 0; ; retry++) {
      let response;
      try {
        response = await fetchImpl(url, {
          headers: { "User-Agent": userAgent },
          signal: AbortSignal.timeout(15000),
        });
      } catch (error) {
        networkError = error.message;
        throw error;
      }
      if (response.ok) return response;
      if (response.status !== 429 || retry === 4)
        throw new Error(`HTTP ${response.status}`);
      await pause(1000 * (Number(response.headers.get("retry-after")) || 20));
    }
  }

  async function query(params) {
    const response = await request(
      api +
        "?" +
        new URLSearchParams({
          action: "query",
          format: "json",
          ...params,
        }),
    );
    const data = await response.json();
    if (data.error) throw new Error(data.error.info || data.error.code);
    return data.query ?? {};
  }

  async function lookup(title) {
    const result = await query({
      titles: title,
      redirects: "1",
      prop: "imageinfo",
      iiprop: "url|extmetadata|mime|size",
      iiurlwidth: "900",
    });
    const page = Object.values(result.pages ?? {})[0];
    const info = page?.imageinfo?.[0];
    const license = info && acceptedLicense(info);
    if (
      !license ||
      !/^image\/(png|jpeg|gif|webp|svg\+xml|tiff)$/.test(info.mime)
    )
      return null;
    const width = info.thumburl ? info.thumbwidth : info.width;
    const mime = info.thumburl ? (info.thumbmime ?? info.mime) : info.mime;
    if (!(width > 0 && width <= 900)) return null;
    if (!info.thumburl && !extensions[mime]) return null;
    return { page, info, license };
  }

  for (const file of (await readdir(path.join(directory, guideDir)))
    .filter((name) => name.endsWith(".json"))
    .sort()) {
    const guide = await read(path.join(guideDir, file));
    for (const order of guide.img_pedidos ?? []) {
      const key = `${guide.id}/${order.id}`;
      const signature = JSON.stringify([order.titulo, order.busca]);
      const label = createHash("sha256")
        .update(key + "\n" + signature)
        .digest("hex")
        .slice(0, 20);
      const cached = previous[key];
      if (
        cached?.pedido === signature &&
        new RegExp(`^imagens/${label}\\.(png|jpg|gif|webp)$`).test(
          cached.arquivo,
        )
      ) {
        try {
          await access(path.join(directory, "public", cached.arquivo));
          manifest[key] = { ...cached, legenda: order.legenda, alt: order.alt };
          reused++;
          continue;
        } catch (error) {
          if (error.code !== "ENOENT") throw error;
        }
      }
      try {
        if (networkError) throw new Error(`Rede indisponível: ${networkError}`);
        let selected = await lookup(order.titulo);
        if (!selected) {
          const result = await query({
            list: "search",
            srnamespace: "6",
            srsearch: order.busca,
            srlimit: "10",
          });
          for (const candidate of result.search ?? []) {
            selected = await lookup(candidate.title);
            if (selected) break;
          }
        }
        if (!selected)
          throw new Error("Nenhuma imagem de até 900 px com licença aceita.");
        const { page, info, license } = selected;
        const response = await request(info.thumburl ?? info.url);
        const mime = (
          response.headers.get("content-type") ??
          info.thumbmime ??
          info.mime
        ).split(";")[0];
        const extension = extensions[mime];
        if (!extension)
          throw new Error(`Formato de imagem incompatível: ${mime}`);
        const bytes = new Uint8Array(await response.arrayBuffer());
        if (!bytes.length) throw new Error("Arquivo vazio.");
        const arquivo = `imagens/${label}.${extension}`;
        const destination = path.join(directory, "public", arquivo);
        await mkdir(path.dirname(destination), { recursive: true });
        await writeFile(destination + ".tmp", bytes);
        await rename(destination + ".tmp", destination);
        manifest[key] = {
          arquivo,
          legenda: order.legenda,
          alt: order.alt,
          autor: plain(info.extmetadata.Artist?.value) || "Autor não informado",
          ...license,
          pagina:
            info.descriptionurl ??
            "https://commons.wikimedia.org/wiki/" +
              encodeURIComponent(page.title),
          pedido: signature,
        };
        downloaded++;
      } catch (error) {
        missing.push({ key, motivo: error.message });
      }
    }
  }
  const output = JSON.stringify(manifest, null, 2) + "\n";
  const filename = path.join(directory, manifestFile);
  if (
    (await readFile(filename, "utf8").catch((error) => {
      if (error.code !== "ENOENT") throw error;
    })) !== output
  ) {
    await writeFile(filename + ".tmp", output);
    await rename(filename + ".tmp", filename);
  }
  report(
    `Imagens: ${downloaded} baixadas, ${reused} reaproveitadas e ${missing.length} pendentes.`,
  );
  if (networkError) report(`Rede indisponível: ${networkError}`);
  for (const { key, motivo } of missing) report(`${key}: ${motivo}`);
  return { downloaded, reused, missing, networkError };
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const result = await baixarImagens();
    if (result.missing.length && !result.networkError) process.exitCode = 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
