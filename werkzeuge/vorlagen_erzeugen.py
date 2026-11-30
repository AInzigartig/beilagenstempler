"""Erzeugt die beiden Word-Vorlagen in vorlagen/ (benötigt: pip install python-docx).

  vorlagen/verzeichnis.docx  Beilagen- bzw. Anlagenverzeichnis
  vorlagen/gegner.docx       internes Verzeichnis der Beilagen der Gegenseite

Platzhalter, die die App ersetzt:
  {{ORT_DATUM}} {{GERICHT}} {{GZ}} {{ZEICHEN}} {{INTERN}} {{TITEL}} {{UNTERTITEL}}
  Tabellenzeile: {{NR}} {{INHALT}} {{VORGELEGT}}  (die Zeile wird je Beilage kopiert)

Aufruf (im Projektordner):  python werkzeuge/vorlagen_erzeugen.py
"""
from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

ZIEL = Path(__file__).resolve().parent.parent / "vorlagen"
SCHRIFT = "Arial"
ROT = RGBColor(0xC0, 0x00, 0x00)


def grunddokument():
    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Cm(21.0), Cm(29.7)
    sec.left_margin, sec.right_margin = Cm(2.5), Cm(2.0)
    sec.top_margin, sec.bottom_margin = Cm(2.0), Cm(2.0)
    normal = doc.styles["Normal"]
    normal.font.name = SCHRIFT
    normal.font.size = Pt(11)
    normal.element.rPr.rFonts.set(qn("w:eastAsia"), SCHRIFT)
    normal.paragraph_format.space_after = Pt(0)
    normal.paragraph_format.space_before = Pt(0)
    for prop in ("author", "last_modified_by", "comments", "keywords", "subject", "category"):
        setattr(doc.core_properties, prop, "")
    doc.core_properties.revision = 1
    # Fußzeile "Seite x von y"
    fp = sec.footer.paragraphs[0]
    fp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    def lauf(text):
        r = fp.add_run(text)
        r.font.size = Pt(8)
        return r
    def feld(code):
        r = lauf("")
        fld = OxmlElement("w:fldSimple")
        fld.set(qn("w:instr"), code)
        inner = OxmlElement("w:r")
        rp = OxmlElement("w:rPr"); sz0 = OxmlElement("w:sz"); sz0.set(qn("w:val"), "16"); rp.append(sz0); inner.append(rp)
        t = OxmlElement("w:t")
        t.text = "1"
        inner.append(t)
        fld.append(inner)
        r._r.addnext(fld)
    lauf("Seite ")
    feld("PAGE")
    # Text nach dem Feld als eigener Lauf hinter dem Feld anhängen
    r2 = OxmlElement("w:r"); rpr = OxmlElement("w:rPr"); sz = OxmlElement("w:sz"); sz.set(qn("w:val"), "16"); rpr.append(sz); r2.append(rpr)
    t2 = OxmlElement("w:t"); t2.set(qn("xml:space"), "preserve"); t2.text = " von "; r2.append(t2)
    fp._p.append(r2)
    fld2 = OxmlElement("w:fldSimple"); fld2.set(qn("w:instr"), "NUMPAGES")
    ir = OxmlElement("w:r"); irp = OxmlElement("w:rPr"); isz = OxmlElement("w:sz"); isz.set(qn("w:val"), "16"); irp.append(isz); ir.append(irp)
    it = OxmlElement("w:t"); it.text = "1"; ir.append(it); fld2.append(ir)
    fp._p.append(fld2)
    for erster in list(doc.paragraphs):
        erster._p.getparent().remove(erster._p)
    return doc


def absatz(doc, text, fett=False, groesse=None, ausrichtung=None, danach=0, farbe=None):
    p = doc.add_paragraph()
    if ausrichtung:
        p.alignment = ausrichtung
    p.paragraph_format.space_after = Pt(danach)
    if text:
        r = p.add_run(text)
        r.bold = fett
        if groesse:
            r.font.size = Pt(groesse)
        if farbe:
            r.font.color.rgb = farbe
    return p


def kopfzeile_wiederholen(zeile, auch_nicht_trennen=True):
    trpr = zeile._tr.get_or_add_trPr()
    if auch_nicht_trennen:
        trpr.append(OxmlElement("w:cantSplit"))
    kopf = OxmlElement("w:tblHeader")
    trpr.append(kopf)


def nicht_trennen(zeile):
    zeile._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))


def tabelle(doc, breiten_cm):
    t = doc.add_table(rows=2, cols=3)
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.LEFT
    t.autofit = False
    kopf = t.rows[0]
    for zelle, text in zip(kopf.cells, ("Nr.", "Inhalt", "Vorgelegt mit")):
        p = zelle.paragraphs[0]
        r = p.add_run(text)
        r.bold = True
        schattieren(zelle, "E7E9ED")
    kopfzeile_wiederholen(kopf)
    muster = t.rows[1]
    nicht_trennen(muster)
    for zelle, text, fett in zip(muster.cells, ("{{NR}}", "{{INHALT}}", "{{VORGELEGT}}"), (True, False, False)):
        r = zelle.paragraphs[0].add_run(text)
        r.bold = fett
    spalten_festlegen(t, breiten_cm)
    for zeile in t.rows:
        for zelle in zeile.cells:
            for p in zelle.paragraphs:
                p.paragraph_format.space_before = Pt(2)
                p.paragraph_format.space_after = Pt(2)
    return t


def spalten_festlegen(t, breiten_cm):
    """Feste Spaltenbreiten, damit Word und LibreOffice sie gleich anzeigen."""
    tbl = t._tbl
    tblpr = tbl.tblPr
    for alt in tblpr.findall(qn("w:tblW")) + tblpr.findall(qn("w:tblLayout")):
        tblpr.remove(alt)
    tw = OxmlElement("w:tblW"); tw.set(qn("w:w"), str(int(sum(breiten_cm) * 567))); tw.set(qn("w:type"), "dxa")
    tblpr.append(tw)
    lay = OxmlElement("w:tblLayout"); lay.set(qn("w:type"), "fixed"); tblpr.append(lay)
    grid = tbl.tblGrid
    for i, gc in enumerate(grid.findall(qn("w:gridCol"))):
        gc.set(qn("w:w"), str(int(breiten_cm[i] * 567)))
    for zeile in t.rows:
        for zelle, b in zip(zeile.cells, breiten_cm):
            zelle.width = Cm(b)


def schattieren(zelle, hexfarbe):
    tcpr = zelle._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear"); shd.set(qn("w:color"), "auto"); shd.set(qn("w:fill"), hexfarbe)
    tcpr.append(shd)


def verzeichnis():
    doc = grunddokument()
    absatz(doc, "{{ORT_DATUM}}", ausrichtung=WD_ALIGN_PARAGRAPH.RIGHT, danach=12)
    absatz(doc, "{{GERICHT}}", danach=18)
    absatz(doc, "{{GZ}}", fett=True)
    absatz(doc, "{{ZEICHEN}}", danach=24)
    absatz(doc, "{{TITEL}}", fett=True, groesse=16, ausrichtung=WD_ALIGN_PARAGRAPH.CENTER, danach=2)
    absatz(doc, "{{UNTERTITEL}}", ausrichtung=WD_ALIGN_PARAGRAPH.CENTER, danach=18)
    tabelle(doc, (2.3, 9.4, 4.8))
    absatz(doc, "")
    doc.save(ZIEL / "verzeichnis.docx")


def gegner():
    doc = grunddokument()
    kasten = doc.add_table(rows=1, cols=1)
    kasten.alignment = WD_TABLE_ALIGNMENT.LEFT
    zelle = kasten.cell(0, 0)
    spalten_festlegen(kasten, (8.5,))
    schattieren(zelle, "FBEAEA")
    tcpr = zelle._tc.get_or_add_tcPr()
    rand = OxmlElement("w:tcBorders")
    for seite in ("top", "left", "bottom", "right"):
        e = OxmlElement(f"w:{seite}")
        e.set(qn("w:val"), "single"); e.set(qn("w:sz"), "12"); e.set(qn("w:space"), "0"); e.set(qn("w:color"), "C00000")
        rand.append(e)
    tcpr.append(rand)
    p = zelle.paragraphs[0]
    p.paragraph_format.space_before = Pt(3); p.paragraph_format.space_after = Pt(3)
    r = p.add_run("INTERN – VERZEICHNIS GEGNER")
    r.bold = True; r.font.size = Pt(13); r.font.color.rgb = ROT
    absatz(doc, "", danach=12)
    absatz(doc, "{{GZ}}", fett=True, groesse=14, danach=2)
    absatz(doc, "{{INTERN}}", danach=18)
    tabelle(doc, (2.3, 9.4, 4.8))
    absatz(doc, "")
    doc.save(ZIEL / "gegner.docx")


if __name__ == "__main__":
    ZIEL.mkdir(exist_ok=True)
    verzeichnis()
    gegner()
    print("geschrieben:", *(p.name for p in sorted(ZIEL.glob("*.docx"))))
