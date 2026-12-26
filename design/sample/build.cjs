// 앱 화면과 소개 화면에 보이는 예시 문서를 만든다.
//   node design/sample/build.cjs <Pretendard ttf 폴더> [미리보기 폴더]
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const [fonts, shots] = process.argv.slice(2), dir = __dirname;
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.slice(1)), f = u.startsWith("fonts/") ? path.join(fonts, path.basename(u)) : path.join(dir, path.basename(u)); fs.readFile(f, (e, b) => (r.writeHead(e ? 404 : 200, { "content-type": f.endsWith("html") ? "text/html; charset=utf-8" : f.endsWith("js") ? "text/javascript" : f.endsWith("jpg") ? "image/jpeg" : "font/ttf" }), r.end(b))); });
srv.listen(0, async () => {
  const base = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
  const s = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1.6 });
  await s.goto(base + "scan.html"); await s.evaluate(() => document.fonts.ready);
  await s.screenshot({ path: path.join(dir, "scan.jpg"), type: "jpeg", quality: 72 });
  const p = await b.newPage({ viewport: { width: 794, height: 1123 } });
  p.on("console", (m) => console.log(m.text())); p.on("pageerror", (e) => console.log("ERR", e.message));
  await p.goto(base + "sample.html"); await p.evaluate(() => document.fonts.ready);
  const over = await p.evaluate(() => [...document.querySelectorAll("section")].map((e) => e.scrollHeight));
  console.log("height", over.join(" "));
  await p.pdf({ path: path.join(dir, "sample.pdf"), preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
  await b.close(); srv.close();
  // 화면 px와 종이 pt가 딱 나눠떨어지지 않아 남는 가는 흰 줄을 잘라 낸다.
  require("child_process").execFileSync("python3", ["-c", "import sys,pypdf\nr=pypdf.PdfReader(sys.argv[1]);w=pypdf.PdfWriter(clone_from=r)\nfor p in w.pages:\n  for b in (p.mediabox,p.cropbox): b.lower_left=(0,1.4); b.upper_right=(594.6,float(b.top))\nw.add_metadata({'/Title':'가을 사진전 대관 계약서','/Producer':'Seorisae','/Creator':'Seorisae'})\nw.write(sys.argv[1])", path.join(dir, "sample.pdf")]);
});
