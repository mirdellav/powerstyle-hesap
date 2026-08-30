import { useState } from "react";

const uid = () => Math.random().toString(36).slice(2, 10);

const defaultSettings = {
  karPayiSoforOrani: 70,
  masrafPaylasimOraniSofor: 50,
  sabitMasraf: 125,
};

const emptyWeek = () => ({
  soforAdi: "",
  weekTarihi: "",
  toplamSatis: "",
  sistemKar: "",
  nakitSatis: "",
  yakit: "",
  yakitKaynak: "nakit",
  ekstraKalemler: [],
  aracMasraflari: [],
});

function formatTarih(iso) {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
}

function num(v) {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
}

function money(n) {
  const sign = n < 0 ? "-" : "";
  return `${sign}£${Math.abs(n).toFixed(2)}`;
}

function compute(week, settings) {
  const satis = num(week.toplamSatis);
  const sistemKar = num(week.sistemKar);
  const nakitSatis = num(week.nakitSatis);
  const yakit = num(week.yakit);
  const sabit = num(settings.sabitMasraf);
  const soforKarOrani = num(settings.karPayiSoforOrani) / 100;
  const soforMasrafOrani = num(settings.masrafPaylasimOraniSofor) / 100;

  const kalemler = week.ekstraKalemler || [];
  const ekstraToplam = kalemler.reduce((s, k) => s + num(k.tutar), 0);
  const ekstraNakitten = kalemler
    .filter((k) => k.kaynak === "nakit")
    .reduce((s, k) => s + num(k.tutar), 0);

  const aracKalemleri = week.aracMasraflari || [];
  const aracToplam = aracKalemleri.reduce((s, k) => s + num(k.tutar), 0);
  const aracNakitten = aracKalemleri
    .filter((k) => k.kaynak === "nakit")
    .reduce((s, k) => s + num(k.tutar), 0);

  const duzeltilmisKar = sistemKar - ekstraToplam;
  const soforKarPayi = duzeltilmisKar * soforKarOrani;
  const sirketKarPayi = duzeltilmisKar * (1 - soforKarOrani);

  const toplamMasraf = yakit + sabit + aracToplam;
  const soforMasrafPayi = toplamMasraf * soforMasrafOrani;
  const sirketMasrafPayi = toplamMasraf * (1 - soforMasrafOrani);

  const anaPara = satis - sistemKar;

  const soforNetHakEdis = soforKarPayi - soforMasrafPayi + ekstraToplam;
  const sirketNetHakEdis = sirketKarPayi - sirketMasrafPayi + anaPara;

  const nakitKasa =
    nakitSatis - (week.yakitKaynak === "nakit" ? yakit : 0) - ekstraNakitten - aracNakitten;

  const eldenTeslim = nakitKasa - soforNetHakEdis;

  return {
    satis, sistemKar, nakitSatis, yakit, sabit,
    ekstraToplam, ekstraNakitten, aracToplam, aracNakitten, duzeltilmisKar,
    soforKarPayi, sirketKarPayi, toplamMasraf, soforMasrafPayi, sirketMasrafPayi,
    anaPara, soforNetHakEdis, sirketNetHakEdis, nakitKasa, eldenTeslim,
  };
}

const styles = `
  .vhd-root {
    --paper: #F5F1E6;
    --paper-deep: #EDE6D4;
    --line: #D8CBAA;
    --ink: #2B241C;
    --ink-soft: #7A6F5C;
    --sofor: #8A4B2B;
    --sofor-bg: #F1E1D2;
    --sirket: #2B4A63;
    --sirket-bg: #DCE6EC;
    --red: #A43B32;
    --green: #3F6C4B;
    --brass: #A9822E;
    font-family: Georgia, "Times New Roman", serif;
    color: var(--ink);
    background: var(--paper);
    min-height: 100%;
    padding: 28px 16px 60px;
  }
  .vhd-sheet { max-width: 640px; margin: 0 auto; }
  .vhd-masthead {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    border-bottom: 2px solid var(--ink);
    padding-bottom: 10px;
    margin-bottom: 18px;
  }
  .vhd-masthead h1 { font-size: 22px; font-weight: 400; letter-spacing: 0.2px; margin: 0; }
  .vhd-masthead .vhd-sub { font-family: system-ui, -apple-system, sans-serif; font-size: 12px; color: var(--ink-soft); }
  .vhd-card { background: var(--paper-deep); border: 1px solid var(--line); border-radius: 3px; padding: 16px 18px; margin-bottom: 16px; }
  .vhd-report-header { background: none; border: 1px solid var(--ink); border-radius: 3px; padding: 12px 18px; margin-bottom: 16px; font-family: system-ui, -apple-system, sans-serif; }
  .vhd-report-header .vhd-rh-row { display: flex; justify-content: space-between; font-size: 13px; padding: 2px 0; }
  .vhd-report-header .vhd-rh-row b { color: var(--ink); }
  .vhd-section-title { font-size: 15px; color: var(--brass); border-bottom: 1px dashed var(--line); padding-bottom: 6px; margin: 0 0 12px; }
  .vhd-field { display: grid; grid-template-columns: 1fr 140px; align-items: center; gap: 10px; padding: 7px 0; border-bottom: 1px dotted var(--line); font-family: system-ui, -apple-system, sans-serif; }
  .vhd-field:last-child { border-bottom: none; }
  .vhd-field label { font-size: 13.5px; color: var(--ink); }
  .vhd-field .vhd-hint { display:block; font-size: 11px; color: var(--ink-soft); margin-top: 2px; }
  .vhd-input {
    font-family: "Courier New", ui-monospace, monospace; font-size: 14px; text-align: right;
    background: var(--paper); border: 1px solid var(--line); border-radius: 2px; padding: 6px 8px;
    color: var(--ink); width: 100%; box-sizing: border-box;
  }
  .vhd-input:focus { outline: 2px solid var(--brass); outline-offset: 1px; }
  .vhd-input::-webkit-outer-spin-button, .vhd-input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
  .vhd-input[type="number"] { -moz-appearance: textfield; appearance: textfield; }
  .vhd-date-input, .vhd-text-input {
    font-family: system-ui, -apple-system, sans-serif; font-size: 13.5px;
    background: var(--paper); border: 1px solid var(--line); border-radius: 2px; padding: 6px 8px;
    color: var(--ink); width: 100%; box-sizing: border-box;
  }
  .vhd-date-input:focus, .vhd-text-input:focus { outline: 2px solid var(--brass); outline-offset: 1px; }
  .vhd-toggle { display: flex; gap: 6px; font-family: system-ui, -apple-system, sans-serif; }
  .vhd-toggle button {
    flex: 1; font-size: 12px; padding: 6px 6px; border-radius: 2px;
    border: 1px solid var(--line); background: var(--paper); color: var(--ink-soft); cursor: pointer;
  }
  .vhd-toggle button.active { background: var(--brass); border-color: var(--brass); color: #fff; }
  .vhd-kalem-row { display: grid; grid-template-columns: 1fr 90px 1fr 26px; gap: 8px; align-items: center; padding: 8px 0; border-bottom: 1px dotted var(--line); }
  .vhd-kalem-row:last-child { border-bottom: none; }
  .vhd-remove-btn { background: none; border: none; color: var(--red); font-size: 16px; cursor: pointer; line-height: 1; }
  .vhd-add-btn {
    font-family: system-ui, -apple-system, sans-serif; font-size: 13px; color: var(--brass);
    background: none; border: 1px dashed var(--brass); border-radius: 2px; padding: 7px 10px;
    cursor: pointer; margin-top: 10px; width: 100%;
  }
  .vhd-empty-note { font-family: system-ui, -apple-system, sans-serif; font-size: 12.5px; color: var(--ink-soft); font-style: italic; }
  .vhd-settle-table { width: 100%; border-collapse: collapse; font-family: "Courier New", ui-monospace, monospace; font-size: 13.5px; }
  .vhd-settle-table th { font-family: system-ui, -apple-system, sans-serif; font-size: 12px; font-weight: 600; text-align: right; padding: 4px 6px 8px; border-bottom: 1px solid var(--ink); }
  .vhd-settle-table th:first-child { text-align: left; }
  .vhd-settle-table td { padding: 6px 6px; text-align: right; border-bottom: 1px dotted var(--line); }
  .vhd-settle-table td:first-child { text-align: left; font-family: system-ui, -apple-system, sans-serif; font-size: 13px; color: var(--ink); }
  .vhd-settle-table .vhd-sofor-col { color: var(--sofor); }
  .vhd-settle-table .vhd-sirket-col { color: var(--sirket); }
  .vhd-settle-table tr.vhd-total td { border-top: 2px solid var(--ink); border-bottom: none; font-weight: 700; padding-top: 8px; }
  .vhd-verdict { margin-top: 14px; padding: 12px 14px; border-radius: 3px; font-family: system-ui, -apple-system, sans-serif; font-size: 13.5px; line-height: 1.5; }
  .vhd-verdict.to-company { background: var(--sirket-bg); color: var(--sirket); }
  .vhd-verdict.to-driver { background: var(--sofor-bg); color: var(--sofor); }
  .vhd-verdict b { font-family: "Courier New", ui-monospace, monospace; }
  .vhd-actions { display: flex; gap: 10px; margin-top: 16px; font-family: system-ui, -apple-system, sans-serif; }
  .vhd-btn { flex: 1; padding: 10px; border-radius: 3px; border: 1px solid var(--ink); background: var(--ink); color: var(--paper); font-size: 13.5px; cursor: pointer; }
  .vhd-btn.ghost { background: transparent; color: var(--ink); }
  .vhd-settings-toggle { font-family: system-ui, -apple-system, sans-serif; font-size: 12.5px; color: var(--brass); background: none; border: none; cursor: pointer; padding: 0; margin-bottom: 10px; }
  .vhd-print-note { font-family: system-ui, -apple-system, sans-serif; font-size: 11.5px; color: var(--ink-soft); margin-top: 8px; line-height: 1.5; }

  @media (max-width: 420px) {
    .vhd-field { grid-template-columns: 1fr 110px; }
    .vhd-kalem-row { grid-template-columns: 1fr; }
  }

  @media print {
    .vhd-no-print { display: none !important; }
    .vhd-root { background: #fff; padding: 0; }
    .vhd-card, .vhd-report-header { background: #fff; border: 1px solid #999; }
    .vhd-verdict.to-company { background: #fff; border: 1px solid var(--sirket); }
    .vhd-verdict.to-driver { background: #fff; border: 1px solid var(--sofor); }
  }
`;

export default function VanHesapRaporu() {
  const [settings, setSettings] = useState(defaultSettings);
  const [week, setWeek] = useState(emptyWeek());
  const [showSettings, setShowSettings] = useState(false);

  const results = compute(week, settings);
  const bugun = new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });

  function updateField(field, value) {
    setWeek((w) => ({ ...w, [field]: value }));
  }

  function addKalem() {
    setWeek((w) => ({ ...w, ekstraKalemler: [...w.ekstraKalemler, { id: uid(), aciklama: "", tutar: "", kaynak: "cepten" }] }));
  }
  function updateKalem(id, patch) {
    setWeek((w) => ({ ...w, ekstraKalemler: w.ekstraKalemler.map((k) => (k.id === id ? { ...k, ...patch } : k)) }));
  }
  function removeKalem(id) {
    setWeek((w) => ({ ...w, ekstraKalemler: w.ekstraKalemler.filter((k) => k.id !== id) }));
  }

  function addArac() {
    setWeek((w) => ({ ...w, aracMasraflari: [...w.aracMasraflari, { id: uid(), aciklama: "", tutar: "", kaynak: "nakit" }] }));
  }
  function updateArac(id, patch) {
    setWeek((w) => ({ ...w, aracMasraflari: w.aracMasraflari.map((k) => (k.id === id ? { ...k, ...patch } : k)) }));
  }
  function removeArac(id) {
    setWeek((w) => ({ ...w, aracMasraflari: w.aracMasraflari.filter((k) => k.id !== id) }));
  }

  function handleNewWeek() {
    setWeek(emptyWeek());
  }

  function handlePrint() {
    window.print();
  }

  const eldenTeslim = results.eldenTeslim;

  return (
    <div className="vhd-root">
      <style>{styles}</style>
      <div className="vhd-sheet">
        <div className="vhd-masthead vhd-no-print">
          <h1>Van hesap raporu</h1>
          <span className="vhd-sub">haftalık kâr &amp; nakit mutabakatı</span>
        </div>

        <div className="vhd-report-header">
          <div className="vhd-rh-row"><span>Şoför</span><b>{week.soforAdi || "—"}</b></div>
          <div className="vhd-rh-row"><span>Hafta</span><b>{formatTarih(week.weekTarihi) || "—"}</b></div>
          <div className="vhd-rh-row"><span>Rapor tarihi</span><b>{bugun}</b></div>
        </div>

        <button className="vhd-settings-toggle vhd-no-print" onClick={() => setShowSettings((s) => !s)}>
          {showSettings ? "Ayarları gizle ▲" : "Paylaşım oranlarını düzenle ▾"}
        </button>

        {showSettings && (
          <div className="vhd-card vhd-no-print">
            <div className="vhd-field">
              <label>Kâr payı — şoförün yüzdesi</label>
              <input className="vhd-input" type="number" value={settings.karPayiSoforOrani}
                onChange={(e) => setSettings((s) => ({ ...s, karPayiSoforOrani: e.target.value }))} />
            </div>
            <div className="vhd-field">
              <label>Ortak masraf payı — şoförün yüzdesi
                <span className="vhd-hint">yakıt + sabit masraf + araç masrafı bu orana göre bölünür</span>
              </label>
              <input className="vhd-input" type="number" value={settings.masrafPaylasimOraniSofor}
                onChange={(e) => setSettings((s) => ({ ...s, masrafPaylasimOraniSofor: e.target.value }))} />
            </div>
            <div className="vhd-field">
              <label>Sabit masraf (haftalık, £)</label>
              <input className="vhd-input" type="number" value={settings.sabitMasraf}
                onChange={(e) => setSettings((s) => ({ ...s, sabitMasraf: e.target.value }))} />
            </div>
          </div>
        )}

        <div className="vhd-card vhd-no-print">
          <h2 className="vhd-section-title">Bu haftanın verileri</h2>
          <div className="vhd-field">
            <label>Şoför adı</label>
            <input className="vhd-text-input" type="text" placeholder="ad soyad"
              value={week.soforAdi} onChange={(e) => updateField("soforAdi", e.target.value)} />
          </div>
          <div className="vhd-field">
            <label>Hafta <span className="vhd-hint">hafta başlangıç tarihi</span></label>
            <input className="vhd-date-input" type="date" value={week.weekTarihi}
              onChange={(e) => updateField("weekTarihi", e.target.value)} />
          </div>
          <div className="vhd-field">
            <label>Net satış (toplam)</label>
            <input className="vhd-input" type="number" value={week.toplamSatis}
              onChange={(e) => updateField("toplamSatis", e.target.value)} />
          </div>
          <div className="vhd-field">
            <label>Sistemde görünen kâr</label>
            <input className="vhd-input" type="number" value={week.sistemKar}
              onChange={(e) => updateField("sistemKar", e.target.value)} />
          </div>
          <div className="vhd-field">
            <label>Nakit satış tutarı <span className="vhd-hint">şoförün elinde biriken nakit</span></label>
            <input className="vhd-input" type="number" value={week.nakitSatis}
              onChange={(e) => updateField("nakitSatis", e.target.value)} />
          </div>
          <div className="vhd-field">
            <label>Haftalık yakıt masrafı</label>
            <input className="vhd-input" type="number" value={week.yakit}
              onChange={(e) => updateField("yakit", e.target.value)} />
          </div>
          <div className="vhd-field">
            <label>Yakıtı kim ödedi?</label>
            <div className="vhd-toggle">
              <button className={week.yakitKaynak === "nakit" ? "active" : ""} onClick={() => updateField("yakitKaynak", "nakit")}>Şoför, nakitten</button>
              <button className={week.yakitKaynak === "sirket" ? "active" : ""} onClick={() => updateField("yakitKaynak", "sirket")}>Şirket / kart</button>
            </div>
          </div>
        </div>

        <div className="vhd-card vhd-no-print">
          <h2 className="vhd-section-title">Şoförün kendi ödediği ürünler</h2>
          <p className="vhd-empty-note" style={{ marginTop: -6, marginBottom: 10 }}>
            Şoförün satış için kendi parasıyla aldığı, sistemde maliyeti sıfır görünen ürünler burada. Nereden ödediğini seç — tutarın tamamı ona geri sayılır, "nakit kasadan" seçilirse şoförün elindeki nakitten भी aynı tutar düşülür.
          </p>
          {week.ekstraKalemler.length === 0 && <p className="vhd-empty-note">Bu hafta böyle bir kalem yok.</p>}
          {week.ekstraKalemler.map((k) => (
            <div className="vhd-kalem-row" key={k.id}>
              <input className="vhd-text-input" type="text" placeholder="ne alındı?"
                value={k.aciklama} onChange={(e) => updateKalem(k.id, { aciklama: e.target.value })} />
              <input className="vhd-input" type="number" placeholder="£"
                value={k.tutar} onChange={(e) => updateKalem(k.id, { tutar: e.target.value })} />
              <div className="vhd-toggle">
                <button className={k.kaynak === "cepten" ? "active" : ""} onClick={() => updateKalem(k.id, { kaynak: "cepten" })}>Kendi cebinden</button>
                <button className={k.kaynak === "nakit" ? "active" : ""} onClick={() => updateKalem(k.id, { kaynak: "nakit" })}>Nakit kasadan</button>
              </div>
              <button className="vhd-remove-btn" onClick={() => removeKalem(k.id)} title="kaldır">×</button>
            </div>
          ))}
          <button className="vhd-add-btn" onClick={addKalem}>+ Kalem ekle</button>
        </div>

        <div className="vhd-card vhd-no-print">
          <h2 className="vhd-section-title">Araç için ekstra masraflar</h2>
          <p className="vhd-empty-note" style={{ marginTop: -6, marginBottom: 10 }}>
            Lastik, tamirat ve benzeri arıza/bakım masrafları — yakıt ve sabit masraf gibi ikinizin arasında {settings.masrafPaylasimOraniSofor}% / {100 - settings.masrafPaylasimOraniSofor}% paylaşılır. Kimin ödediği sadece nakit mutabakatını etkiler.
          </p>
          {week.aracMasraflari.length === 0 && <p className="vhd-empty-note">Bu hafta böyle bir masraf yok.</p>}
          {week.aracMasraflari.map((k) => (
            <div className="vhd-kalem-row" key={k.id}>
              <input className="vhd-text-input" type="text" placeholder="ne için? (lastik, tamirat...)"
                value={k.aciklama} onChange={(e) => updateArac(k.id, { aciklama: e.target.value })} />
              <input className="vhd-input" type="number" placeholder="£"
                value={k.tutar} onChange={(e) => updateArac(k.id, { tutar: e.target.value })} />
              <div className="vhd-toggle">
                <button className={k.kaynak === "nakit" ? "active" : ""} onClick={() => updateArac(k.id, { kaynak: "nakit" })}>Şoför, nakitten</button>
                <button className={k.kaynak === "sirket" ? "active" : ""} onClick={() => updateArac(k.id, { kaynak: "sirket" })}>Şirket / kart</button>
              </div>
              <button className="vhd-remove-btn" onClick={() => removeArac(k.id)} title="kaldır">×</button>
            </div>
          ))}
          <button className="vhd-add-btn" onClick={addArac}>+ Masraf ekle</button>
        </div>

        <div className="vhd-card">
          <h2 className="vhd-section-title">Kâr &amp; masraf dağılımı</h2>
          <table className="vhd-settle-table">
            <thead>
              <tr><th></th><th className="vhd-sofor-col">Şoför</th><th className="vhd-sirket-col">Şirket</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>Kâr payı ({settings.karPayiSoforOrani}% / {100 - settings.karPayiSoforOrani}%)</td>
                <td className="vhd-sofor-col">{money(results.soforKarPayi)}</td>
                <td className="vhd-sirket-col">{money(results.sirketKarPayi)}</td>
              </tr>
              <tr>
                <td>Ortak masraf payı <span className="vhd-hint">yakıt + sabit + araç masrafı, {settings.masrafPaylasimOraniSofor}% / {100 - settings.masrafPaylasimOraniSofor}%</span></td>
                <td className="vhd-sofor-col">{money(-results.soforMasrafPayi)}</td>
                <td className="vhd-sirket-col">{money(-results.sirketMasrafPayi)}</td>
              </tr>
              <tr>
                <td>Kendi ödediği ürün iadesi</td>
                <td className="vhd-sofor-col">{money(results.ekstraToplam)}</td>
                <td className="vhd-sirket-col">—</td>
              </tr>
              <tr>
                <td>Ürün maliyeti (ana para)</td>
                <td className="vhd-sofor-col">—</td>
                <td className="vhd-sirket-col">{money(results.anaPara)}</td>
              </tr>
              <tr className="vhd-total">
                <td>Net hak ediş</td>
                <td className="vhd-sofor-col">{money(results.soforNetHakEdis)}</td>
                <td className="vhd-sirket-col">{money(results.sirketNetHakEdis)}</td>
              </tr>
            </tbody>
          </table>

          <div className={`vhd-verdict ${eldenTeslim >= 0 ? "to-company" : "to-driver"}`}>
            Şoförün elindeki nakit: <b>{money(results.nakitKasa)}</b> (nakit satış
            {week.yakitKaynak === "nakit" ? " − yakıt" : ""}
            {results.ekstraNakitten > 0 ? " − nakitten alınan ürünler" : ""}
            {results.aracNakitten > 0 ? " − nakitten ödenen araç masrafı" : ""})
            <br />
            {eldenTeslim >= 0 ? (
              <>Şoförün şirkete elden teslim etmesi gereken: <b>{money(eldenTeslim)}</b></>
            ) : (
              <>Şoförün elindeki nakit yetmiyor — şirketin ona ayrıca ödemesi gereken: <b>{money(-eldenTeslim)}</b></>
            )}
          </div>
        </div>

        <div className="vhd-actions vhd-no-print">
          <button className="vhd-btn" onClick={handlePrint}>Raporu PDF olarak indir</button>
          <button className="vhd-btn ghost" onClick={handleNewWeek}>Yeni hafta (formu temizle)</button>
        </div>
        <p className="vhd-print-note vhd-no-print">
          "Raporu PDF olarak indir" yazdırma penceresini açar. iPhone'da açılan önizlemede paylaş simgesine dokun, "Yazdır" seçeneğinde önizleme küçük resmine iki parmakla dokunup büyüt, sonra sol üstteki paylaş ikonundan "PDF olarak Kaydet"i seç. Bilgisayarda ise yazdırma penceresinde hedef olarak "PDF olarak kaydet"i seçmen yeterli. Bu form hiçbir yerde saklanmaz — her hafta boş formu doldurup raporu indirdikten sonra "Yeni hafta" ile temizleyip tekrar kullanabilirsin. Aynı sayfayı birden fazla şoför kendi telefonundan açıp kendi haftalık verisini ayrı ayrı girip kendi raporunu alabilir.
        </p>
      </div>
    </div>
  );
}